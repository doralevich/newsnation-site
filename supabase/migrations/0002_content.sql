-- Phase 2: sample content flags and newsletter signups. Safe to run twice.

alter table editions add column if not exists is_sample boolean not null default false;
alter table topics add column if not exists is_sample boolean not null default false;
alter table tools add column if not exists is_sample boolean not null default false;
alter table prices add column if not exists is_sample boolean not null default false;

-- A sample story can never be indexable.
alter table stories drop constraint if exists stories_sample_is_noindex;
alter table stories add constraint stories_sample_is_noindex check (not is_sample or noindex);

create unique index if not exists prices_line_idx on prices (vendor, plan, effective_from);

-- Signups are kept here until the email service is connected.
create table if not exists subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) <= 254),
  source text,
  status text not null default 'pending' check (status in ('pending', 'synced', 'unsubscribed')),
  created_at timestamptz not null default now()
);

-- No policy: the public roles cannot read or write signups at all.
alter table subscribers enable row level security;
revoke insert, update, delete, truncate on subscribers from anon, authenticated;
