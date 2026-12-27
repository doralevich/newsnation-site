# Progress

## Done
- 2026-12-22: Kickoff. Brief, CLAUDE.md, plan and open items merged.
- 2026-12-22: `app` branch created for the build. `main` keeps serving the landing page.
- 2026-12-22: Phase 1 code, tasks 1.2 to 1.10 (see test results).
- 2026-12-22: Phase 1 finished. Staging is live on its own Vercel and Supabase projects, and David confirmed the approved-address sign-in works there.
- 2026-12-22: Phase 2 code, tasks 2.1 to 2.14 (see test results). Waiting for David to approve the look.

## Next
- David reviews the design on the pull request preview.
- Load the sample set into the staging database from the admin page, after this phase merges.
- Phase 3, after David says go.

## Blocked
- Nothing. Open questions are in OPEN-ITEMS.md.

## Test results, phase 1 (2026-12-22, local)

| Task | Test | Result |
| --- | --- | --- |
| 1.1 | Production domain still serves the landing page | Pass, `main` is untouched |
| 1.2 | build, lint, typecheck | Pass |
| 1.3 | Brand check, plus a one-file rename: rebuilt site showed only the new name | Pass |
| 1.4 | Migrations apply twice to an empty Postgres 16 | Pass |
| 1.5 | Public roles see published rows only and cannot write. 82 database checks | Pass |
| 1.6 | Signed-out and unapproved visitors are refused (browser tests, unit tests) | Pass |
| 1.6 | Approved email gets in | Pass, David signed in on staging |
| 1.7 | Jobs do nothing when the off switch is on or settings are unreadable | Pass |
| 1.8 | Unit 15 of 15, browser 12 of 12 at 375 and 1280 wide | Pass |
| 1.9 | CI on pull requests, preview deploys | Pass, CI green and preview loads |
| 1.9 | Staging project | Created (`newsnation-staging` on Vercel, behind Vercel login). First deploy comes when this phase merges into `app` |
| 1.4 | Migration on the staging Supabase project | Pass: 17 tables, row level security on all 17, 9 read policies, no public write grants, settings seeded in review mode |
| 1.10 | Dash check | Pass |

## Test results, phase 2 (2026-12-22, local)

| Task | Test | Result |
| --- | --- | --- |
| 2.1 | Contrast: 14 text and background pairs plus every category label, light and dark, at AA | Pass |
| 2.2 | Cover and social card headline layout over 23 headlines, no overflow | Pass |
| 2.3 | Header, sponsor line and footer on all 27 routes, at 375 and 1280 wide | Pass |
| 2.4 | Home page in brief order. Screenshots at 375, 768, 1280 and 1536, light and dark, no sideways scroll | Pass |
| 2.5 | Story page complete with JavaScript off | Pass |
| 2.6 | Category, topic and edition pages load. Thin topics are noindex | Pass |
| 2.7 | Tools and prices show "Last checked" on every row | Pass |
| 2.8 | Search: results, empty state, form. Postgres full text search in the database test | Pass |
| 2.9 | Eight trust pages return 200 with no filler text. Privacy and Terms marked DRAFT | Pass |
| 2.10 | Sponsor cards say Advertisement above the headline, links are rel sponsored with tracking tags | Pass |
| 2.11 | RSS, sitemap, news sitemap, article markup, social cards (unit and browser tests) | Pass |
| 2.11 | Outside validators (W3C feed, Google rich results) | Not run, they need a public address |
| 2.12 | Signup shows a confirmation, with and without JavaScript | Pass |
| 2.13 | 20 sample stories, none indexable. The build stops if one could be | Pass |
| 2.14 | Lighthouse on home and a story page: performance 99 to 100, accessibility 100, best practices 100, LCP 1.1 s and 0.9 s, layout shift 0 | Pass |
| 2.14 | Lighthouse SEO score | 63 to 66 by design: the site is closed to search engines until launch |
| All | Unit 63 of 63, browser 90 of 90, database 93 of 93, lint, typecheck, brand and dash checks, build | Pass |
| 2.13 | Migration 0002 on the staging Supabase project | Pass: sample flags on 5 tables, the sample rule on stories, `subscribers` with row level security and no public policy |

Design revision, 2026-12-22: cover art removed, serif headlines, real photographs
on every sample story, sponsor line in the footer. Migration 0003 applied to
staging. Local checks on this revision: unit 64 of 64, browser 92 of 92, database
test passed, brand, dash and sample checks passed.

