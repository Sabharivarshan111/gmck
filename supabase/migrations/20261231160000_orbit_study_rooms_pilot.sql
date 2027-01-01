-- Additive, isolated camera-off pilot. No Realtime publications, media tokens,
-- direct client table access, or changes to existing premium billing.
create schema if not exists orbit_study;
revoke all on schema orbit_study from public, anon, authenticated;
create table orbit_study.settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false
);
insert into orbit_study.settings default values;
create table orbit_study.accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  trial_started_at timestamptz,
  xp bigint not null default 0 check (xp >= 0),
  coins bigint not null default 0 check (coins >= 0),
  focus_minutes bigint not null default 0,
  day date not null default (now() at time zone 'Asia/Kolkata')::date,
  minutes_today integer not null default 0,
  joins_today integer not null default 0,
  reports_today integer not null default 0,
  last_join timestamptz,
  window_started_at timestamptz not null default now(),
  requests integer not null default 0,
  suspended_until timestamptz,
  last_completed_day date,
  streak integer not null default 0
);
create table orbit_study.sessions (
  user_id uuid primary key references orbit_study.accounts(user_id) on delete cascade,
  token uuid not null unique default gen_random_uuid(),
  room text not null check (room in ('pomodoro','deep','library','exam')),
  started_at timestamptz not null,
  ends_at timestamptz not null,
  last_seen timestamptz not null,
  credited_seconds integer not null default 0 check (credited_seconds >= 0),
  duration_minutes integer not null check (duration_minutes in (25,50)),
  status text not null default 'active' check (status in ('active','ended','completed'))
);
create index orbit_study_sessions_active on orbit_study.sessions(room,last_seen,ends_at) where status='active';
create table orbit_study.blocks (
  blocker uuid not null references orbit_study.accounts(user_id) on delete cascade,
  blocked uuid not null references orbit_study.accounts(user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker,blocked), check (blocker <> blocked)
);
create index orbit_study_blocks_reverse on orbit_study.blocks(blocked,blocker);
create table orbit_study.reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid not null references orbit_study.accounts(user_id) on delete cascade,
  subject uuid not null references orbit_study.accounts(user_id) on delete cascade,
  session_token uuid not null,
  reason text not null check (reason in ('unsafe','disruption','spam','other')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (reporter,session_token)
);
create index orbit_study_reports_pending on orbit_study.reports(created_at) where reviewed_at is null;
alter table orbit_study.settings enable row level security;
alter table orbit_study.accounts enable row level security;
alter table orbit_study.sessions enable row level security;
alter table orbit_study.blocks enable row level security;
alter table orbit_study.reports enable row level security;
revoke all on all tables in schema orbit_study from public, anon, authenticated;
-- One RPC, strict action allowlist, authenticated verified account, fixed search
-- path. Locks serialize account actions and the room capacity admission check.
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
  pilot boolean;
  msg text := null;
  rooms jsonb := '[]'::jsonb;
  peers jsonb := '[]'::jsonb;
  active_session jsonb := null;
  seconds_delta integer;
  required_seconds integer;
  reward integer;
