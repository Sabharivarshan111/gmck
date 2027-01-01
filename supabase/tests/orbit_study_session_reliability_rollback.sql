do $$ declare u uuid:=gen_random_uuid(); sess uuid:=gen_random_uuid(); room_token uuid; r jsonb; first_seen timestamptz; begin
insert into auth.users(id,email,email_confirmed_at,is_anonymous) values(u,'study-rejoin-test-'||u||'@example.invalid',now(),false);
insert into auth.identities(provider_id,user_id,identity_data,provider) values(u::text,u,jsonb_build_object('sub',u::text,'email_verified',true),'google');
insert into auth.sessions(id,user_id,created_at,updated_at) values(sess,u,now(),now());
insert into auth.mfa_amr_claims(id,session_id,authentication_method,created_at,updated_at) values(gen_random_uuid(),sess,'oauth',now(),now());
perform set_config('request.jwt.claim.sub',u::text,true);
perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'role','authenticated','session_id',sess,'is_anonymous',false)::text,true);
r:=public.orbit_study_action('state'); if r->>'enabled' is distinct from 'true' or r->>'acceptedConduct' is distinct from 'false' then raise exception 'lobby gate failed'; end if;
perform public.orbit_study_action('accept'); perform public.orbit_study_action('trial');
r:=public.orbit_study_action('join','library'); room_token:=(r->'session'->>'token')::uuid;
if room_token is null or r->>'message' is distinct from 'Room joined. Your focus timer is running.' or r->'session'->>'lastSeenAt' is null or r->>'nextJoinAt' is null then raise exception 'join response invalid %',r; end if;
r:=public.orbit_study_action('join','library'); if r->'session'->>'token' is distinct from room_token::text then raise exception 'idempotent join lost room'; end if;
r:=public.orbit_study_action('state'); if r->'session'->>'token' is distinct from room_token::text then raise exception 'resume lost session'; end if;
-- A legacy client can send its first interval tick 40s after joining.
update orbit_study.sessions set started_at=clock_timestamp()-interval '40 seconds',last_seen=clock_timestamp()-interval '40 seconds' where user_id=u returning last_seen into first_seen;
r:=public.orbit_study_action('heartbeat',null,room_token); if (r->'session'->>'lastSeenAt')::timestamptz <= first_seen+interval '30 seconds' or r->>'xp' is distinct from '0' then raise exception '40s heartbeat rejected or granted early XP'; end if;
first_seen:=(r->'session'->>'lastSeenAt')::timestamptz;
r:=public.orbit_study_action('heartbeat',null,room_token); if (r->'session'->>'lastSeenAt')::timestamptz is distinct from first_seen then raise exception 'duplicate heartbeat accepted'; end if;
-- A real leave is immediate; clicking join again cannot bypass cooldown.
r:=public.orbit_study_action('leave',null,room_token); if r->>'message' is distinct from 'You left the room.' or r->'session' is distinct from 'null'::jsonb then raise exception 'leave failed'; end if;
r:=public.orbit_study_action('join','library'); if r->>'message' is distinct from 'Wait 30 seconds before joining again.' or r->'session' is distinct from 'null'::jsonb then raise exception 'cooldown bypass'; end if;
update orbit_study.accounts set requests=0,last_join=clock_timestamp()-interval '31 seconds' where user_id=u;
r:=public.orbit_study_action('join','library'); room_token:=(r->'session'->>'token')::uuid; if room_token is null then raise exception 'rejoin failed'; end if;
update orbit_study.sessions set last_seen=clock_timestamp()-interval '96 seconds' where user_id=u;
r:=public.orbit_study_action('state'); if r->'session' is distinct from 'null'::jsonb or coalesce(r->>'message','') not like '%expired%' then raise exception 'idle eviction failed'; end if;
raise exception using errcode='PZ001',message='all session reliability assertions passed'; exception when sqlstate 'PZ001' then raise notice 'Session timing, resume, cooldown and expiry passed; rolled back fixture.'; end $$;