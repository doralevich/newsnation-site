# Open items from the kickoff review

Written 2026-12-22 after reading the build brief, CLAUDE.md and the newsnation-site repository.
David decided on 2026-12-22 to keep the repository public.

## 1. Unclear, contradictory or out of date

| # | Item | Where | Proposed answer |
| --- | --- | --- | --- |
| 1 | The newsnation-site repository is public. The brief, the prompts, the check rules, the planted-error test set and the scoring formula are readable by anyone. | GitHub | DECIDED: David keeps it public. Secrets stay in environment variables as CLAUDE.md already requires. Revisit before phase 4 if the test set or prompts should live somewhere private. |
| 2 | Every push to `main` goes live on newsnation.ai today. The brief says to merge a pull request per phase and also to keep the landing page live until launch. Both cannot hold on one production branch. | README, phase 1 prompt | Move the landing page to a `landing` branch and point the existing Vercel project's production branch at it. `main` becomes the app and deploys to the staging project only. At launch, switch the production branch back to `main`. BLOCKS PHASE 1 (production change, needs David). |
| 3 | The landing page exists twice: in newsnation-site, and generated from `landing-pages/` in the daves-design-studio repository. Edits to one do not reach the other. | Both repositories | newsnation-site is the only source from now on. Remove newsnation.ai from the generator in the other repository after launch. |
| 4 | Cron times are given in New York time. Vercel timers run in UTC and do not follow daylight saving. | System 1 table | Timers fire in UTC on a short interval. Each job checks New York local time in code before doing work. |
| 5 | "Hourly write and check" could run facts, a draft and an Opus check for several stories inside one function call and hit the function time limit. | System 1 | The hourly timer only queues work. A worker timer drains the jobs table one story step at a time. |
| 6 | "Any story about ... their competitors" always waits for a person, but competitors are not named. The rule cannot be coded without a list. | What stops a bad story | Keep a `heldEntities` list in config/site.ts. David supplies the first list. |
| 7 | The sponsors sell Claude, OpenAI and OpenClaw consulting, and the stories are written by Claude. Coverage of Anthropic, OpenAI and rivals has a built-in interest the brief does not disclose. | Honesty about AI, Sponsors | State on How We Use AI which models write and check stories, and that the publisher sells consulting on these products. No change to coverage rules. |
| 8 | The RSS feed, news sitemap and article markup appear only in the launch checklist. They are not in the page types or any phase. | Page types, phases | Build them in phase 2 with the pages. |
| 9 | Story URLs are not defined. | Page types | `/{category}/{slug}` with a permanent id at the end of the slug, so a headline edit never breaks a link. Editions at `/edition/YYYY-MM-DD`. |
| 10 | Tool directory, price tracker and glossary have no stated source of first content, and prices are the most error-prone facts on the site. | Resources | Seed with hand-checked rows, each with a "last checked" date and its official source link. The weekly resource check proposes changes into the review queue and never writes prices on its own. |
| 11 | "Reviewed by" needs a real name, and the review queue has no owner when David is away. | Honesty about AI | David is the only reviewer at launch. Held stories expire unpublished after 48 hours. |
| 12 | The current landing page says the briefing is written by "the team at Designs By Dave O". That conflicts with the AI honesty rules. | index.html FAQ | Replaced when the new site launches. Soften now if David wants. |
| 13 | Tailwind is now version 4, which sets up differently from the version 3 DBDO runs elsewhere. Next.js stable is 16. | Stack | Use Next.js 16 and Tailwind 4. Confirm against current docs at the start of phase 1. |
| 14 | The cost table could not be checked from this environment, and 25 drafts a day is a guess. | Estimated API cost | Treat as a placeholder. Phase 4 reports measured tokens and dollars per story, and the caps are set from that. |
| 15 | The 19 launch feeds could not be tested from this environment. Its network allows only package registries and a few named hosts. | Launch feeds | Phase 3 tests feeds from the staging project on Vercel, or David adds the source domains to the Claude Code environment. |
| 16 | No analytics tool is named. Reader return rate is a 90-day target, so it must be measurable from day one. | What to measure | Vercel Web Analytics plus Search Console. |
| 17 | Privacy policy, terms and the publisher removal process are "reviewed" in the checklist, but nobody is named to write or review them. | Launch checklist | Claude Code drafts them in phase 2, marked DRAFT. The same attorney reviews them with the name question. |
| 18 | The backup name is required but not chosen. The config file makes a code rename cheap, but the domain, Mailchimp list and Search Console property do not rename. | Clear the name | Choose the backup name and register its domain before phase 5. |

## 2. What David supplies

Before phase 1 can finish:

- [ ] Approval of item 2 (branch and Vercel change for the landing page)
- [ ] A new Supabase project for this site only. This costs money, so it needs a yes.
- [ ] A second Vercel project for staging, password protected. Same.
- [ ] The email addresses allowed into /admin

Before phase 3:

- [ ] A contact address for the crawler user agent, for example bot@newsnation.ai
- [ ] Network access for feed testing (item 15)

Before phase 4:

- [ ] A Claude API key in its own Console workspace, with a monthly limit set in the Console
- [ ] The held-entities list (item 6)

Before phase 5:

- [ ] Telegram bot token and chat id
- [ ] Mailchimp audience for this site, Mandrill key, and a postal address for the email footer
- [ ] Logo files for Apollo Claw and Designs By Dave O, plus the two booking links
- [ ] Backup name and domain (item 18)
- [ ] Daily time for the review queue

Before phase 6:

- [ ] Attorney's written answer on the name
- [ ] Attorney review of privacy, terms and removal process
- [ ] Search Console access for the domain

## 3. Decisions only David makes

1. Item 2: how the landing page stays live during the build.
2. Item 12: whether to soften the "who writes it" answer on the landing page now.
