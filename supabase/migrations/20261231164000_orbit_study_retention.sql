-- Separate, bounded cleanup: no changes to the app's legacy presence data.
-- UTC 21:15 = 02:45 IST. Consent, XP and trial stay with the account; deletion
-- of auth.users cascades through all study tables.
select cron.schedule('orbit-study-retention','15 21 * * *',$retention$
  delete from orbit_study.sessions where user_id in (
    select user_id from orbit_study.sessions where ends_at<now()-interval '24 hours'
    order by ends_at limit 500);
  delete from orbit_study.reports where id in (
    select id from orbit_study.reports where reviewed_at<now()-interval '90 days'
    order by reviewed_at limit 500);
$retention$);