## Preparing the app to take over the live site

David asked for this on December 22, 2026. The landing page stays live until he approves the switch.

Done on branch `claude/app-takeover`:
- The look of the live landing page: Jost headlines, Open Sans body text, black and orange-red colors, centered logo.
- Date, local time and US weather beside the logo.
- Latest AI headlines on the home page, read from the tier 1 and tier 2 launch feeds. Each links to the original article.
- A launch note in place of empty story sections when no stories are published.
- Photo advertisements for both sponsors on the home page.
- The feed reader, robots check and collect job from the start of phase 3.
- Section pages: AI companies (Anthropic, OpenAI, Gemini, Perplexity), new and hot (What's new, What's hot, Wearables, VPS) and AI for your profession (law firms, accounting firms, insurance agents, real estate agents, medical practices, students, recruiters). Each lists matching headlines from the feeds. They are left out of the sitemap until they carry our own stories.
- The collect job is connected to the database. It adds the launch feeds to the sources table, saves new items, records each run with a cost of zero, checks the off switch first and refuses to run twice within ten minutes. A timer calls it every 15 minutes on production deployments. The headline lists read saved items from the past 90 days, and fall back to the live feeds when nothing is saved.
- First real run on staging, December 23, 2026: 428 items saved from 14 feeds in about 18 seconds, and a repeat run a minute later was refused as too soon. One feed, The Decoder, does not allow our crawler in its robots file, so it is skipped.
- The new look on story, category and trust pages: square corners, plain labels, photo ads beside the lead story and beside each story, and one row of links across the trust pages.
- Speed and accessibility checks on the new look, December 23, 2026, run on a local build with sample stories at phone settings. Lighthouse on six page types: accessibility 100 and best practices 100 on all, performance 97 to 100 on five, and 94 to 99 across three runs on the home page. Largest content loads in 0.8 to 1.3 seconds after the category lead photo was set to load early (it was 2.3 seconds). The search score reads low only because robots.txt blocks all crawlers until launch. An axe scan of 13 pages in light and dark at 375 and 1280 wide found no WCAG 2.2 AA violations.
- Story grouping, with no AI model and no cost: a job every 30 minutes puts items about the same event into one group by matching the rare words in their headlines. Run it by hand with `npm run job:group`.
- Source health page at /admin/sources and story groups page at /admin/groups, both behind the admin sign-in.

- Sponsor logos in the photo ads.
- Scoring and writing, approved by David on December 23, 2026 within the caps in the settings file. The score job (every 30 minutes) has the small model pick a category and score each fresh group. The write job (hourly, 6 am to 10 pm New York) takes the best groups scoring 65 or more, reads their sources, pulls facts, drafts from the facts alone, runs the code checks and has a different model check every claim. Run them by hand with `npm run job:score` and `npm run job:write`.
- First real run on staging, December 23, 2026: 60 groups scored and 2 stories written for 16 cents in total, about 8 cents a story. Both were held, each for one sentence the checker flagged.
- A fix-up pass: the writer corrects what the checker flags, once, and the story is checked again.
- Every model call is recorded with its cost. Jobs stop at the daily and monthly caps.
- Review queue at /admin/review: each waiting story with its photo, checks, facts and sources, and Approve or Reject. Spending page at /admin/costs.
- First grouping run on staging: of 10 groups with two or more items, 6 were right. The fact step is told to drop any source about a different event, which covers this for now.

Still to do before the switch:
- A photo library key (PEXELS_API_KEY) on staging is optional. Without it stories use our own licensed photos.
- The 40-story test set with planted errors (phase 4 exit test). The unit tests plant made-up facts, wrong numbers and copied text, but the full set is not built.
- Automatic pause after three failed stories in a row.
- Tighter grouping. The brief asks for 45 of 50 groups to be right.
- Our own stories on the section pages. For now they list other outlets' headlines.
- Set a timer secret (CRON_SECRET) on the production project, so only the timer can start jobs.
- Repeat the speed check on the real address at launch, since a local build does not show network time.
- The hosting switch itself: a production domain change that only David approves.

## Front page from real news

