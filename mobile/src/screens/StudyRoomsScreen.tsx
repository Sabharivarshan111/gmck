import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Keyboard, Linking, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { BookOpen, Clock3, GraduationCap, ShieldCheck, Users, VideoOff } from 'lucide-react-native';
import { Text } from '@/components/Text';
import { KeyboardSafe } from '@/components/KeyboardSafe';
import { Touchable } from '@/components/Touchable';
import { useTheme } from '@/theme';
import { supabase } from '@/lib/supabase';
import { signInWithGoogle } from '@/lib/googleAuth';
import { useIsAdmin } from '@/hooks/useIsAdmin';

type RoomId = 'pomodoro' | 'deep' | 'library' | 'exam';
type Session = { token: string; room: RoomId; endsAt: string; duration: number; lastSeenAt?: string; joinedAt?: string };
type Peer = { token: string; name: string };
type Snapshot = {
  enabled: boolean; acceptedConduct?: boolean; suspended: boolean; serverNow: string; message: string | null;
  trialEndsAt: string | null; accessUntil: string | null; premium: boolean; nextJoinAt?: string | null;
  xp: number; coins: number; focusMinutes: number; streak: number; minutesToday: number;
  rooms: { id: RoomId; count: number; capacity: number }[];
  session: Session | null; peers: Peer[]; videoEnabled: false; maxVideoMinutes: 0;
};
const ROOMS = [
  { id: 'pomodoro', name: 'Pomodoro', detail: '25 min focus · 5 min break', Icon: Clock3 },
  { id: 'deep', name: 'Deep focus', detail: '50 min focus · 10 min break', Icon: BookOpen },
  { id: 'library', name: 'Silent library', detail: '25 min · quiet company', Icon: Users },
  { id: 'exam', name: 'Exam prep', detail: '50 min · revision together', Icon: GraduationCap },
] as const;
const countdown = (ms: number) => {
  const n = Math.max(0, Math.ceil(ms / 1000));
  return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
};
const durationText = (ms: number) => {
  const h = Math.max(0, Math.ceil(ms / 3600000));
  return h >= 24 ? Math.floor(h / 24) + 'd ' + h % 24 + 'h' : h + 'h';
};

