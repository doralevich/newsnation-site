# News site

An automated AI and technology news site. The spec is `docs/BRIEF.md`, the plan is
`docs/PLAN.md`, and the rules for working here are in `CLAUDE.md`.

The new site is built on the `app` branch. `main` holds the landing page that the
production domain serves until launch, and every push to `main` goes live. At
launch, `app` merges into `main` in one step.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Local site on port 3000 |
| `npm run build` | Production build |
| `npm run lint` / `npm run typecheck` | Static checks |
| `npm test` | Unit tests |
| `npm run test:e2e` | Browser tests against the production build |
| `npm run test:db` | Applies migrations twice to `DATABASE_URL` and checks access rules. Throwaway database only |
| `npm run check:brand` | Fails if brand text appears outside `config/site.ts` |
| `npm run check:dashes` | Fails on an em dash |
| `npm run job:collect`, `job:score`, `job:write`, `job:edition` | Job entry points. Each checks the off switch first. Bodies arrive in phases 3 to 5 |
| `npm run evals`, `seed`, `sources:check` | Not built yet. They exit with an error that names the phase |

## Setup

Copy `.env.example` to `.env.local` and fill it in. The site builds and the tests
run without any of it. Sign-in and the database need the Supabase values.

Database changes are SQL files in `supabase/migrations`. Each one must be safe to
run twice.
