# Progress

## Done
- 2026-12-22: Kickoff. Brief, CLAUDE.md, plan and open items merged.
- 2026-12-22: Landing page copied to the `landing` branch.
- 2026-12-22: Phase 1 code, tasks 1.2 to 1.10 (see test results).

## Next
- Finish phase 1: tasks 1.1 and 1.9 and the sign-in test, all waiting on accounts.
- Phase 2.

## Blocked
- 1.1: Vercel production still deploys from `main`. A test push to `landing` on
  2026-12-22 deployed as a preview. Do not merge phase 1 until production follows
  `landing`, or the live domain will serve this app in place of the landing page.
- 1.4, 1.5 on the real database: no Supabase project for this site yet (costs money).
- 1.6: "approved email gets in" cannot be tested without that project.
- 1.9: no staging Vercel project yet (costs money).

## Test results, phase 1 (2026-12-22, local)

| Task | Test | Result |
| --- | --- | --- |
| 1.2 | build, lint, typecheck | Pass |
| 1.3 | Brand check, plus a one-file rename: rebuilt site showed only the new name | Pass |
| 1.4 | Migrations apply twice to an empty Postgres 16 | Pass |
| 1.5 | Public roles see published rows only and cannot write. 82 database checks | Pass |
| 1.6 | Signed-out and unapproved visitors are refused (browser tests, unit tests) | Pass |
| 1.6 | Approved email gets in | Not run, needs the Supabase project |
| 1.7 | Jobs do nothing when the off switch is on or settings are unreadable | Pass |
| 1.8 | Unit 15 of 15, browser 12 of 12 at 375 and 1280 wide | Pass |
| 1.9 | CI on pull requests | Workflow added, first run on this pull request |
| 1.10 | Dash check | Pass |