begin
  if u is null or coalesce(auth.jwt()->>'is_anonymous','false') = 'true'
    or not exists(select 1 from auth.users x where x.id=u and not coalesce(x.is_anonymous,false)
      and x.email_confirmed_at is not null and (x.banned_until is null or x.banned_until <= t))
  then return jsonb_build_object('error','Sign in with a confirmed email or Google account.'); end if;
  if p_action is null or p_action not in ('state','trial','join','heartbeat','checkin','leave','block','report')
  then return jsonb_build_object('error','Unsupported study action.'); end if;
  insert into orbit_study.accounts(user_id) values(u) on conflict do nothing;
  select * into a from orbit_study.accounts where user_id=u for update;
  if a.window_started_at <= t - interval '1 minute' then
    a.window_started_at := t; a.requests := 0;
  end if;
  if a.requests >= 10 then return jsonb_build_object('error','Slow down. Try again in a minute.'); end if;
  update orbit_study.accounts set window_started_at=a.window_started_at, requests=a.requests+1 where user_id=u;
  if a.day <> d then
    update orbit_study.accounts set day=d,minutes_today=0,joins_today=0,reports_today=0 where user_id=u returning * into a;
  end if;
  select enabled into pilot from orbit_study.settings where singleton;
  select max(expires_at) into premium_until from public.premium_subscriptions
    where user_id=u and plan='adfree_monthly' and starts_at<=t and expires_at>t;
  premium := premium_until is not null;
  access_until := greatest(premium_until,a.trial_started_at + interval '72 hours');
  select * into s from orbit_study.sessions where user_id=u;
  if p_action='leave' then
    update orbit_study.sessions set status='ended' where user_id=u and token=p_session and status='active';
  elsif not coalesce(pilot,false) then msg := 'The room pilot is temporarily closed.';
  elsif a.suspended_until > t then msg := 'Your room access is suspended.';
  elsif p_action='trial' then
    if a.trial_started_at is null and not premium then
      update orbit_study.accounts set trial_started_at=t where user_id=u returning * into a;
    end if;
  elsif p_action='join' then
    if access_until is null or access_until<=t then msg := 'Start your trial or use an active ORBIT Premium plan.';
    elsif p_room is null or p_room not in ('pomodoro','deep','library','exam') then msg := 'Choose a valid room.';
    elsif s.status='active' and s.last_seen>t-interval '95 seconds' and s.ends_at+interval '2 minutes'>t then
      msg := 'Finish or leave your existing session first.';
    elsif a.joins_today>=16 or a.minutes_today>=360 then msg := 'Daily focus limit reached. Take a break.';
    elsif a.last_join>t-interval '30 seconds' then msg := 'Wait 30 seconds before joining again.';
    else
      duration := case when p_room in ('deep','exam') then 50 else 25 end;
      if a.minutes_today+duration>360 then msg := 'Daily focus limit reached. Take a break.';
      elsif access_until < t+make_interval(mins=>duration)+interval '2 minutes' then msg := 'Not enough time remains on your access for a complete session.';
      else
        perform pg_advisory_xact_lock(81327,1);
        -- Refresh wall clock after acquiring admission lock. Expired rows never count.
        t:=clock_timestamp();
        if (select count(*) from orbit_study.sessions where status='active' and last_seen>t-interval '95 seconds' and ends_at+interval '2 minutes'>t)>=50
          then msg:='All study rooms are full. Try again shortly.';
        elsif (select count(*) from orbit_study.sessions where room=p_room and status='active' and last_seen>t-interval '95 seconds' and ends_at+interval '2 minutes'>t)>=12
          then msg:='This room is full. Choose another room.';
        else
          insert into orbit_study.sessions(user_id,room,started_at,ends_at,last_seen,duration_minutes)
          values(u,p_room,t,t+make_interval(mins=>duration),t,duration)
          on conflict(user_id) do update set token=gen_random_uuid(),room=excluded.room,started_at=excluded.started_at,
            ends_at=excluded.ends_at,last_seen=excluded.last_seen,duration_minutes=excluded.duration_minutes,
            credited_seconds=0,status='active';
          update orbit_study.accounts set joins_today=joins_today+1,last_join=t where user_id=u;
        end if;
      end if;
    end if;
  elsif p_action in ('heartbeat','checkin','block','report') then
    if s.token is null or p_session is distinct from s.token or s.status<>'active' then msg:='Your session has ended.';
    elsif access_until is null or access_until<=t or s.last_seen<=t-interval '95 seconds' or s.ends_at+interval '2 minutes'<=t then
      update orbit_study.sessions set status='ended' where user_id=u;
      msg:='Session expired. Join again when ready.';
    elsif p_action in ('heartbeat','checkin') then
      seconds_delta:=greatest(0,floor(extract(epoch from least(t,s.ends_at)-least(s.last_seen,s.ends_at)))::integer);
      -- A request never credits more than elapsed server time; repeated polls cannot farm.
      if p_action='heartbeat' and t<s.last_seen+interval '45 seconds' then
        msg:='The next check-in is not due yet.';
      else
        update orbit_study.sessions set last_seen=t,
          credited_seconds=least(duration_minutes*60,credited_seconds+seconds_delta) where user_id=u returning * into s;
        if p_action='checkin' then
          required_seconds:=s.duration_minutes*60;
          if t<s.ends_at then msg:='Your focus timer is still running.';
          elsif s.credited_seconds<required_seconds-5 then msg:='Focus check-ins were incomplete; no rewards awarded.';
            update orbit_study.sessions set status='ended' where user_id=u;
          elsif a.minutes_today+s.duration_minutes>360 then msg:='Daily reward cap reached.';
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
  if coalesce(pilot,false) and (a.suspended_until is null or a.suspended_until<=t) and access_until>t then
    select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'count',r.n,'capacity',12) order by r.id),'[]'::jsonb) into rooms
    from (select k.id,count(x.token) as n from unnest(array['pomodoro','deep','library','exam']) k(id)
      left join orbit_study.sessions x on x.room=k.id and x.status='active'
        and x.last_seen>t-interval '95 seconds' and x.ends_at+interval '2 minutes'>t
      group by k.id) r;
    if s.status='active' and s.last_seen>t-interval '95 seconds' and s.ends_at+interval '2 minutes'>t then
      active_session:=jsonb_build_object('token',s.token,'room',s.room,'endsAt',s.ends_at,'duration',s.duration_minutes);
      select coalesce(jsonb_agg(jsonb_build_object('token',x.token,'name','Student '||upper(left(x.token::text,4)))),'[]'::jsonb)
        into peers from orbit_study.sessions x where x.room=s.room and x.user_id<>u and x.status='active'
        and x.last_seen>t-interval '95 seconds' and x.ends_at+interval '2 minutes'>t
        and not exists(select 1 from orbit_study.blocks b where (b.blocker=u and b.blocked=x.user_id) or (b.blocker=x.user_id and b.blocked=u));
    end if;
  end if;
  return jsonb_build_object('enabled',coalesce(pilot,false),'suspended',coalesce(a.suspended_until>t,false),
    'message',msg,'serverNow',t,'trialEndsAt',a.trial_started_at+interval '72 hours','accessUntil',access_until,
    'premium',premium,'xp',a.xp,'coins',a.coins,'focusMinutes',a.focus_minutes,'streak',a.streak,
    'minutesToday',a.minutes_today,'rooms',rooms,'session',active_session,'peers',peers,
    'videoEnabled',false,'maxVideoMinutes',0);
