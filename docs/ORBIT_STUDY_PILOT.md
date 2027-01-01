# ORBIT Study — closed pilot (2026-12-31)

The shared native screen in mobile/src/screens/StudyRoomsScreen.tsx is available
under Home → Study rooms, and the React Native Web route is /study-rooms.
This is a **closed, camera-off candidate**, not an active paid public product.
The database kill switch defaults to false. Do not enable public rooms until
the independent security review's broader account/privacy gates are resolved,
the device and concurrency tests pass, and the owner assigns a moderator.

## Server contract and cost envelope

- Existing Supabase project, no new project or media provider. New schema has
  RLS on every table, no direct authenticated/anonymous table access, no
  Realtime publications, and two narrowly scoped RPCs with fixed search paths.
- An operator must admit a reviewed adult cohort in the private invited_users
  table. Google-only identity, no password-linked or mixed identity accounts,
  and explicit 18+ conduct acceptance are required. Self-attestation is not
  age verification. Existing sign-in and billing are unchanged.
- 72-hour non-resetting server trial starts explicitly; active adfree_monthly
  ORBIT Premium is included for the pilot (2x XP/coins). Study-specific ₹199
  billing is not implemented or advertised for purchase. No checkout, card
  collection, new entitlement rows or paid provider calls.
- Four fixed rooms, 8 per room, 32 concurrent globally; one session per account,
  25/50-minute timer, 95-second inactivity expiry, 16 joins and 240 rewarded
  minutes per India-calendar day, 30-second join cooldown, 8 lobby refreshes/minute and 10 room actions/minute
  per account, 240 admitted requests/minute across the pilot.
- One foreground heartbeat every 60 seconds; no lobby poll, no media streams,
  no public broadcast or arbitrary text. At 32 continuously active seats the
  expected heartbeat rate is 32/minute (about 0.53/s), or 1.38M/month at 24/7
  saturation; these are RPC requests, not Realtime messages. Actual database
  latency, concurrency and costs still need load tests. Request caps are not
  an IP/DDoS firewall.
- Pseudonyms are random per membership, no camera/mic/DM/upload permissions.
  Block/report during an active session, mutually hidden peers, no admission
  into a room with an active blocked peer. Three reports/day/account. Moderator
  reviews reports, can dismiss/suspend for seven days and pause pilot; only
  database operator can reopen. Reports cannot yet be filed after the peer
  leaves: keep this limitation in launch review.
- XP/coins only after server elapsed-time check-ins and completion, one reward
  per session; cannot prove attention or defeat all automation. No real-value
  prizes or public leaderboards. The daily XP limit encourages breaks.
- Daily cleanup deletes expired session rows after 24h and reviewed reports
  after 90 days in bounded batches; unresolved reports remain for review.
  Auth account deletion cascades through the pilot tables.
- Video is hard-disabled: zero calls, zero media tokens, zero video minutes.
  Future adult invite-only SFU requires 1:1, two-way consent, 15 min hard call
  cap, 30 trial/60 paid min per day, concurrency/bandwidth budgets and a tested
  provider-side disconnect switch. Not a feature of this candidate. Screen
  capture by another device cannot be guaranteed preventable.

## Verification and release

Live database migration applied with pilot disabled. Run
supabase/tests/orbit_study_pilot_rollback.sql in a test project (it uses
synthetic Google fixtures and rolls them back); it covers access/invite/conduct,
trial, duplicate sessions, reward replay, room capacity, moderation denial,
report/block, expiration and request caps. Verify RLS/grants, cron job and
zero leftover fixtures. Database observed 60 maximum connections, 17 in a
single snapshot, 333 MB; these are not load-test results or billing quotas.

Shared app version stays pinned at 38, per owner release rules; Android internal
candidate is ad-free and must not be treated as Play-published. Web preview /
Android device acceptance, full auth/payment regression, two-tab/offline/
background expiry, concurrent last-seat and rate/load checks remain required.
Do not alter existing billing or public Realtime policies from this branch.
Review independent audit privately with the app owner before changing them.

## Follow-up acceptance (31 December 2026)

- Vercel preview of the first candidate reached READY; no production promotion.
  Android run 52949225654 passed typecheck but correctly failed the keyboard
  guard before signing. The screen now uses KeyboardSafe and dismisses the IME
  on completion/leave; private goals, report target and consent checkbox are
  cleared when switching accounts. The keyboard guard, local TypeScript,
  focused lint and native-web production build pass.
- Sixth additive migration repairs cumulative focus timing: rounding each
  heartbeat could deny a valid long session, despite timely check-ins. Exact
  cumulative server elapsed seconds are used only after passing the idle check.
  The expanded rollback SQL assertions pass, including valid long-session
  credit and an idle session denied credit. No residual synthetic users,
  invites or sessions; RLS and revoked public access are unchanged.
- A browser acceptance harness exercises the real web bundle with isolated
  synthetic auth and RPC responses (no external network or live reward writes).
  Local Chromium executable is absent, so the dedicated GitHub Actions job
  must run it and retain screenshots. Device, real OAuth and concurrent last
  seat testing are still required. Pilot and video remain off.

## Native placement and Google Play compliance candidate

- Home: keep the original Ask AI quick tile; split the WhatsApp pill and
  Study with you card side by side, with a full-width study-room entry below.
  Pomodoro: keep the tree, clock, controls and solo presence pill; add the
  native study-room entry and paired community cards below. All entries use
  the same React Native Home-stack screen. No WebView or browser redirect.
  No study-room RPCs on decorative cards and no invented active counts.
- Owner explicitly clarified on 2027-01-01 that existing ORBIT Premium checkout must remain unchanged; the previous link-out change is reverted. The native Premium checkout remains as before, and existing website checkout, entitlement verification and prices are unchanged. No additional Study Rooms purchase path has been introduced. Existing outbound checkout remains a separate Play policy risk, not a newly certified billing flow.
- Native conduct text explicitly prohibits CSAE and other objectionable
  behavior, includes the existing support email for post-session concerns,
  and public standards are drafted at /study-room-safety. Public page and
  privacy policy update must be deployed and verified before launch.
- Google Play sources reviewed: Payments 9858738, alternative billing India
  13306652, UGC 9876937, age-restricted functionality 16302250, child safety
  9878809, User Data 10144311, account deletion 13327111. External websites
  and WebViews do not exempt a Play-distributed app from applicable rules.
- Do NOT publish a release containing active public rooms until the owner
  appoints a trained moderator and child-safety point of contact, verifies
  age/invite process and escalation/response procedures, updates Play app
  content, Data safety, target audience and IARC answers as applicable, and
  confirms the public privacy/deletion pages and functioning actual account
  deletion. If later offering paid room access, use verified Play Billing
  or formally enrolled eligible billing program. Recheck policy and Play
  Console declarations on submission; no guarantee of review approval.
- Existing global solo-focus presence remains a separate privacy risk;
  migrate to aggregate-only reads compatibly before opening rooms broadly.

## Rate-limit repair (1 January 2027)

- Live migration separates refresh and action budgets; keeps the shared 240/minute cap, invitation gate, trial records, zero media and capacity limits intact. Rollback-only synthetic SQL assertions passed for refresh/action independence, retry seconds, invite denial, and shared global cap; no fixtures remained.
- Shared mobile/web UI handles explicit retry seconds and debounces lobby refreshes. A refresh cooldown does not disable room actions. No automated retries. Browser fixture now tests this contract. Existing Android installs receive the backend fix without an update, while the UI requires a new candidate.
