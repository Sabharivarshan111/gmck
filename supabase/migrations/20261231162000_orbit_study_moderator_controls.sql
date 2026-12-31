-- Moderator decisions are auditable. A moderator can stop admissions without
-- waiting for a client update. Reopening requires privileged database access.
alter table orbit_study.reports
  add column decision text check (decision in ('dismiss','suspend')),
  add column reviewer_id uuid references auth.users(id) on delete set null;
create or replace function public.orbit_study_moderate(p_report uuid default null,p_decision text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare subject_id uuid;
begin
  if auth.uid() is null or coalesce(auth.jwt()->>'is_anonymous','false')='true'
    or not exists(select 1 from auth.users where id=auth.uid() and not coalesce(is_anonymous,false)
      and email_confirmed_at is not null and (banned_until is null or banned_until<=clock_timestamp()))
    or not exists(select 1 from public.user_roles where user_id=auth.uid() and role::text='admin')
  then raise exception 'Forbidden' using errcode='42501'; end if;
  if p_report is null and p_decision='pause' then
    update orbit_study.settings set enabled=false where singleton;
  elsif p_report is not null then
    if p_decision not in ('dismiss','suspend') or p_decision is null then raise exception 'Invalid decision'; end if;
    select subject into subject_id from orbit_study.reports where id=p_report and reviewed_at is null for update;
    if subject_id is not null then
      if p_decision='suspend' then
        update orbit_study.accounts set suspended_until=clock_timestamp()+interval '7 days' where user_id=subject_id;
        update orbit_study.sessions set status='ended' where user_id=subject_id;
      end if;
      update orbit_study.reports set reviewed_at=clock_timestamp(),decision=p_decision,reviewer_id=auth.uid() where id=p_report;
    end if;
  elsif p_decision is not null then raise exception 'Invalid decision'; end if;
  -- Retain resolved reports for 90 days; unresolved cases remain for review.
  delete from orbit_study.reports where reviewed_at<clock_timestamp()-interval '90 days';
  return (select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) from
    (select id,reason,created_at from orbit_study.reports where reviewed_at is null order by created_at limit 50) r);
end $$;
revoke all on function public.orbit_study_moderate(uuid,text) from public,anon,authenticated;
grant execute on function public.orbit_study_moderate(uuid,text) to authenticated;
