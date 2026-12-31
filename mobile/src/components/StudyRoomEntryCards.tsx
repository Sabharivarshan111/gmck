import React, { useCallback, useMemo, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { BookOpen, ChevronRight, MessageCircle, Users } from 'lucide-react-native';
import { Text } from '@/components/Text';
import { Sheet } from '@/components/Sheet';
import { Touchable } from '@/components/Touchable';
import { useTheme, withAlpha } from '@/theme';
import { typeScale } from '@/theme/typography';
import { groupUrl, groupsForYear, YEAR_LABEL, type WhatsAppGroup } from '@shared/whatsappGroups';

type CommunityYear = Parameters<typeof groupsForYear>[0];

/** Preserve the existing year's community links and final-year group chooser. */
export function useWhatsAppCommunity(year: CommunityYear) {
  const groups = useMemo(() => groupsForYear(year), [year]);
  const [choice, setChoice] = useState<WhatsAppGroup[] | null>(null);
  const open = useCallback(() => {
    if (groups.length > 1) setChoice(groups);
    else if (groups[0]) void Linking.openURL(groupUrl(groups[0])).catch(() => {});
  }, [groups]);
  return { open, choice, close: () => setChoice(null), year, subtitle: groups.length > 1 ? 'Choose your group' : 'Notes & updates' };
}

export function CommunityGroupSheet({ choice, close, year }: Pick<ReturnType<typeof useWhatsAppCommunity>, 'choice' | 'close' | 'year'>) {
  const { colors } = useTheme();
  return <Sheet visible={choice !== null} onClose={close} title="Join the community">
    <View style={styles.chooser}>
      <Text style={[typeScale.footnote, { color: colors.textMuted }]}>{YEAR_LABEL[year]} has two groups. Choose whichever is yours.</Text>
      {(choice ?? []).map(group => <Touchable key={group.code} label={`Open ${group.name} on WhatsApp`} hint={group.blurb}
        onPress={() => { close(); void Linking.openURL(groupUrl(group)).catch(() => {}); }}
        style={[styles.wide, { borderColor: withAlpha(colors.green, 0.35), backgroundColor: colors.card }]}>
        <MessageCircle size={20} color={colors.green} />
        <View style={styles.body}><Text style={[typeScale.bodyStrong, { color: colors.text }]}>{group.name}</Text>
          <Text style={[typeScale.caption, { color: colors.textMuted }]}>{group.blurb}</Text></View>
        <ChevronRight size={18} color={colors.green} />
      </Touchable>)}
    </View>
  </Sheet>;
}

/** No network or realtime activity for a decorative entry point. Real room counts are
 * provided by the authorized room lobby, not dummy numbers or the solo timer's count. */
export function CommunityStudyRow({ onCommunity, onStudy, subtitle = 'Notes & updates', compact = false }: {
  onCommunity: () => void; onStudy: () => void; subtitle?: string; compact?: boolean;
}) {
  const { colors } = useTheme();
  const entry = (community: boolean) => {
    const accent = community ? colors.green : colors.fuchsia;
    const Icon = community ? MessageCircle : BookOpen;
    return <Touchable label={community ? 'Join our WhatsApp community' : 'Study with you'}
      hint={community ? 'Opens WhatsApp' : 'Opens native virtual study rooms'}
      onPress={community ? onCommunity : onStudy} scaleTo={0.985}
      style={[styles.half, { borderColor: withAlpha(accent, 0.34), backgroundColor: colors.card }]}>
      <View style={styles.top}>
        <View style={[styles.icon, { backgroundColor: withAlpha(accent, 0.15) }]}><Icon size={17} color={accent}/></View>
        <View style={[styles.tag, { backgroundColor: withAlpha(accent, 0.12) }]}>
          <Text style={[typeScale.caption, { color: accent, fontWeight: '700' }]}>{community ? 'Join' : 'Enter'}</Text>
        </View>
      </View>
      <Text style={[typeScale.callout, { color: colors.text, fontWeight: '700' }]}>{community ? 'WhatsApp community' : 'Study with you'}</Text>
      {!compact && <Text style={[typeScale.caption, { color: colors.textMuted }]}>{community ? subtitle : 'Group focus rooms'}</Text>}
    </Touchable>;
  };
  return <View style={styles.row}>{entry(true)}{entry(false)}</View>;
}

export function StudyRoomEntry({ onPress, home = false }: { onPress: () => void; home?: boolean }) {
  const { colors } = useTheme();
  return <Touchable label={home ? 'Open live study rooms' : 'Virtual Study Room'}
    hint="Opens the native invite-only study room lobby" onPress={onPress} scaleTo={0.985}
    style={[styles.wide, { borderColor: colors.border, backgroundColor: colors.card }]}>
    <View style={[styles.wideIcon, { backgroundColor: withAlpha(colors.fuchsia, 0.14) }]}>
      <Users size={21} color={colors.fuchsia}/>
    </View>
    <View style={styles.body}>
      <Text style={[typeScale.bodyStrong, { color: colors.text }]}>{home ? 'Study together' : 'Virtual Study Room'}</Text>
      <Text style={[typeScale.footnote, { color: colors.textMuted }]}>Quiet group focus · invite-only pilot</Text>
    </View>
    <View style={[styles.tag, { backgroundColor: withAlpha(colors.fuchsia, 0.15) }]}>
      <Text style={[typeScale.caption, { fontWeight: '700', color: colors.fuchsia }]}>Enter</Text>
    </View>
  </Touchable>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, alignItems: 'stretch' },
  half: { flex: 1, flexBasis: 0, minWidth: 0, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, padding: 11, gap: 5 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4 },
  icon: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  tag: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 5, alignSelf: 'center' },
  wide: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, padding: 12, minHeight: 68 },
  wideIcon: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, minWidth: 0, gap: 3 },
  chooser: { gap: 10, paddingBottom: 16 },
});
