-- Run on a disposable project, or via privileged SQL during a maintenance window.
-- Every write is rolled back by the final sentinel exception, including test users.
do $$
declare
  u uuid := gen_random_uuid();
  v uuid := gen_random_uuid();
  f uuid;
  u_auth uuid:=gen_random_uuid(); v_auth uuid:=gen_random_uuid(); f_auth uuid:=gen_random_uuid(); password_auth uuid:=gen_random_uuid();
  r jsonb;
  us uuid;
  vs uuid;
  initial_trial timestamptz;
  i integer;
begin
  perform set_config('request.jwt.claims','{}',true);
  perform set_config('request.jwt.claim.sub','',true);
  r:=public.orbit_study_action('state');
  if r->>'error' is null then raise exception 'guest rejection failed'; end if;
  insert into auth.users(id,email,email_confirmed_at,is_anonymous) values
    (u,'study-test-'||u||'@example.invalid',now(),false),
    (v,'study-test-'||v||'@example.invalid',now(),false);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'session_id',u_auth,'role','authenticated','is_anonymous',false)::text,true);
  perform set_config('request.jwt.claim.sub',u::text,true);
  insert into auth.identities(provider_id,user_id,identity_data,provider) values
    (u::text,u,jsonb_build_object('sub',u::text,'email_verified',true),'google'),
    (v::text,v,jsonb_build_object('sub',v::text,'email_verified',true),'google'),
    (v::text||'-email',v,jsonb_build_object('sub',v::text,'email_verified',true),'email');
  insert into auth.sessions(id,user_id,created_at,updated_at) values
    (u_auth,u,now(),now()),(v_auth,v,now(),now()),(password_auth,v,now(),now());
  insert into auth.mfa_amr_claims(id,session_id,authentication_method,created_at,updated_at) values
    (gen_random_uuid(),u_auth,'oauth',now(),now()),(gen_random_uuid(),v_auth,'oauth',now(),now()),(gen_random_uuid(),password_auth,'password',now(),now());
  update orbit_study.settings set enabled=true,admitted_requests=0,admitted_state_requests=0,admitted_entry_requests=0,budget_started_at=clock_timestamp() where singleton;
  -- Existing sessions remain untouched outside this rollback-only test.
  update orbit_study.sessions set status='ended' where status='active';
  perform set_config('request.jwt.claim.sub',v::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',v,'session_id',password_auth,'role','authenticated','is_anonymous',false)::text,true);
  r:=public.orbit_study_action('state');
  if coalesce(r->>'error','') not like 'Sign in with Google%' then raise exception 'password session with linked Google was allowed'; end if;
  perform set_config('request.jwt.claim.sub',u::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'session_id',u_auth,'role','authenticated','is_anonymous',false)::text,true);
  r:=public.orbit_study_action('state');
  if r->>'enabled' is distinct from 'true' or r->>'acceptedConduct' is distinct from 'false' or r->>'trialEndsAt' is not null
    or exists(select 1 from orbit_study.invited_users where user_id=u)
    then raise exception 'self-service lobby failed or state auto-enrolled user'; end if;
  r:=public.orbit_study_action('trial');
  if coalesce(r->>'message','') not like 'Accept the adult-only%' then raise exception 'conduct gate failed'; end if;
  perform public.orbit_study_action('accept');
  r:=public.orbit_study_action('state');
  if r->>'enabled' is distinct from 'true' or r->>'videoEnabled' is distinct from 'false' or r->>'maxVideoMinutes' is distinct from '0' then raise exception 'pilot flags invalid'; end if;
  r:=public.orbit_study_action('join','pomodoro');
  if r->'session' is distinct from 'null'::jsonb then raise exception 'trial gate failed'; end if;
  r:=public.orbit_study_action('trial');
  initial_trial:=(r->>'trialEndsAt')::timestamptz;
  r:=public.orbit_study_action('trial');
  if (r->>'trialEndsAt')::timestamptz is distinct from initial_trial then raise exception 'trial reset'; end if;
  update orbit_study.accounts set requests=0 where user_id=u;
  r:=public.orbit_study_action('join','pomodoro');
  us:=(r->'session'->>'token')::uuid;
  if us is null then raise exception 'join failed: %',r->>'message'; end if;
  r:=public.orbit_study_action('join','deep');
  if (r->'session'->>'token')::uuid is distinct from us then raise exception 'duplicate session'; end if;
  r:=public.orbit_study_action('checkin',null,gen_random_uuid());
  if r->>'xp' is distinct from '0' then raise exception 'foreign session awarded points'; end if;
  r:=public.orbit_study_action('checkin',null,us);
  if r->>'xp' is distinct from '0' then raise exception 'early reward'; end if;
  -- A normal user cannot access moderation even if they call the RPC directly.
  begin
    perform public.orbit_study_moderate();
    raise exception 'moderator gate failed';
  exception when insufficient_privilege then null;
  end;
  perform set_config('request.jwt.claim.sub',v::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',v,'session_id',v_auth,'role','authenticated','is_anonymous',false)::text,true);
  perform public.orbit_study_action('accept');
  perform public.orbit_study_action('trial');
  r:=public.orbit_study_action('join','pomodoro');
  vs:=(r->'session'->>'token')::uuid;
  if vs is null then raise exception 'second Google+email linked OAuth join failed'; end if;
  -- At peak lobby traffic, an active session's valid heartbeat still has
  -- reserved capacity, while new lobby/entry requests are throttled.
  update orbit_study.settings set admitted_requests=144,admitted_state_requests=96,admitted_entry_requests=144,budget_started_at=clock_timestamp() where singleton;
  r:=public.orbit_study_action('state');
  if r->>'code' is distinct from 'state_rate_limited' then raise exception 'lobby budget failed'; end if;
  r:=public.orbit_study_action('join','deep');
  if r->>'code' is distinct from 'action_rate_limited' then raise exception 'entry budget failed'; end if;
  r:=public.orbit_study_action('heartbeat',null,vs);
  if r->>'error' is not null or r->'session'->>'token' is distinct from vs::text then raise exception 'active session reserve failed'; end if;
  update orbit_study.settings set admitted_requests=0,admitted_state_requests=0,admitted_entry_requests=0,budget_started_at=clock_timestamp() where singleton;
  update orbit_study.accounts set requests=0,state_requests=0 where user_id=v;
  if not (r->'peers' @> jsonb_build_array(jsonb_build_object('token',us))) then raise exception 'peer not visible'; end if;
  r:=public.orbit_study_action('report',null,vs,us,'spam');
  if jsonb_array_length(r->'peers')<>0 then raise exception 'report did not hide peer'; end if;
  if not exists(select 1 from orbit_study.reports where reporter=v and subject=u) then raise exception 'report not stored'; end if;
  -- Fill the room with fixture sessions; the 9th admission must be rejected.
  for i in 1..6 loop
    f:=gen_random_uuid();
    insert into auth.users(id,email,email_confirmed_at,is_anonymous) values(f,'study-test-'||f||'@example.invalid',now(),false);
    insert into orbit_study.accounts(user_id,trial_started_at) values(f,now());
    insert into orbit_study.sessions(user_id,room,started_at,ends_at,last_seen,duration_minutes)
      values(f,'pomodoro',now(),now()+interval '25 minutes',now(),25);
  end loop;
  f:=gen_random_uuid();
  insert into auth.users(id,email,email_confirmed_at,is_anonymous) values(f,'study-test-'||f||'@example.invalid',now(),false);
  insert into auth.identities(provider_id,user_id,identity_data,provider) values(f::text,f,jsonb_build_object('sub',f::text,'email_verified',true),'google');
  insert into auth.sessions(id,user_id,created_at,updated_at) values(f_auth,f,now(),now());
  insert into auth.mfa_amr_claims(id,session_id,authentication_method,created_at,updated_at) values(gen_random_uuid(),f_auth,'oauth',now(),now());
  perform set_config('request.jwt.claim.sub',f::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',f,'session_id',f_auth,'role','authenticated','is_anonymous',false)::text,true);
  perform public.orbit_study_action('accept');
  perform public.orbit_study_action('trial');
  r:=public.orbit_study_action('join','pomodoro');
  if r->'session' is distinct from 'null'::jsonb or r->>'message' not like '%full%' then raise exception 'room capacity failed'; end if;
  -- Simulate server-observed elapsed time, not a client clock. One reward only.
  perform set_config('request.jwt.claim.sub',u::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'session_id',u_auth,'role','authenticated','is_anonymous',false)::text,true);
  update orbit_study.accounts set requests=0 where user_id=u;
  update orbit_study.sessions set started_at=clock_timestamp()-interval '25 minutes',ends_at=clock_timestamp()-interval '1 second',
    last_seen=clock_timestamp()-interval '61 seconds',credited_seconds=1440 where user_id=u;
  r:=public.orbit_study_action('checkin',null,us);
  if (r->>'xp')::integer<>25 or (r->>'coins')::integer<>25 then raise exception 'completion failed: %',r->>'message'; end if;
  r:=public.orbit_study_action('checkin',null,us);
  if (r->>'xp')::integer<>25 then raise exception 'reward replay'; end if;
  -- Ordinary heartbeat jitter formerly lost a fraction at each floor(),
  -- denying valid long sessions. Simulate a continuously attended server
  -- session with prior accumulated rounding loss; final credit must be 50.
  perform set_config('request.jwt.claim.sub',v::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',v,'session_id',v_auth,'role','authenticated','is_anonymous',false)::text,true);
  update orbit_study.accounts set requests=0 where user_id=v;
  update orbit_study.sessions set started_at=clock_timestamp()-interval '50 minutes 1 second',
    ends_at=clock_timestamp()-interval '1 second',last_seen=clock_timestamp()-interval '61 seconds',
    duration_minutes=50,credited_seconds=2918,status='active' where user_id=v;
  r:=public.orbit_study_action('checkin',null,vs);
  if (r->>'xp')::integer<>50 then raise exception 'continuous focus lost to rounding: %',r->>'message'; end if;
  -- No cumulative credit for a session that has missed its idle deadline.
  update orbit_study.sessions set started_at=clock_timestamp()-interval '25 minutes 1 second',
    ends_at=clock_timestamp()-interval '1 second',last_seen=clock_timestamp()-interval '96 seconds',
    duration_minutes=25,credited_seconds=0,status='active' where user_id=v;
  r:=public.orbit_study_action('checkin',null,vs);
  if (r->>'xp')::integer<>50 or r->'session' is distinct from 'null'::jsonb then raise exception 'idle session awarded credit'; end if;
  perform set_config('request.jwt.claim.sub',u::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'session_id',u_auth,'role','authenticated','is_anonymous',false)::text,true);
  update orbit_study.accounts set trial_started_at=now()-interval '73 hours' where user_id=u;
  r:=public.orbit_study_action('join','deep');
  if r->'session' is distinct from 'null'::jsonb then raise exception 'expired trial allowed'; end if;
  update orbit_study.accounts set requests=10,window_started_at=clock_timestamp(),
    state_requests=0,state_window_started_at=clock_timestamp() where user_id=u;
  r:=public.orbit_study_action('state');
  if r->>'enabled' is distinct from 'true' then raise exception 'state blocked by action cap'; end if;
  r:=public.orbit_study_action('join','deep');
  if r->>'code' is distinct from 'action_rate_limited' or coalesce((r->>'retryAfterSeconds')::int,0) not between 1 and 60 then raise exception 'action cap failed'; end if;
  update orbit_study.accounts set requests=0,state_requests=8,state_window_started_at=clock_timestamp() where user_id=u;
  r:=public.orbit_study_action('state');
  if r->>'code' is distinct from 'state_rate_limited' or coalesce((r->>'retryAfterSeconds')::int,0) not between 1 and 60 then raise exception 'state cap failed'; end if;
  r:=public.orbit_study_action('accept');
  if r->>'acceptedConduct' is distinct from 'true' then raise exception 'refresh cap blocked room action'; end if;
  update orbit_study.accounts set state_requests=0 where user_id=u;
  update orbit_study.settings set admitted_requests=240,budget_started_at=clock_timestamp() where singleton;
  r:=public.orbit_study_action('state');
  if r->>'code' is distinct from 'global_rate_limited' or coalesce((r->>'retryAfterSeconds')::int,0) not between 1 and 60 then raise exception 'global budget failed'; end if;
  -- A prior safety revocation must never be cleared by self-enrollment.
  update orbit_study.invited_users set revoked_at=clock_timestamp() where user_id=u;
  r:=public.orbit_study_action('accept');
  if coalesce(r->>'error','') not like '%revoked%' or not exists(select 1 from orbit_study.invited_users where user_id=u and revoked_at is not null)
    then raise exception 'revocation bypass'; end if;
  raise exception using errcode='PZ001',message='success: rollback all test fixtures';
exception when sqlstate 'PZ001' then
  raise notice 'Study room backend assertions passed; fixtures rolled back.';
end $$;
