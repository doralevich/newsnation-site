-- Phase 1 foundation: every table in the data model, with row level security.
-- Safe to run twice. The public can read published rows only. All writes go
-- through the server with the secret key, which bypasses row level security.

create extension if not exists pgcrypto;

create table if not exists sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  feed_url text unique,
  page_url text,
  tier smallint not null check (tier between 1 and 3),
  kind text not null default 'press' check (kind in ('official', 'press', 'commentary', 'research', 'signal')),
  status text not null default 'candidate' check (status in ('candidate', 'active', 'paused', 'removed')),
  last_success_at timestamptz,
  failure_count integer not null default 0,
  terms_notes text,
  created_at timestamptz not null default now()
);

create table if not exists clusters (
  id uuid primary key default gen_random_uuid(),
  category text,
  score smallint check (score between 0 and 100),
  status text not null default 'new' check (status in ('new', 'scored', 'drafting', 'drafted', 'skipped')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references sources (id),
  cluster_id uuid references clusters (id) on delete set null,
  headline text not null,
  url text not null,
  published_at timestamptz,
  feed_summary text,
  fingerprint text not null unique,
  created_at timestamptz not null default now()
);
create index if not exists items_cluster_idx on items (cluster_id);
create index if not exists items_created_idx on items (created_at desc);

create table if not exists stories (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid references clusters (id) on delete set null,
  slug text not null unique,
  category text not null,
  headline text not null check (char_length(headline) <= 70),
  short_version text not null,
  what_changed text not null,
  does_it_matter text not null,
  what_to_do text not null,
  sources jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'held', 'approved', 'published', 'rejected', 'retracted', 'expired')),
  hold_reason text,
  is_sample boolean not null default false,
  noindex boolean not null default false,
  reviewed_by text,
  version integer not null default 1,
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  search tsvector generated always as (
    to_tsvector('english',
      coalesce(headline, '') || ' ' || coalesce(short_version, '') || ' ' ||
      coalesce(what_changed, '') || ' ' || coalesce(does_it_matter, '') || ' ' ||
      coalesce(what_to_do, ''))
  ) stored
);
create index if not exists stories_search_idx on stories using gin (search);
create index if not exists stories_published_idx on stories (published_at desc) where status = 'published';
create index if not exists stories_category_idx on stories (category, published_at desc);

create table if not exists facts (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid references clusters (id) on delete cascade,
  story_id uuid references stories (id) on delete cascade,
  statement text not null,
  source_url text not null,
  supporting_words text not null,
  created_at timestamptz not null default now()
);
create index if not exists facts_story_idx on facts (story_id);

create table if not exists story_checks (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references stories (id) on delete cascade,
  story_version integer not null,
  check_name text not null,
  passed boolean not null,
  reason text,
  created_at timestamptz not null default now()
);
create index if not exists story_checks_story_idx on story_checks (story_id);

create table if not exists editions (
  id uuid primary key default gen_random_uuid(),
  edition_date date not null unique,
  title text not null,
  intro text,
  story_ids uuid[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'held', 'published')),
  send_status text not null default 'pending' check (send_status in ('pending', 'sent', 'failed', 'skipped')),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists topics (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  summary text,
  published boolean not null default false,
  noindex boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists story_topics (
  story_id uuid not null references stories (id) on delete cascade,
  topic_id uuid not null references topics (id) on delete cascade,
  primary key (story_id, topic_id)
);

create table if not exists tools (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  what_it_does text not null,
  who_it_suits text,
  price_note text,
  url text not null,
  last_checked_at date,
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists prices (
  id uuid primary key default gen_random_uuid(),
  vendor text not null,
  plan text not null,
  unit text not null,
  amount_usd numeric(12, 4) not null,
  source_url text not null,
  effective_from date not null,
  effective_to date,
  last_checked_at date,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists glossary (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  term text not null,
  definition text not null,
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists corrections (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references stories (id) on delete cascade,
  note text not null,
  reason text,
  corrected_at timestamptz not null default now()
);

create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  payload jsonb not null default '{}'::jsonb,
  dedupe_key text unique,
  status text not null default 'queued' check (status in ('queued', 'running', 'done', 'failed', 'parked')),
  attempts integer not null default 0,
  max_attempts integer not null default 3,
  run_after timestamptz not null default now(),
  locked_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists jobs_ready_idx on jobs (run_after) where status = 'queued';

create table if not exists runs (
  id uuid primary key default gen_random_uuid(),
  job_name text not null,
  status text not null check (status in ('started', 'done', 'failed', 'skipped')),
  detail jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists runs_started_idx on runs (started_at desc);

create table if not exists costs (
  id uuid primary key default gen_random_uuid(),
  run_id uuid references runs (id) on delete set null,
  story_id uuid references stories (id) on delete set null,
  step text not null,
  model text not null,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  usd numeric(12, 6) not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists costs_created_idx on costs (created_at desc);

create table if not exists settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

-- Publishing starts on, in review mode. Only David changes the mode to auto.
insert into settings (key, value) values
  ('publishing_enabled', 'true'::jsonb),
  ('publish_mode', '"review"'::jsonb)
on conflict (key) do nothing;

-- Row level security on every table. With no policy, a table is closed to the
-- public roles entirely.
do $$
declare t text;
begin
  foreach t in array array[
    'sources', 'clusters', 'items', 'stories', 'facts', 'story_checks', 'editions',
    'topics', 'story_topics', 'tools', 'prices', 'glossary', 'corrections',
    'jobs', 'runs', 'costs', 'settings'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke insert, update, delete, truncate on %I from anon, authenticated', t);
  end loop;
end $$;

drop policy if exists "public reads published stories" on stories;
create policy "public reads published stories" on stories
  for select to anon, authenticated using (status = 'published');

drop policy if exists "public reads facts of published stories" on facts;
create policy "public reads facts of published stories" on facts
  for select to anon, authenticated
  using (exists (select 1 from stories s where s.id = facts.story_id and s.status = 'published'));

drop policy if exists "public reads corrections of published stories" on corrections;
create policy "public reads corrections of published stories" on corrections
  for select to anon, authenticated
  using (exists (select 1 from stories s where s.id = corrections.story_id and s.status = 'published'));

drop policy if exists "public reads published editions" on editions;
create policy "public reads published editions" on editions
  for select to anon, authenticated using (status = 'published');

drop policy if exists "public reads published topics" on topics;
create policy "public reads published topics" on topics
  for select to anon, authenticated using (published);

drop policy if exists "public reads topic links of published stories" on story_topics;
create policy "public reads topic links of published stories" on story_topics
  for select to anon, authenticated
  using (exists (select 1 from stories s where s.id = story_topics.story_id and s.status = 'published'));

drop policy if exists "public reads published tools" on tools;
create policy "public reads published tools" on tools
  for select to anon, authenticated using (published);

drop policy if exists "public reads published prices" on prices;
create policy "public reads published prices" on prices
  for select to anon, authenticated using (published);

drop policy if exists "public reads published glossary" on glossary;
create policy "public reads published glossary" on glossary
  for select to anon, authenticated using (published);