end $$;
revoke all on function public.orbit_study_action(text,text,uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.orbit_study_action(text,text,uuid,uuid,text) to authenticated;
-- Privileged moderation is explicitly separate from normal room operations.
create or replace function public.orbit_study_moderate(p_report uuid default null,p_decision text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare subject_id uuid;
begin
  if auth.uid() is null or coalesce(auth.jwt()->>'is_anonymous','false')='true'
    or not exists(select 1 from public.user_roles where user_id=auth.uid() and role::text='admin')
  then raise exception 'Forbidden' using errcode='42501'; end if;
  if p_report is not null then
    if p_decision not in ('dismiss','suspend') or p_decision is null then raise exception 'Invalid decision'; end if;
    select subject into subject_id from orbit_study.reports where id=p_report and reviewed_at is null for update;
    if subject_id is not null then
      if p_decision='suspend' then
        update orbit_study.accounts set suspended_until=clock_timestamp()+interval '7 days' where user_id=subject_id;
        update orbit_study.sessions set status='ended' where user_id=subject_id;
      end if;
      update orbit_study.reports set reviewed_at=clock_timestamp() where id=p_report;
    end if;
  end if;
  -- No emails or profile details, even in the moderation console.
  return (select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) from
    (select id,reason,created_at from orbit_study.reports where reviewed_at is null order by created_at limit 50) r);
end $$;
revoke all on function public.orbit_study_moderate(uuid,text) from public,anon,authenticated;
grant execute on function public.orbit_study_moderate(uuid,text) to authenticated;