export default function StudyRoomsScreen() {
  const { colors } = useTheme();
  const { isAdmin } = useIsAdmin();
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const [joining, setJoining] = useState<RoomId | null>(null);
  const [focused, setFocused] = useState(false);
  const [notice, setNotice] = useState('');
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [goal, setGoal] = useState('');
  const [now, setNow] = useState(Date.now());
  const [report, setReport] = useState<Peer | null>(null);
  const [reports, setReports] = useState<{ id: string; reason: string; created_at: string }[] | null>(null);
  const [moderating, setModerating] = useState(false);
  const [confirmPause, setConfirmPause] = useState(false);
  const [consent, setConsent] = useState(false);
  const active = useRef(false);
  const current = useRef<Snapshot | null>(null);
  const clockOffset = useRef(0);
  const pending = useRef(false);
  const owner = useRef<string | null>(null);
  const epoch = useRef(0);
  const rateUntil = useRef({ state: 0, action: 0, global: 0 });
  const lastStateAt = useRef(0);
  const heartbeatAt = useRef(0);
  const refreshAfter = useRef(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const act = useCallback(async (action: string, opts: { room?: RoomId; target?: string; reason?: string } = {}): Promise<void> => {
    if (!active.current) return;
    if (pending.current) {
      if (action === 'state') refreshAfter.current = true;
      else if (action !== 'heartbeat') setNotice('Room is syncing. Please try again in a moment.');
      return;
    }
    const kind = action === 'state' ? 'state' : 'action';
    const requestedAt = Date.now();
    if (requestedAt < Math.max(rateUntil.current[kind], rateUntil.current.global)) return;
    if (kind === 'state' && current.current && requestedAt - lastStateAt.current < 2000) return;
    if (kind === 'state') lastStateAt.current = requestedAt;
    pending.current = true;
    const generation = epoch.current;
    const session = current.current?.session;
    setBusy(true);
    if (action === 'join') setJoining(opts.room ?? null);
    try {
      const { data: auth } = await supabase.auth.getSession();
      const uid = auth.session?.user.id;
      if (!uid || auth.session?.user.is_anonymous) {
        if (active.current && epoch.current === generation) {
          setNeedsSignIn(true); setSnapshot(null); current.current = null;
          setNotice('Sign in to join real study rooms.');
        }
        return;
      }
      if (owner.current && owner.current !== uid) {
        rateUntil.current = { state: 0, action: 0, global: 0 };
        lastStateAt.current = 0;
      }
      owner.current = uid;
      const { data, error } = await supabase.rpc('orbit_study_action', {
        p_action: action, p_room: opts.room ?? null, p_session: session?.token ?? null,
        p_target: opts.target ?? null, p_reason: opts.reason ?? null,
      });
      if (error) throw error;
      if (!active.current || epoch.current !== generation) {
        // Navigation or a transient focus change must not end a room.
        // The server releases unused seats after 95 seconds; re-entry fetches
        // the authoritative session, never replays a join or automatic leave.
        if (active.current) refreshAfter.current = true;
        return;
      }
      if (data?.error) {
        const scope = data.code === 'state_rate_limited' ? 'state' : data.code === 'action_rate_limited' ? 'action' : data.code === 'global_rate_limited' ? 'global' : null;
        if (scope && Number.isFinite(data.retryAfterSeconds)) {
          rateUntil.current[scope] = Date.now() + Math.min(60, Math.max(1, data.retryAfterSeconds)) * 1000;
          setNow(Date.now() + clockOffset.current);
        }
        setNotice(String(data.error));
        if (String(data.error).startsWith('Sign in')) {
          setNeedsSignIn(true); setSnapshot(null); current.current = null; setGoal(''); setReport(null); setConsent(false);
        } else if (String(data.error).includes('access has been revoked') || String(data.error).includes('temporarily unavailable')) {
          setSnapshot(null); current.current = null; setGoal(''); setReport(null); setConsent(false);
        }
        return;
      }
      if (!data || typeof data.enabled !== 'boolean' || !data.serverNow) throw new Error('Invalid room response');
      const next = data as Snapshot;
      clockOffset.current = Date.parse(next.serverNow) - Date.now();
      setNow(Date.now() + clockOffset.current);
      const previousToken = current.current?.session?.token;
      if (next.session) {
        const last = Date.parse(next.session.lastSeenAt ?? '');
        if (Number.isFinite(last)) heartbeatAt.current = Math.max(Date.now() + 5000, last - clockOffset.current + 55_000);
        else if (next.session.token !== previousToken || action === 'heartbeat') heartbeatAt.current = Date.now() + 55_000;
      } else {
        heartbeatAt.current = 0;
        if (previousToken) { setGoal(''); setReport(null); }
      }
      current.current = next;
      setSnapshot(next);
      setNeedsSignIn(false);
      if (action !== 'heartbeat' || next.message) setNotice(next.message ?? '');
      else setNotice(previous => /^(Could not connect|Room action limit|Study rooms are busy|Room is syncing)/.test(previous) ? '' : previous);
    } catch {
      if (active.current && epoch.current === generation) setNotice('Could not connect to study rooms. Your rewards and timer are stored on the server. Try again.');
    } finally {
      pending.current = false;
      if (active.current) {
        setBusy(false); setJoining(null);
        if (refreshAfter.current) {
          refreshAfter.current = false;
          // Run outside the current request so a focus change during join
          // always gets a fresh server snapshot.
          void act('state');
        }
      } else refreshAfter.current = false;
    }
  }, []);

  useFocusEffect(useCallback(() => {
    active.current = true;
    setFocused(true);
    epoch.current += 1;
    setSnapshot(null); current.current = null; setNotice(''); setJoining(null);
    if (!pending.current) setBusy(false);
    void act('state');
    const auth = supabase.auth.onAuthStateChange((_event, session) => {
      if (owner.current && owner.current !== session?.user.id) {
        epoch.current += 1; current.current = null; owner.current = session?.user.id ?? null;
        rateUntil.current = { state: 0, action: 0, global: 0 }; lastStateAt.current = 0; heartbeatAt.current = 0;
        setSnapshot(null); setGoal(''); setReport(null); setConsent(false); setNotice('Account changed. Connecting to rooms…');
        // Supabase auth listeners must not invoke auth methods synchronously.
        setTimeout(() => { if (active.current) void act('state'); },0);
      }
    });
    const tick = setInterval(() => setNow(Date.now() + clockOffset.current), 1000);
    // Local due-time scheduler only; no lobby polling or Realtime. A joined
    // session gets its heartbeat from server lastSeenAt, NOT screen entry.
    const heartbeat = setInterval(() => {
      const t=Date.now();
      if (AppState.currentState === 'active' && current.current?.session &&
          t >= heartbeatAt.current && !pending.current &&
          t >= Math.max(rateUntil.current.action,rateUntil.current.global)) {
        heartbeatAt.current=t+10_000; // bounded retry on a transient failure
        void act('heartbeat');
      }
    }, 5000);
    const app = AppState.addEventListener('change', state => {
      if (state === 'active') void act('state');
    });
    return () => {
      active.current = false;
      setFocused(false);
      epoch.current += 1;
      clearInterval(tick); clearInterval(heartbeat); app.remove(); auth.data.subscription.unsubscribe();
      current.current = null; refreshAfter.current = false;
      // Only an explicit Leave ends a room immediately. Background/tab changes
      // stop heartbeats and the server frees the seat within 95 seconds.
    };
  }, [act]));

  const button = (label: string, onPress: () => void, primary = false, disabled = busy) => (
    <Touchable label={label} onPress={onPress} disabled={disabled} style={[styles.button,
      { backgroundColor: primary ? colors.primary : colors.cardElevated, borderColor: colors.border }]}>
      <Text style={{ color: primary ? colors.primaryText : colors.text, fontWeight: '700' }}>{label}</Text>
    </Touchable>
  );
  const panel = { backgroundColor: colors.card, borderColor: colors.border };
  const title = { color: colors.text, fontWeight: '800' as const };
  const muted = { color: colors.textMuted, fontSize: 13, lineHeight: 20 };
  const localNow = Date.now();
  const secondsUntil = (until: number) => Math.max(0, Math.ceil((until - localNow) / 1000));
  const stateWait = secondsUntil(Math.max(rateUntil.current.state, rateUntil.current.global, snapshot ? lastStateAt.current + 2000 : 0));
  const actionWait = secondsUntil(Math.max(rateUntil.current.action, rateUntil.current.global));
  const rateWait = secondsUntil(Math.max(rateUntil.current.state, rateUntil.current.action, rateUntil.current.global));
  const session = snapshot?.session;
  const sessionToken = session?.token;
  const joinWait = snapshot?.nextJoinAt ? (Math.max(0, Math.ceil((Date.parse(snapshot.nextJoinAt) - now) / 1000)) || 0) : 0;
  useEffect(() => {
    if (focused && sessionToken) scrollRef.current?.scrollTo({y:0,animated:false});
  }, [focused,sessionToken]);
  const canJoin = !!snapshot?.enabled && !!snapshot.acceptedConduct && !snapshot.suspended && !!snapshot.accessUntil && Date.parse(snapshot.accessUntil) > now;
  const remaining = session ? Date.parse(session.endsAt) - now : 0;

  const moderate = async (id?: string, decision?: string) => {
    setModerating(true);
    try {
      const { data, error } = await supabase.rpc('orbit_study_moderate', { p_report: id ?? null, p_decision: decision ?? null });
      if (error) throw error;
      setReports(Array.isArray(data) ? data : []);
      if (decision === 'pause') {
        setConfirmPause(false);
        const paused = current.current ? { ...current.current, enabled:false, session:null, peers:[], rooms:[], message:'Study rooms are temporarily unavailable.' } : null;
        current.current=paused; setSnapshot(paused); setGoal(''); setReport(null); setNotice('Study rooms are temporarily unavailable.');
      }
    } catch { setNotice('Could not load moderation queue.'); }
    finally { setModerating(false); }
  };

  return <KeyboardSafe style={{ backgroundColor: colors.background }}>
    <ScrollView ref={scrollRef} style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    {!session && <View style={[styles.hero, panel]}>
      <View style={[styles.row, { justifyContent: 'space-between' }]}>
        <Text style={{ color: colors.emerald, fontSize: 12, fontWeight: '800' }}>ORBIT STUDY</Text>
        <ShieldCheck size={22} color={colors.emerald} />
      </View>
      <Text style={[title, { fontSize: 30, lineHeight: 38 }]}>Study together, focus better.</Text>
      <Text style={muted}>Quiet accountability rooms for MBBS, NEET PG and your next exam. Sign in with Google and study with others. No cameras, microphones, private messages or public profiles.</Text>
      {snapshot?.premium ? <Text style={{ color: colors.emerald, fontWeight: '700' }}>Included with active ORBIT Premium · 2× focus rewards</Text> :
        snapshot?.trialEndsAt ? <Text style={{ color: colors.primary, fontWeight: '700' }}>{Date.parse(snapshot.trialEndsAt) > now ? 'Trial remaining: ' + durationText(Date.parse(snapshot.trialEndsAt) - now) : 'Your 3-day trial ended'}</Text> :
        <Text style={{ color: colors.primary, fontWeight: '700' }}>3-day free trial · no payment or card required</Text>}
      {needsSignIn ? button('Sign in with Google', () => {
        void signInWithGoogle({ requireFreshOAuth: true }).then(() => act('state')).catch(() => setNotice('Sign-in was not completed.'));
      }, true) : !snapshot ? button(busy ? 'Connecting…' : stateWait ? `Connect in ${stateWait}s` : 'Connect to rooms', () => { void act('state'); }, true, busy || stateWait > 0) :
        snapshot.enabled && !snapshot.suspended && !snapshot.acceptedConduct ? <View style={{gap:10}}>
        <Text style={muted}>Open to verified Google users aged 18 or older. No invitation required. Harassment, threats, sexual content, child sexual abuse and exploitation (CSAE), grooming, impersonation, spam and sharing personal or patient information are prohibited. Report unsafe behaviour. Your participation and reward check-ins are stored on ORBIT's server. No media or personal messages are collected.</Text>
        <Touchable label="I confirm I am 18 or older and agree to the study room conduct rules" role="checkbox" state={{checked:consent}} onPress={() => setConsent(!consent)} style={[styles.button,{borderColor:colors.border}]}>
          <Text style={{color:colors.text}}>{consent ? '✓' : '○'} I am 18+ and agree to the conduct rules</Text>
        </Touchable>
        {button('Accept and continue', () => { void act('accept'); },true,busy || !consent || actionWait > 0)}
      </View> : snapshot.enabled && !snapshot.suspended && !snapshot.trialEndsAt && !snapshot.premium ? button('Start 3-day trial', () => { void act('trial'); }, true, busy || actionWait > 0) :
        !canJoin ? <Text style={muted}>{snapshot.suspended ? 'Room access suspended.' : !snapshot.enabled ? 'Study rooms are temporarily unavailable.' : 'Access requires ORBIT Premium after your trial.'}</Text> : null}
    </View>}
    {(!!notice || rateWait > 0) && <View style={[styles.panel, panel]}>
      {!!notice && <Text accessibilityLiveRegion="polite" style={{ color: colors.text }}>{notice}</Text>}
      {rateWait > 0 && <Text style={muted}>Try again in {rateWait}s. {stateWait > 0 && actionWait === 0 ? 'Room actions remain available.' : 'Your trial and focus record are safe.'}</Text>}
    </View>}
    {snapshot && !session && <View style={[styles.panel, panel]}>
      <Text style={[title, { fontSize: 17 }]}>Your focus record</Text>
      <View style={styles.stats}>
        {[['XP', snapshot.xp], ['Coins', snapshot.coins], ['Streak', snapshot.streak + 'd'], ['Focus', snapshot.focusMinutes + 'm']].map(([label,value]) =>
          <View key={label} style={styles.stat}><Text style={[title,{fontSize:18}]}>{value}</Text><Text style={muted}>{label}</Text></View>)}
      </View>
      <Text style={muted}>{snapshot.minutesToday}/240 check-in-confirmed session minutes today. Take regular breaks; rewards are capped.</Text>
    </View>}
    {session ? <View style={[styles.panel, panel]}>
      <Text style={{color:colors.emerald,fontWeight:'800'}}>YOU ARE IN THE ROOM</Text>
      <Text style={[title, {fontSize:23}]}>{ROOMS.find(r => r.id === session.room)?.name}</Text>
      <Text style={[title, styles.timer]}>{countdown(remaining)}</Text>
      <Text style={muted}>{remaining > 0 ? 'Your focus timer is running. Brief navigation changes will not end the room; return within 95 seconds to keep your session active.' : 'Confirm your completed focus session, then take a break.'}</Text>
      <TextInput maxLength={120} value={goal} onChangeText={setGoal} placeholder="Private goal for this session" placeholderTextColor={colors.textMuted}
        accessibilityLabel="Private study goal" style={[styles.input,{color:colors.text,borderColor:colors.border}]} />
      {remaining <= 0 && button('Complete focus & claim rewards', () => { Keyboard.dismiss(); void act('checkin'); }, true, busy || actionWait > 0)}
      {button('Leave room', () => { Keyboard.dismiss(); void act('leave'); setGoal(''); setReport(null); }, false, busy || actionWait > 0)}
      <Text style={[title,{fontSize:16}]}>{snapshot?.peers.length ?? 0} other visible participants</Text>
      <Text style={muted}>Aliases reset between sessions. No personal information is shared.</Text>
      {snapshot?.peers.map(peer => <View key={peer.token} style={[styles.peer,{borderColor:colors.border}]}>
        <Users size={18} color={colors.emerald}/><Text style={[title,{flex:1}]}>{peer.name}</Text>
        {button('Block', () => { void act('block',{target:peer.token}); }, false, busy || actionWait > 0)}
        {button('Report', () => setReport(peer))}
      </View>)}
      {report && <View style={[styles.panel,{borderColor:colors.border}]}>
        <Text style={title}>Report {report.name}</Text>
        <Text style={muted}>A report hides this participant and goes to a human moderator.</Text>
        {(['unsafe','disruption','spam','other'] as const).map(reason => <View key={reason}>{button(reason, () => { void act('report',{ target:report.token,reason }); setReport(null); }, false, busy || actionWait > 0)}</View>)}
        {button('Cancel', () => setReport(null))}
      </View>}
    </View> : <>
      <View style={[styles.row,{justifyContent:'space-between'}]}>
        <Text style={[title,{fontSize:22}]}>Choose your room</Text>
        {button(stateWait ? `Refresh in ${stateWait}s` : 'Refresh', () => { void act('state'); }, false, busy || stateWait > 0)}
      </View>
      {canJoin && joinWait > 0 && <Text style={muted}>You can join another room in {joinWait}s.</Text>}
      {ROOMS.map(({id,name,detail,Icon}) => {
        const count = snapshot?.rooms.find(r => r.id === id);
        return <View key={id} style={[styles.panel,panel]}>
          <View style={styles.row}><Icon size={24} color={colors.emerald}/><View style={{flex:1}}><Text style={[title,{fontSize:18}]}>{name}</Text><Text style={muted}>{detail}</Text></View>
            <Text style={{color:colors.textMuted}}>{count ? count.count + '/' + count.capacity : '—'}</Text></View>
          {button(joining === id ? 'Joining…' : canJoin && joinWait > 0 ? `Join in ${joinWait}s` : count && count.count >= count.capacity ? 'Room full' : 'Join room', () => { void act('join',{room:id}); }, true, busy || actionWait > 0 || joinWait > 0 || !canJoin || !count || count.count >= count.capacity)}
        </View>;
      })}
    </>}
    <View style={[styles.panel,panel]}>
      <View style={styles.row}><VideoOff size={24} color={colors.emerald}/><Text style={[title,{fontSize:17,flex:1}]}>Safety and video limits</Text></View>
      <Text style={muted}>Video and microphone access are disabled on the server (0 call minutes). Study rooms share only temporary aliases and room occupancy. Rooms cap at 8 participants (32 across all rooms), expire when idle and accept limited reports. Do not share patient information or personal contact details.</Text>
      <Text style={muted}>Video, private rooms, public leaderboards and paid add-ons will require separate safety and billing reviews before release.</Text>
      <Text style={muted}>Adults aged 18+ who accept the room rules may join. A Google login does not verify age. Harassment, threats, sexual content, child sexual abuse and exploitation (CSAE), grooming, spam and impersonation are prohibited. Do not capture, record or distribute another participant’s information. Blocking and reporting are separate controls.</Text>
      <Text style={muted}>After leaving a room, contact ORBIT support with the room, approximate session time and temporary alias. Do not send sensitive images, patient records or personal documents.</Text>
      {button('Study room safety and privacy', () => { void Linking.openURL('https://www.orbitmbbs.site/study-room-safety').catch(() => setNotice('Visit orbitmbbs.site/study-room-safety.')); }, false, false)}
      {button('Contact study room safety support', () => { void Linking.openURL('mailto:Sabharivarshan111@gmail.com?subject=ORBIT%20Study%20safety%20concern').catch(() => setNotice('Contact ORBIT support at Sabharivarshan111@gmail.com.')); }, false, false)}
    </View>
    {isAdmin && <View style={[styles.panel,panel]}>
      <Text style={[title,{fontSize:17}]}>Moderator queue</Text>
      {button(moderating ? 'Loading…' : 'Refresh reports', () => { void moderate(); }, false, moderating)}
      {button(confirmPause ? 'Confirm pause all study rooms' : 'Pause study rooms', () => {
        if (confirmPause) void moderate(undefined,'pause'); else setConfirmPause(true);
      }, false, moderating)}
      {confirmPause && button('Cancel pause', () => setConfirmPause(false), false, moderating)}
      {reports?.length === 0 && <Text style={muted}>No pending reports.</Text>}
      {reports?.map(r => <View key={r.id} style={[styles.panel,{borderColor:colors.border}]}>
        <Text style={title}>{r.reason} · {new Date(r.created_at).toLocaleDateString()}</Text>
        {button('Dismiss report', () => { void moderate(r.id,'dismiss'); }, false, moderating)}
        {button('Suspend room access for 7 days', () => { void moderate(r.id,'suspend'); }, false, moderating)}
      </View>)}
    </View>}
    </ScrollView>
  </KeyboardSafe>;
}

const styles = StyleSheet.create({
  page:{padding:16,gap:14,paddingBottom:36,width:'100%',maxWidth:760,alignSelf:'center'},
  hero:{borderWidth:1,borderRadius:24,padding:22,gap:14},
  panel:{borderWidth:1,borderRadius:18,padding:16,gap:12},
  row:{flexDirection:'row',alignItems:'center',gap:10,flexWrap:'wrap'},
  stats:{flexDirection:'row',flexWrap:'wrap',gap:12},
  stat:{flexGrow:1,minWidth:65,gap:2},
  timer:{fontSize:52,textAlign:'center',fontVariant:['tabular-nums']},
  button:{minHeight:44,borderRadius:12,borderWidth:1,paddingHorizontal:13,paddingVertical:10,alignItems:'center',justifyContent:'center'},
  input:{borderWidth:1,borderRadius:11,padding:12,minHeight:48},
  peer:{flexDirection:'row',alignItems:'center',gap:8,flexWrap:'wrap',borderTopWidth:1,paddingTop:10},
});