- The home page now opens with the day's top news from the feeds: a lead story with a photo, four more beside it, a row of four photo cards, then a band for each section that has news (Anthropic, OpenAI, Gemini and so on), then more headlines.
- Top news is ranked by the score the score job gives each story group. Until groups are scored, the newest headlines are used.
- Section pages show their first three headlines with photos.
- Every headline names its outlet and opens the original article. Photos are our licensed stock, matched to the headline by topic, never the outlet's picture.

## News and stories in every category

- The front page has a band for each story category that has news, ahead of the company and topic bands.
- Each category page shows "In the news": the category's top headlines with photos, each linking to the original.
- The write job now covers every category. The best group in a category with no story yet today is written first, down to a score of 45. After that the usual bar of 65 applies. Daily and monthly cost caps and the 15 a day limit are unchanged.

## Front page in three columns, one accent color

- The top of the front page is three columns, as on the landing page: the lead story in the middle, top stories and an advertisement on each side. Type sizes follow the landing page.
- White background, black type, one red accent. The grey bands are gone and every category label is the same red.
- "AI for your profession" sits right under the top block, with a photo, a line and the newest headline for each profession.
- The first sponsor has its own section on the front page, labeled as an advertisement.
- 2026-12-25: Front page rebuilt as a blog feed, newest first, with card excerpts. Dark theme removed. Lighter, smaller type.
- 2026-12-25: A photograph for every profession, company logos and the sponsor listing on the companies page, a shorter list of older articles.
- 2026-12-25: Writer raised to cover every press article (three runs an hour, sixty stories a day). Voice guide added. Feed cards open our own post when one exists. Lighter type on the story page.
- 2026-12-25: Source rule changed by David: one named press source is enough. Fact checker told which outlet each fact came from.

- 2026-12-25: Profession pages use their picture as the background of the page title, so the headlines sit higher.
- 2026-12-25: Footer inverted: black background, white and red writing.
- 2026-12-25: Top bar is black with white writing and carries the date and time on the left.
- 2026-12-25: Sidebar ad redrawn: sharp photo on top, the sponsor logo large on black below.
- 2026-12-25: Apollo Claw ads now use the sponsor's own artwork: the tall ad in side columns, the wide banner on the front page.
- 2026-12-25: Schedule slowed at David's request: every job runs once an hour.
- 2026-12-25: Writer thinned at David's request: twenty stories a day at most, two a run, score 30 or more.
- 2026-12-25: Worth Ignoring section removed at David's request.
- 2026-12-25: Apollo Claw logo on the AI Companies page sits on a white background.
- 2026-12-25: Daily edition, glossary, price tracker and tool directory pages removed at David's request, and the Resources section with them.
- 2026-12-25: The menu's three section groups open a dropdown of their sections on wide screens.
- 2026-12-25: Repeats removed at David's request: the home page list of sections (the menu dropdowns cover it), the sidebar Topics box, and the footer's Find column and second sponsorship link.
- 2026-12-25: Schedule slowed again at David's request: every job runs every four hours.
- 2026-12-25: The writer gets up to three rewrite passes per story, each aimed at the exact problems found.
- 2026-12-25: Freshness window widened from 48 hours to five days at David's request, so queued groups get written on quiet days.
- 2026-12-26: The writer takes news from the last 48 hours first and older groups only after.
- 2026-12-27: The Decoder paused, Berkeley AI Research switched on, and 24 feeds added (company, press, search and trade outlets). Untested addresses; the first live run is the test.
- 2026-12-27: "Sponsor" and "Advertisement" removed from the site at David's request. Menu cut to five items with dropdowns. Apollo Claw has its own page and sits in the AI companies dropdown. Sponsors page renamed Ownership.
- 2026-12-27: Menu words capitalized and Apollo Claw moved first, in the menu and in the AI companies dropdown. "Published by" removed from the top bar (the footer still says it). The red on the black bands is a truer red.
- 2026-12-27: "your time" removed from the clock in the top bar at David's request.
- 2026-12-27: Israel Innovation section added with five Israeli technology feeds and its own menu item. Six failing feeds paused in the live database.
- 2026-12-27: Share buttons on every story, under the date and after the sources: X, Facebook, LinkedIn, email and copy link. Plain links, no outside scripts.
- 2026-12-27: Footer ownership line removed. Contact page shows one email address only.
- 2026-12-27: Category pages lead with one story at half width and four recent ones beside it, each with a thumbnail and date. The company placement moved to the bottom of the page.
- 2026-12-27: Category pages, section group pages and sections without their own photo now have a photograph behind the title.
