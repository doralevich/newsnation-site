# Decisions

- 2026-12-22: The repository stays public (David).
- 2026-12-22: The new site is built on a long-lived `app` branch (David approved).
  `main` stays as the landing page and keeps serving production, so no Vercel
  setting has to change. Each phase's pull request merges into `app`. At launch,
  `app` merges into `main`. This replaces an earlier plan to serve the landing page
  from a `landing` branch, which is now unused.
- 2026-12-22: `vercel.json` on `app` sets the framework and output folder, because
  the Vercel project itself is set up for the static landing page.
- 2026-12-22: Next.js 16 with Cache Components, Tailwind 4, React 19. Session reads
  sit behind a Suspense boundary, as the framework's own guide directs.
- 2026-12-22: Admin sign-in is a Supabase email link. The approved addresses come
  from the ADMIN_EMAILS environment variable, so none is committed. The login form
  gives the same answer for approved and unapproved addresses.
- 2026-12-22: The off switch and PUBLISH_MODE live in the settings table. If the
  table cannot be read, jobs do nothing and the mode is treated as review.
- 2026-12-22: Migrations are plain SQL, safe to run twice, tested against a plain
  Postgres 16 with the public roles created by the test.
- 2026-12-22: The public roles can read published stories, their facts, corrections
  and topic links, published editions, topics, tools, prices and glossary. Every
  other table is closed to them. Sources are read on the server only, because the
  table holds internal notes.
- 2026-12-22: AGENTS.md is written by Next.js and rewritten on each dev run. It is
  exempt from the em dash check.
- 2026-12-22: robots.txt disallows everything until launch.
- 2026-12-22: The package is named news-site so the brand check has no exceptions
  in code.
- 2026-12-22: A daily API cost cap of 10 dollars is set in the config as a starting
  value (the monthly cap divided by 30). Phase 4 sets it from measured cost.
- 2026-12-22: Staging runs on its own Supabase project and its own Vercel project,
  both named `newsnation-staging` (David approved the cost). The staging Vercel
  project skips builds of `main` and `landing`, which hold the static landing page.
  The production database will be a separate Supabase project, created before launch.
- 2026-12-22: Sample stories use made-up companies and example.com sources. Each is
  marked SAMPLE on the page, is noindex, and is left out of the feed and sitemaps.
  A database rule refuses a sample that is indexable, and the build runs a check.
- 2026-12-22: Pages read the database when it is configured and fall back to the
  built-in sample set when it is not. Pull request previews therefore show samples.
- 2026-12-22: Sample content goes into a database through two buttons on the admin
  page (load, remove) or `npm run seed`. Both are safe to run twice.
- 2026-12-22: Story addresses are /category/slug. Editions are /edition/YYYY-MM-DD.
- 2026-12-22: Covers are drawn in code as inline SVG: a pattern picked from the
  story slug, in the category color. The headline stays real text beside the cover
  and is drawn onto the social card, where its lines are measured to fit.
- 2026-12-22: Category filters on the home and category pages work without
  JavaScript (CSS only).
- 2026-12-22: Sponsor names are set as text until logo files arrive. Sponsor ad copy
  in the config is a first draft for David to approve.
- 2026-12-22: Newsletter signups are stored in a `subscribers` table that the public
  roles cannot read or write. Phase 5 syncs them to the email service.
- 2026-12-22: The contact page points to the publisher's website until there is a
  contact email address for this site.
- 2026-12-22: An unknown story, topic or edition address shows the not-found page
  marked noindex. The first visit can carry a 200 status, because the framework
  starts sending the page before the lookup finishes. Revisit in phase 6.
- 2026-12-22: The How We Use AI page names the three models and says plainly that
  the site is written by a product of a company it covers, and that the publisher
  and a sponsor sell consulting on such tools.
- 2026-12-22: David rejected the first covers as sketches. Covers are now full-color
  art drawn in code: a saturated field in the category color, layered shapes placed
  from the story slug, and one pictogram per category. The lead story sets its
  headline over the art. Card bodies stay neutral, so color still does not fill a
  whole card.
