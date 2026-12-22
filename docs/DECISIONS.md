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
