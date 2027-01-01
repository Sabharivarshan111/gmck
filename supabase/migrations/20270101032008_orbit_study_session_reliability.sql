-- Preserve OAuth gates, consent, revocations, trial/XP and 95s idle cap.
-- Expose authoritative reconnect, heartbeat and rejoin timing to clients.
create or replace function public.orbit_study_action(
  p_action text, p_room text default null, p_session uuid default null,
  p_target uuid default null, p_reason text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  t timestamptz := clock_timestamp();
  d date := (t at time zone 'Asia/Kolkata')::date;
  a orbit_study.accounts%rowtype;
  s orbit_study.sessions%rowtype;
  target_user uuid;
  duration integer;
  premium_until timestamptz;
  access_until timestamptz;
  premium boolean;
  rooms_enabled boolean;
  msg text := null;
  rooms jsonb := '[]'::jsonb;
  peers jsonb := '[]'::jsonb;
  active_session jsonb := null;
  required_seconds integer;
  reward integer;
  active_action boolean := false;
  conduct_ok boolean := false;
  budget record;
begin
  if not coalesce(orbit_study.google_session_is_valid(),false)
  then return jsonb_build_object('error','Sign in with Google to access study rooms. If needed, sign out and reconnect using Google.'); end if;
  if p_action is null or p_action not in ('state','accept','trial','join','heartbeat','checkin','leave','block','report')
  then return jsonb_build_object('error','Unsupported study action.'); end if;
  -- Keep the kill switch cheap: no writes for the disabled service.
  select enabled into rooms_enabled from orbit_study.settings where singleton;
  if not coalesce(rooms_enabled,false) then
    return jsonb_build_object('enabled',false,'suspended',false,'message','Study rooms are temporarily unavailable.',
      'serverNow',t,'trialEndsAt',null,'accessUntil',null,'premium',false,'xp',0,'coins',0,'focusMinutes',0,
      'streak',0,'minutesToday',0,'rooms','[]'::jsonb,'session',null,'peers','[]'::jsonb,
      'videoEnabled',false,'maxVideoMinutes',0);
  end if;
  -- Legacy invitations now store consent and permanent revocations; everyone
  -- with a verified Google session may enroll themselves, unless revoked.
  if exists(select 1 from orbit_study.invited_users where user_id=u and revoked_at is not null)
  then return jsonb_build_object('error','Your study room access has been revoked. Contact ORBIT safety support.'); end if;
  -- Bound expensive admitted actions across accounts; this is not an IP/DDoS firewall.
  -- Account lock precedes the shared lock, preventing a flood from one account
  -- consuming all shared tokens or causing account/global lock-order inversion.
  insert into orbit_study.accounts(user_id) values(u) on conflict do nothing;
  select * into a from orbit_study.accounts where user_id=u for update;
  t:=clock_timestamp();
  d:=(t at time zone 'Asia/Kolkata')::date;
  -- Lobby refreshes cannot exhaust the existing session-action allowance.
  -- Both budgets still consume the original shared global budget below.
  if p_action='state' then
    if a.state_window_started_at <= t - interval '1 minute' then
      a.state_window_started_at := t; a.state_requests := 0;
    end if;
    if a.state_requests >= 8 then
      return jsonb_build_object('error','Room refresh limit reached. Please wait a moment.',
        'code','state_rate_limited','retryAfterSeconds',
        greatest(1,ceil(extract(epoch from (a.state_window_started_at+interval '1 minute'-t)))::integer));
    end if;
    update orbit_study.accounts set state_window_started_at=a.state_window_started_at,state_requests=a.state_requests+1 where user_id=u;
  else
    if a.window_started_at <= t - interval '1 minute' then
      a.window_started_at := t; a.requests := 0;
    end if;
    if a.requests >= 10 then
      return jsonb_build_object('error','Room action limit reached. Please wait a moment.',
        'code','action_rate_limited','retryAfterSeconds',
        greatest(1,ceil(extract(epoch from (a.window_started_at+interval '1 minute'-t)))::integer));
    end if;
    update orbit_study.accounts set window_started_at=a.window_started_at,requests=a.requests+1 where user_id=u;
  end if;
  -- Preserve 240 total admitted requests/minute, but reserve 96 for
  -- verified in-room actions (heartbeat, completion, safety, leave).
  -- Lobby state reads use at most 96; all non-session calls use at most 144.
  if p_action in ('heartbeat','checkin','block','report','leave') and p_session is not null then
    select exists(select 1 from orbit_study.sessions x where x.user_id=u and x.token=p_session
      and x.status='active' and x.last_seen>t-interval '95 seconds' and x.ends_at+interval '2 minutes'>t)
      into active_action;
  end if;
  update orbit_study.settings set
    budget_started_at=case when budget_started_at<=t-interval '1 minute' then t else budget_started_at end,
    admitted_requests=case when budget_started_at<=t-interval '1 minute' then 1 else admitted_requests+1 end,
    admitted_state_requests=case when budget_started_at<=t-interval '1 minute' then (p_action='state')::integer else admitted_state_requests+(p_action='state')::integer end,
    admitted_entry_requests=case when budget_started_at<=t-interval '1 minute' then (not active_action)::integer else admitted_entry_requests+(not active_action)::integer end
    where singleton and enabled and (budget_started_at<=t-interval '1 minute' or
      (admitted_requests<240 and (p_action<>'state' or admitted_state_requests<96)
        and (active_action or admitted_entry_requests<144)));
  if not found then
    select enabled,budget_started_at,admitted_requests,admitted_state_requests,admitted_entry_requests into budget
      from orbit_study.settings where singleton;
    if not coalesce(budget.enabled,false) then
      return jsonb_build_object('error','Study rooms are temporarily unavailable.');
    end if;
    return jsonb_build_object('error','Study rooms are busy. Please wait a moment.',
      'code',case when budget.admitted_requests>=240 then 'global_rate_limited' when p_action='state' then 'state_rate_limited' else 'action_rate_limited' end,
      'retryAfterSeconds',greatest(1,least(60,ceil(extract(epoch from (budget.budget_started_at+interval '1 minute'-clock_timestamp())))::integer)));
  end if;
  -- Timers use the clock after both account and shared budget locks.
  t:=clock_timestamp();
  d:=(t at time zone 'Asia/Kolkata')::date;
  if a.day <> d then
    update orbit_study.accounts set day=d,minutes_today=0,joins_today=0,reports_today=0 where user_id=u returning * into a;
  end if;
  select enabled into rooms_enabled from orbit_study.settings where singleton;
  select max(expires_at) into premium_until from public.premium_subscriptions
    where user_id=u and plan='adfree_monthly' and starts_at<=t and expires_at>t;
  premium := premium_until is not null;
  access_until := greatest(premium_until,a.trial_started_at + interval '72 hours');
  select * into s from orbit_study.sessions where user_id=u;
  if p_action='accept' and coalesce(rooms_enabled,false) and (a.suspended_until is null or a.suspended_until<=t) then
    -- Explicit self-attestation and conduct acceptance, not age verification.
    -- Do not auto-enroll on state, and never overwrite a safety revocation.
    insert into orbit_study.invited_users(user_id,accepted_at,conduct_version) values(u,t,1)
      on conflict(user_id) do update set accepted_at=coalesce(orbit_study.invited_users.accepted_at,t),conduct_version=1
      where orbit_study.invited_users.revoked_at is null;
  end if;
  select exists(select 1 from orbit_study.invited_users where user_id=u and revoked_at is null
    and conduct_version=1 and accepted_at is not null) into conduct_ok;
  if p_action='leave' then
    update orbit_study.sessions set status='ended' where user_id=u and token=p_session and status='active';
    if found then msg:='You left the room.'; else msg:='Your session has already ended.'; end if;
  elsif not coalesce(rooms_enabled,false) then msg := 'Study rooms are temporarily unavailable.';
  elsif a.suspended_until > t then msg := 'Your room access is suspended.';
  elsif p_action not in ('state','accept') and not conduct_ok
  then msg:='Accept the adult-only study room rules before joining.';
  elsif p_action='trial' then
    if a.trial_started_at is null and not premium then
      update orbit_study.accounts set trial_started_at=t where user_id=u returning * into a;
    end if;
  elsif p_action='state' and s.status='active' and (s.last_seen<=t-interval '95 seconds' or s.ends_at+interval '2 minutes'<=t) then
    update orbit_study.sessions set status='ended' where user_id=u and token=s.token and status='active';
    msg:='Your previous session expired after inactivity. Choose a room to start again.';
  elsif p_action='join' then
    if access_until is null or access_until<=t then msg := 'Start your trial or use an active ORBIT Premium plan.';
    elsif p_room is null or p_room not in ('pomodoro','deep','library','exam') then msg := 'Choose a valid room.';
    elsif s.status='active' and s.last_seen>t-interval '95 seconds' and s.ends_at+interval '2 minutes'>t then
      msg := case when s.room=p_room then 'You are already in this room. Your timer is running.' else 'Finish or leave your existing session first.' end;
    elsif a.joins_today>=16 or a.minutes_today>=240 then msg := 'Daily focus limit reached. Take a break.';
    elsif a.last_join>t-interval '30 seconds' then msg := 'Wait 30 seconds before joining again.';
    else
      duration := case when p_room in ('deep','exam') then 50 else 25 end;
      if a.minutes_today+duration>240 then msg := 'Daily focus limit reached. Take a break.';
      elsif access_until < t+make_interval(mins=>duration)+interval '2 minutes' then msg := 'Not enough time remains on your access for a complete session.';
      else
        perform pg_advisory_xact_lock(81327,1);
        -- Refresh wall clock after acquiring admission lock. Expired rows never count.
        t:=clock_timestamp();
        if (select count(*) from orbit_study.sessions where status='active' and last_seen>t-interval '95 seconds' and ends_at+interval '2 minutes'>t)>=32
          then msg:='All study rooms are full. Try again shortly.';
        elsif (select count(*) from orbit_study.sessions where room=p_room and status='active' and last_seen>t-interval '95 seconds' and ends_at+interval '2 minutes'>t)>=8
          then msg:='This room is full. Choose another room.';
        elsif exists(select 1 from orbit_study.sessions x join orbit_study.blocks b
          on ((b.blocker=u and b.blocked=x.user_id) or (b.blocker=x.user_id and b.blocked=u))
          where x.room=p_room and x.status='active' and x.last_seen>t-interval '95 seconds' and x.ends_at+interval '2 minutes'>t)
          then msg:='This room is unavailable. Choose another room.';
        else
          insert into orbit_study.sessions(user_id,room,started_at,ends_at,last_seen,duration_minutes)
          values(u,p_room,t,t+make_interval(mins=>duration),t,duration)
          on conflict(user_id) do update set token=gen_random_uuid(),room=excluded.room,started_at=excluded.started_at,
            ends_at=excluded.ends_at,last_seen=excluded.last_seen,duration_minutes=excluded.duration_minutes,
            credited_seconds=0,status='active';
          update orbit_study.accounts set joins_today=joins_today+1,last_join=t where user_id=u;
          msg:='Room joined. Your focus timer is running.';
        end if;
      end if;
    end if;
  elsif p_action in ('heartbeat','checkin','block','report') then
    if s.token is null or p_session is distinct from s.token or s.status<>'active' then msg:='Your session has ended.';
    elsif access_until is null or access_until<=t or s.last_seen<=t-interval '95 seconds' or s.ends_at+interval '2 minutes'<=t then
      update orbit_study.sessions set status='ended' where user_id=u;
      msg:='Session expired. Join again when ready.';
    elsif p_action in ('heartbeat','checkin') then
      -- Every accepted interval has already passed the idle check above.
      -- Use continuous elapsed time since this server-created join, not the
      -- sum of rounded per-heartbeat seconds: flooring each 60-second gap
      -- loses up to 50 seconds per session and wrongly denies rewards.
      -- An idle gap ends the session; the next join resets its start/token.
      -- Repeated calls cannot credit more than real server elapsed time.
      -- Older clients' minute timer was anchored to screen entry, not join.
      -- Accept an early heartbeat from 25s onward so their next 60s tick
      -- cannot miss the 95s idle window. Credit is still elapsed server time
      -- and all per-user/global budgets are unchanged.
      if p_action='heartbeat' and t<s.last_seen+interval '25 seconds' then
        msg:=null;
      else
        update orbit_study.sessions set last_seen=greatest(last_seen,t),
          credited_seconds=least(duration_minutes*60,greatest(0,credited_seconds,
            floor(extract(epoch from least(t,ends_at)-started_at))::integer)) where user_id=u returning * into s;
        if p_action='checkin' then
          required_seconds:=s.duration_minutes*60;
          if t<s.ends_at then msg:='Your focus timer is still running.';
          elsif s.credited_seconds<required_seconds-5 then msg:='Focus check-ins were incomplete; no rewards awarded.';
            update orbit_study.sessions set status='ended' where user_id=u;
          elsif a.minutes_today+s.duration_minutes>240 then msg:='Daily reward cap reached.';
            update orbit_study.sessions set status='ended' where user_id=u;
          else
            reward:=s.duration_minutes * case when premium then 2 else 1 end;
            update orbit_study.sessions set status='completed' where user_id=u;
            update orbit_study.accounts set xp=xp+reward,coins=coins+reward,
              focus_minutes=focus_minutes+s.duration_minutes,minutes_today=minutes_today+s.duration_minutes,
              streak=case when last_completed_day=d then streak when last_completed_day=d-1 then streak+1 else 1 end,
              last_completed_day=d where user_id=u;
            msg:='Focus session completed. Rewards added.';
          end if;
        end if;
      end if;
    else
      select x.user_id into target_user from orbit_study.sessions x where x.token=p_target
        and x.user_id<>u and x.room=s.room and x.status='active'
        and x.last_seen>t-interval '95 seconds' and x.ends_at+interval '2 minutes'>t;
      if target_user is null then msg:='That participant is no longer in the room.';
      elsif p_action='report' and (p_reason is null or p_reason not in ('unsafe','disruption','spam','other')) then msg:='Choose a report reason.';
      elsif p_action='report' and a.reports_today>=3 then msg:='Daily report limit reached. You can still block or leave.';
      else
        insert into orbit_study.blocks(blocker,blocked) values(u,target_user) on conflict do nothing;
        if p_action='report' then
          insert into orbit_study.reports(reporter,subject,session_token,reason) values(u,target_user,p_target,p_reason) on conflict do nothing;
          if found then update orbit_study.accounts set reports_today=reports_today+1 where user_id=u; end if;
          msg:='Report submitted; participant hidden.';
        else msg:='Participant blocked.'; end if;
      end if;
    end if;
  end if;
  select * into a from orbit_study.accounts where user_id=u;
  select * into s from orbit_study.sessions where user_id=u;
  access_until:=greatest(premium_until,a.trial_started_at+interval '72 hours');
  if coalesce(rooms_enabled,false) and conduct_ok and (a.suspended_until is null or a.suspended_until<=t) and access_until>t then
    select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'count',r.n,'capacity',8) order by r.id),'[]'::jsonb) into rooms
    from (select k.id,count(x.token) as n from unnest(array['pomodoro','deep','library','exam']) k(id)
      left join orbit_study.sessions x on x.room=k.id and x.status='active'
        and x.last_seen>t-interval '95 seconds' and x.ends_at+interval '2 minutes'>t
      group by k.id) r;
    if s.status='active' and s.last_seen>t-interval '95 seconds' and s.ends_at+interval '2 minutes'>t then
      active_session:=jsonb_build_object('token',s.token,'room',s.room,'endsAt',s.ends_at,'duration',s.duration_minutes,'lastSeenAt',s.last_seen,'joinedAt',s.started_at);
      select coalesce(jsonb_agg(jsonb_build_object('token',x.token,'name','Student '||upper(left(x.token::text,4)))),'[]'::jsonb)
        into peers from orbit_study.sessions x where x.room=s.room and x.user_id<>u and x.status='active'
        and x.last_seen>t-interval '95 seconds' and x.ends_at+interval '2 minutes'>t
        and not exists(select 1 from orbit_study.blocks b where (b.blocker=u and b.blocked=x.user_id) or (b.blocker=x.user_id and b.blocked=u));
    end if;
  end if;
  return jsonb_build_object('enabled',coalesce(rooms_enabled,false),'suspended',coalesce(a.suspended_until>t,false),
    'message',msg,'serverNow',t,'trialEndsAt',a.trial_started_at+interval '72 hours','accessUntil',access_until,
    'acceptedConduct',conduct_ok,
    'premium',premium,'xp',a.xp,'coins',a.coins,'focusMinutes',a.focus_minutes,'streak',a.streak,
    'minutesToday',a.minutes_today,'rooms',rooms,'session',active_session,'peers',peers,'nextJoinAt',a.last_join+interval '30 seconds',
    'videoEnabled',false,'maxVideoMinutes',0);
end $$;
revoke all on function public.orbit_study_action(text,text,uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.orbit_study_action(text,text,uuid,uuid,text) to authenticated;