- 2026-12-22: David rejected code-drawn cover art twice. All cover art is removed
  from pages. The design is type-led: large serif headlines (Newsreader, in place
  of the brief's Bricolage Grotesque), rules and a tight grid. Real photographs are
  to be added once David approves an image source.
- 2026-12-22: At David's request the sponsor line moved from above the header to
  the footer, and the ownership statement was shortened. It still states the
  common ownership on every page. The brief's footer wording and its "sponsor
  strip first" order are superseded by this.
- 2026-12-22: David approved Pexels as the source of story photographs. Stories
  now carry an optional image (address, description, credit), added by migration
  0003. The 20 sample photographs are stored in `public/photos` and were picked by
  hand. Finding a photograph for each new story automatically needs a Pexels key,
  which is not saved yet, so that part waits for the pipeline phases.

## December 22, 2026: the app takes the landing page's look, and shows other outlets' headlines

- David approved the landing page design, so the app moves from the serif look to Jost, Open Sans and the black and orange-red colors.
- Until our own stories exist, the home page lists recent headlines from the launch feeds. Only the headline, link, source and date are shown, and each links to the original article.
- Weather comes from the US National Weather Service, which is free and needs no key. It uses the hosting platform's rough location, so visitors are never asked for theirs. Visitors outside the US see no weather.
- David considered a news ticker and decided against it, so the brief's rule against tickers stands.

## December 23, 2026: the collect job and saved headlines

- Tier 1 and tier 2 launch feeds start as active sources, because they were tested through the live headline reader. Tier 3 feeds are saved as candidates and are not read until someone activates them. The job never changes a source that is already saved, so a paused source stays paused.
- Collected items are not public rows, so the public database roles still cannot read them. The server reads them with the secret key and shows only the headline, link, date and source name.
- The timer address works without a secret, so staging needs no new key. Its protection is that it does nothing within ten minutes of the last run and returns only counts. When CRON_SECRET is set, only the timer can call it. Set it before the app goes live.
- Collecting uses no AI model. Each run is recorded with a cost of zero.
- Section matching was tightened after the first real run: loose words such as "servers", "job" and "lawsuit" were dropped, the Perplexity section matches the capitalized name only, and "What's hot" shows press stories only when the headline mentions AI. Proper sorting by topic arrives with the scoring step.
- The new look now runs through story, category and trust pages: square corners, plain text labels in place of the typewriter style, photo ads in place of tinted boxes, and trust pages share one row of links. Category label colors stay as set in the config.
- Story page layout: David chose on December 23, 2026 to keep the article lined up with the page header with a photo ad beside it on wide screens, and a photo banner below the story on phones. This replaces the single centered column with a sponsor card below that the brief describes.
- Grouping starts as a free word-match pass, with no AI model. Two headlines join one group when they come from different sources, were published within three days of each other, share at least two meaningful words, and score 0.17 or higher on a rare-word match. Two headlines from the same source join only when they are nearly identical. The numbers were tuned on real headlines from staging: looser settings started pairing unrelated posts. The brief gives grouping to the small AI model; that model can refine these groups in the scoring step, which keeps its bill lower. Category and score stay empty until then.
- Grouping is saved through one database function, so a group never exists half made, and an item that already has a group is never moved. That makes the job safe to run twice.
- Source health uses fixed rules: failing after three failed reads in a row, stale after six hours with no good read, quiet when a source reads fine but sent nothing in seven days.

## December 23, 2026: scoring and writing

- David approved AI spending for articles on December 23, 2026, within the caps already in the settings file: 10 dollars a day and 300 dollars a month, with an alert level of 150. The caps are checked in code before every model call. A hard limit in the provider account is the second brake, and David sets that himself.
- The AI key lives only in the hosting environment. Without it the score and write jobs answer "not-configured" and spend nothing.
- Model prices sit in the settings file next to the model names. Every call is recorded with its tokens and cost, including calls whose answer could not be used.
- Only groups with an item from the past 48 hours are scored or written. Older groups are closed without a model call, so the backlog costs nothing.
- A story is written at most two per hourly run and 15 per day. Scoring judges up to 60 groups per run.
- Source pages are read with the same polite reader as the feeds: robots rules respected, a pause between requests. Page text is used once to pull facts and is never saved. When a page cannot be read, the feed summary is used.
- A fact is kept only when its supporting words appear word for word in the named source. Code checks this, not a model. A story with fewer than four such facts is not written.
- The writer sees only the checked facts, never the raw page. The checker is a different model from the writer, as the brief asks.
- If a model declines or gives an unusable answer, the story is skipped. There is no automatic switch to another model, so a different model never writes or checks a story without anyone knowing.
- The checking model needs the provider account to keep data for 30 days, which is the default. An account set to keep no data would need a different checking model.
- In review mode every story waits for a person, with the reason shown. Stories on sensitive topics or that name a held company wait for a person in auto mode too. A story from a single press outlet is still written but fails the source check, so it can never publish by itself.
- Photos come from the photo library by search when its key is set, and only from the library's own image address with a description. Otherwise a story gets one of our own licensed photos.
- When the checker flags sentences, the writer gets one chance to correct them and the corrected story goes through every check again. David asked for this on December 23, 2026 after the first two stories were each held for one loose sentence. The correction is kept only if it breaks no rule the first draft met. A story still flagged after that waits for a person.
- Approving a story in the review queue publishes it. The reviewer's name is optional and fills the "Reviewed by" line.

## Front page shows other outlets' headlines with our own photos

The front page is built from feed headlines until our own stories are approved. We show only the headline, the outlet name and the time, and link to the original. Photos come from our licensed stock library and are picked by topic words in the headline. No headline appears twice on the page, and no photo repeats until all have been used.

## One story per category before the usual bar

Only four of eight categories had a group scoring 65 or more, so four categories had no story of ours. The write job now takes the best group of each category that has no story yet today, as long as it scores 45 or more (`categoryFloorScore` in `config/site.ts`). Every check still runs and review mode still holds each story for approval.

## One accent color

David asked for white with black and red only. The light theme's second background is now white, and every category uses the brand red instead of its own color. The dark theme keeps its own values.

## A sponsor section on the front page

The first sponsor gets a full section on the front page. Its text lives in `config/site.ts` under `feature`. It carries the "Advertisement" label and its link is marked as sponsored, the same as every other ad.

## Staging publishes automatically

- 2026-12-24: David asked for auto publish on the staging site. The `publish_mode` setting there is now `auto`: a story that passes every check publishes when it is written, and a story that fails any check stays held. Production is unchanged and still waits on the legal answer.

## A lower bar for writing

- 2026-12-24: With auto publish on, the writer found nothing to write: the best group left scored 60 and the bar was 65. The bar is now 45, and 40 for a category with no story yet today. Every story still has to pass every check before it publishes, and the spending caps are unchanged.

## Finding the official source

- 2026-12-25: Most held stories failed the source rule because their group had a single press report. The rule itself is unchanged: one official source, or two independent press outlets. When a group has neither, the writer now follows the press report's link to the company's own announcement and reads that as the official source. A link counts when its address carries a capitalized name from the headline, or when it is a newsroom listed in `config/site.ts` under `officialHosts`. Social and shared sites never count.
- The copying note sent back to the writer now names the words that matched, so the second draft can reword them.

## The front page is a blog feed (2026-12-25)

David asked for a traditional modern blog, in the style of a card grid plugin, with every article clicking off to its source. The front page is now one featured post, a grid of cards (photo, outlet, headline, short excerpt, link), a plain list of older articles, and a sidebar with the advertisements, the professions and the topics. It is ordered by time, newest first, not by score. Research papers and early signals stay off it.

The excerpt is the first 150 characters of the summary the outlet puts in its own feed. We do not show more than that, and never the article.

The site is white for every visitor. The dark theme and its switch are gone. Headlines are smaller and lighter.

## Pictures for sections, logos for companies (2026-12-25)

David asked for a picture on every section and logos on the companies page. Each profession has its own licensed stock photograph, shown on its card, on the front page list and at the top of its page. Each company card shows that company's own mark. The marks belong to those companies and only name them. They do not mean the company endorses the site.

David also asked for the first sponsor to be on the companies page. It is listed there with a "Sponsor" label and links to the sponsor's own site, so nobody takes it for coverage.

The list of older articles on the front page is two columns and twelve items.

## A story of our own for every article (2026-12-25)

David asked whether the site could carry the outlets' full articles with credit. It cannot: credit is not permission, and the rule against republishing stays. He chose the legal route instead: our own write-up of every press article, on its own post page, with the outlet named and linked.

So the writer now runs three times an hour, writes up to three stories a run and sixty a day, and takes any group scoring 20 or more. At about eight cents a story that is under five dollars a day, inside the ten dollar cap. A feed card opens our own post when we have one, and the outlet's article when we do not.

The source rule is unchanged. A story with one press source and no official source is still held.

David asked for the stories to sound like him: a person talking, not a press release. The voice lines live in config/site.ts and go to the writer. The stories are still written by AI, and the site still says so.

## One named press source is enough (2026-12-25)

After the writer was raised, ten stories were written and all ten were held, eight of them because a single outlet had reported the news. David changed the hard rule: a story may publish from one press outlet on our source list when its first paragraph names that outlet. The page "How We Use AI" and the brief say the same.

The risk he accepted: if the outlet is wrong, we repeat it with nobody reading first. Sensitive topics, held names, the fact check and the copying check are unchanged.

The fact checker now sees which outlet each fact came from, because it was flagging "The Verge reports" as a claim with no fact behind it.

## Every job runs once an hour (2026-12-25)

David said the jobs did not need to run as often. Collect, group, score and write now each run once an hour, in that order within the hour. He also said sixty stories a day was too many. The writer now takes up to two stories a run and twenty a day, and only groups scoring 30 or more (25 for a section with nothing yet today). That is about two dollars a day at most. A new article can take up to two hours to appear as our own story.

## Worth Ignoring removed (2026-12-25)

David asked to remove the Worth Ignoring section. The section, its home page band and its menu links are gone. Groups already scored into it are skipped by the writer. The brief still mentions the band in its home page list; that line no longer applies.

## Daily edition and resources pages removed (2026-12-25)

David asked to remove the daily edition page, the glossary, the price tracker and the tool directory. With all three resources gone the Resources section went too. Every link to them is gone. The data stays in the database, unused, so nothing was deleted.

## Every job runs every four hours (2026-12-25)

David said once an hour was still too often and asked for every four to six hours. Collect, group, score and write now each run six times a day, at 00, 04, 08, 12, 16 and 20 UTC, in that order within the hour. The writer takes up to two stories a run, so at most twelve a day. The front page feed and new stories can be up to four hours behind the news.

## Up to three rewrite passes (2026-12-25)

One story in eight written on 2026-12-25 published. The rest were held by the copying check or the fact checker after the single correction each allowed. David approved more rewrite passes. The writer now gets up to three passes per story (`maxRewritePasses` in `config/site.ts`). Each pass gets the last draft and the exact problems, and the corrected draft goes through every check again. The copying note lists every matching run, not only the longest. The fact check waits until the code checks pass, so it is not paid for on a draft that will be rewritten anyway. A story that still fails after three passes is held, as before. No rule on what may publish changed.

## Freshness window widened to five days (2026-12-25)

On a quiet holiday the sources published one article all day, and every group waiting for the writer was older than the 48 hour window, so the writer had nothing to write. David asked to widen the window so the queued stories get written. `freshHours` in `config/site.ts` is now 120. The writer still takes the highest scores first, so new news with a good score goes ahead of older groups. The cost is that on a slow day a story can cover news that is up to five days old.

## Newest news first (2026-12-26)

With the five day window the writer picked by score alone, so strong stories from 2026-12-21 went out ahead of newer ones and the site read stale. David asked for the newest news first. Groups with news from the last 48 hours (`recentHours` in `config/site.ts`) are now written before every older group, whatever the scores. Older groups fill in only when nothing recent is left.


## 2026-12-26: stories publish on their own

David: "publish everything. It should be autonomous." `site.autoPublish` overrides the publish_mode setting. Sensitive topics and held names no longer wait for a person. Stories that fail a fact, copying or style check stay held. publishing_enabled is still the off switch.

## 2026-12-26: open to search engines

David: "turn Google back on ... index everything." robots.txt allows the site and lists the sitemap. Admin, API, search results, thin topic pages and sample pages stay out of the index.

## 2026-12-27: 24 more feeds, and two source changes

David approved all three. The site had 14 working feeds, which ran dry over the holiday week.

- The Decoder is paused in the database. Its robots.txt refuses our reader, so every run logged a failure. We do not work around a refusal.
- Berkeley AI Research is switched on. arXiv cs.AI stays off (hundreds of papers a day) and so does MarkTechPost (commentary, which cannot carry a story under the source rule).
- 24 feeds added in `config/sources.ts`: seven company feeds, eight press feeds, two for search and marketing, and seven trade outlets for the profession pages. Trade outlets are saved as press. Inman was left out because it sits behind a paywall.
- The new addresses could not be tested from the build workspace, which cannot reach those sites. The live collector is the test. Any feed that fails or refuses our reader on its first run gets paused.
- The collect job may now run for up to 300 seconds, because it reads feeds one at a time and the list more than doubled.

## 2026-12-27: label words removed, shorter menu, a page for Apollo Claw

David: "remove sponsor and remove advertisement throughout the entire site." And: "Tighten up the navigation ... I also want a section and a business page for Apollo Claw."

- The words are gone from every page. The placements for Apollo Claw and Designs By Dave O stay. Their outside links keep `rel="sponsored"` and tracking tags, which readers do not see.
- This changes the brief's rule that every placement is labeled. The brief cites FTC guidance on labeling, so this is on the attorney list. What still tells a reader the truth: the ownership line in the footer of every page, the Ownership page (was Sponsors, old address forwards), and an ownership line on the Apollo Claw page.
- The footer line that began "Sponsored by" is removed. The footer ownership statement no longer uses the word.
- Menu on wide screens: News (the seven story categories), AI companies, New and hot, AI for your profession, Apollo Claw. Five items, down from ten. On a phone the categories stay in the row, which scrolls sideways, because dropdowns do not open there.
- Apollo Claw has its own page at /apollo-claw, in the menu and in the AI companies dropdown. Its card on the AI companies page opens that page. Every word on it comes from `config/site.ts`.

## 2026-12-27: an Israel Innovation section, and six feeds paused

- David asked for a section on innovation in Israel. It is called Israel Innovation, lives at /trending/israel-innovation, and has its own item in the menu next to New and hot.
- It shows everything from five Israeli technology feeds (CTech, NoCamels, Geektime, The Times of Israel Tech, ISRAEL21c), plus any headline from our other feeds that names Israel or Tel Aviv.
- The section is about technology and business. Headlines with words about the conflict or politics are kept out of it by a word list in `config/sections.ts`.
- The five feed addresses could not be tested before they were added. The first collect run after the merge is the test.
- The banner uses one of our existing licensed photos. A photo of Israel itself needs a Pexels key or a picture from David.
- With David's go-ahead, six feeds that delivered nothing on their first run were paused in the live database: The Register AI (robots.txt), Engadget AI, Healthcare IT News and Search Engine Land (403), Microsoft AI Blog (410) and Accounting Today (not a feed). VentureBeat AI (429) stays on.

## 2026-12-27: footer ownership line removed, one contact address

- David asked for the footer line "Published by ... which shares an owner with ..." to be removed. It is gone from the footer of every page. The About page and the Ownership page still state who publishes the site and what else the owner runs.
- With the ad labels already gone, no page footer now states the ownership. This is on the attorney list with the labeling change.
- The Contact page gives one address, set as `contactEmail` in `config/site.ts`, and no longer points to the publisher's website.
- The Contact page also lists Press, Partners and Advertising. Each opens an email to the same address with that subject.
- Apollo Claw is no longer first in the menu. It sits after AI for your profession on wide screens, and stays first in the AI companies dropdown.
- Menu items are black and turn red on hover, at David's request. Israel Innovation appears once in the menu, as its own item, and not in the New and hot dropdown.
- The VPS section is removed at David's request. Its old address forwards to New and hot.
- The Contact page also lists Corrections, Removal requests, Privacy and News tips. The separate "What helps us act quickly" list is folded into those lines.
- The header is one row on a wide screen: logo on the left, menu on the right. The tagline and the weather moved into the black top bar. This brings the first story up by about 300 pixels.
- New And Hot is one plain menu link with no dropdown. Wearables has its own menu item. The company page is no longer in the top menu and stays in the AI Companies dropdown. The logo is larger.
- What's New and What's Hot are folded into the New And Hot page, which now lists both as one feed. Their old addresses forward there.

## 2026-12-28: Israeli feeds replaced

- None of the first five Israeli feeds worked. CTech has no feed and its robots file bars AI readers. Geektime is under construction. ISRAEL21c moved to another publisher. NoCamels would not connect. The Times of Israel answered 403.
- They are replaced by three feeds tested from the build workspace: The Jerusalem Post Tech, The Jerusalem Post Business, and Globes.
- The Israel Innovation section takes everything from The Jerusalem Post Tech. The other two are general business feeds, so only their headlines that name Israel or Tel Aviv appear there.
- Later the same day David asked that the Israel Innovation section show only headlines that name Israel or Tel Aviv, because The Jerusalem Post Tech also carries global technology news. No feed is shown whole there now.

## 2026-12-28: Front page cleanup

David asked for these on the front page:

- Outlets that cover more than AI (the profession feeds, the Israeli business feeds, 404 Media, the search trade press) show only headlines that clearly name AI. The list is the `general` flag in `config/sources.ts`.
- The side column shows AI For Your Profession first, then the Apollo Claw logo with a Schedule a Consultation button. The Apollo Claw ad picture and the Designs By Dave O ad are gone from the side column.
- The More Articles list at the bottom of the feed is gone.
- Headings read Latest Articles and AI For Your Profession.
