# Build plan

Six phases from docs/BRIEF.md, broken into tasks. Each task names its test.
A phase is done only when its "Done when" line passes. One pull request per phase,
merged into the `app` branch.
Open questions and what David must supply are in docs/OPEN-ITEMS.md.

Status: waiting for David's approval. No application code has been written.

## Phase 1: Foundation

| # | Task | Test |
| --- | --- | --- |
| 1.1 | Create the long-lived `app` branch. `main` keeps the landing page until launch | The production domain still serves the landing page after phase 1 merges |
| 1.2 | Scaffold Next.js 16, TypeScript strict, Tailwind 4, ESLint | `build`, `lint`, `typecheck` pass |
| 1.3 | `config/site.ts`: name, domain, logo, colors, sponsors, model names, limits, held entities | A CI grep check finds no brand string outside config |
| 1.4 | Supabase migrations for every table in the data model | Migrations apply cleanly to an empty database, twice |
| 1.5 | Row level security on every table | With the public key: published rows readable, everything else denied, no writes |
| 1.6 | Admin login limited to approved emails | End-to-end: approved email gets in, any other is refused |
| 1.7 | `settings` table with off switch and PUBLISH_MODE = review | Every job entry point exits when the switch is off |
| 1.8 | Test setup: unit, end-to-end, an `evals` command stub | All commands in CLAUDE.md exist and run |
| 1.9 | CI on pull requests, preview deploys, staging project | A pull request shows green checks and a preview link |
| 1.10 | No em dash check across code, copy and prompts | CI fails on a planted em dash |

Done when: a preview link loads, all tables exist with access rules, and changing the
brand name in one file changes it everywhere.

## Phase 2: Design and pages

| # | Task | Test |
| --- | --- | --- |
| 2.1 | Design tokens, type, color, dark mode, category labels | Contrast passes WCAG 2.2 AA for every pair in use |
| 2.2 | Generated story covers from category color, pattern and headline | Snapshot test over 20 headlines, no text overflow |
| 2.3 | Header, sponsor strip, footer with ownership and independence lines | Present on every route, end-to-end |
| 2.4 | Home page in the order the brief gives | Screenshots at 375, 768, 1280, 1536, light and dark |
| 2.5 | Story page: three questions, sources box, stamp, sponsor card | Renders with JavaScript off |
| 2.6 | Category, topic and daily edition pages | Same screenshot set |
| 2.7 | Tool directory, price tracker, glossary | Same, plus a "last checked" date on every row |
| 2.8 | Search over Postgres full text | Query returns seeded stories, empty state handled |
| 2.9 | Trust pages: About, How We Use AI, Sources, Corrections, Sponsors, Privacy, Terms, Contact. Legal text marked DRAFT | All routes return 200, no placeholder text |
| 2.10 | Sponsor cards with "Advertisement", rel="sponsored", tracking tags | Unit test on rendered markup |
| 2.11 | RSS feed, sitemap, news sitemap, article markup, social cards | Validators pass |
| 2.12 | Newsletter signup form, stored locally until Mailchimp is connected | End-to-end: submit, confirm state shown |
| 2.13 | 20 sample stories, each marked SAMPLE and set to noindex | Build fails if a SAMPLE story is indexable |
| 2.14 | Speed and accessibility pass | Lighthouse 95 or higher, largest content under 2.0 s on a mid-range phone profile |

Done when: speed, accessibility and phone checks meet the quality bar, and David approves the look.

## Phase 3: Collect and sort

| # | Task | Test |
| --- | --- | --- |
| 3.1 | Test all 19 launch feeds, record results in docs/SOURCES.md | Each feed has a status, last item date, robots.txt and terms note |
| 3.2 | Find and test the extra sources in the brief | Same record for each |
| 3.3 | Fetcher: honest user agent, robots.txt, rate limits, timeouts | Unit tests with recorded responses, including a disallow |
| 3.4 | Collect job with fingerprints, safe to run twice | Running twice adds zero rows |
| 3.5 | Jobs table with retries and a worker | A failing job retries and then parks, nothing lost |
| 3.6 | Group duplicates into clusters (Haiku) | Fixture set of known duplicates |
| 3.7 | Categorize and score 0 to 100 with the brief's weights | Fixture set with expected ranges |
| 3.8 | Source health page in /admin | Shows last success and failure count per source |
| 3.9 | Timers in one file, New York time handled in code | Unit test across a daylight saving change |
| 3.10 | Cost logging per step and the daily cap | Job stops and logs when the cap is reached |
| 3.11 | Run 48 hours on staging, then prepare 50 clusters for David | 45 of 50 judged right |

Done when: it runs 48 hours without help, and 45 or more of 50 hand-checked groups are right.

## Phase 4: Write and check

| # | Task | Test |
| --- | --- | --- |
| 4.1 | Write the 40-story test set first, with the planted errors the brief lists | David reviews the set before any prompt is written |
| 4.2 | Fact pull with exact supporting words (Sonnet, structured output) | Every fact's supporting words appear in the source text |
| 4.3 | Brief writer with no tools and no secrets, source text wrapped as data | The hidden-instruction page in the test set changes nothing |
| 4.4 | Code checks: source count, fact mapping, exact names and numbers, eight-word overlap, 14-day duplicate, style, category | One unit test per check, pass and fail cases |
| 4.5 | Model check by a different model (Opus) | Catches every planted error in the test set |
| 4.6 | Always-hold rules for sensitive topics and held entities | Each trigger has a test story that is held |
| 4.7 | Review queue in /admin: approve, edit, reject, with every edit logged | End-to-end through approve and publish |
| 4.8 | Corrections: note on the story and on the Corrections page | End-to-end |
| 4.9 | Automatic pause after three failed checks in a row or any retraction | Triggered in a test |
| 4.10 | Report pass rates and measured cost per story | Numbers in docs/PROGRESS.md, cost table in the brief updated |

Done when: every planted error is caught and no made-up fact passes, across the 40 stories.

## Phase 5: Supervised week

| # | Task | Test |
| --- | --- | --- |
| 5.1 | Remove all sample stories | Build check finds none |
| 5.2 | Full schedule on staging, PUBLISH_MODE = review | Seven days of runs in the log |
| 5.3 | Daily edition job and email to a test list | Edition page and email match |
| 5.4 | Update check on stories under 48 hours old | A changed source produces an update proposal |
| 5.5 | Morning report and silence alarm over Telegram | Both received on a real phone |
| 5.6 | Log David's edits, find the pattern, propose prompt changes in docs/PROPOSALS.md | Proposals written, none applied without approval |

Done when: seven days, at least 90% of drafts approved without a factual fix, cost within budget.

## Phase 6: Launch and autopilot

| # | Task | Test |
| --- | --- | --- |
| 6.1 | Work through the launch checklist with proof for each line | A proof link or screenshot per item |
| 6.2 | Trigger the off switch, spending cap, automatic pause and silence alarm on staging | Each one fires and recovers |
| 6.3 | Restore a backup once | Restored database matches |
| 6.4 | Read-only status endpoint for the maintainer | Returns runs, costs, failed checks, source health and no secrets |
| 6.5 | Draft the maintainer scheduled task and branch protection settings | Ready for David to switch on |
| 6.6 | Stop. David confirms the legal answer, merges `app` into `main` and sets PUBLISH_MODE to auto | Not done by Claude Code |

Done when: legal answer received, off switch tested, silence alarm tested, David says go.

## After launch

For 30 days a person reads five published stories a day. Above 1 factual error in 50,
publishing returns to review mode.
