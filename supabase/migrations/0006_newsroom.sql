-- Phase 4: scoring, writing and the cost page. Safe to run twice.

-- Groups with nothing recent are closed without spending anything on them.
create or replace function skip_stale_clusters(cutoff timestamptz)
returns integer
language plpgsql
security invoker
set search_path = public
as $$
declare
  changed integer;
begin
  update clusters c
    set status = 'skipped', updated_at = now()
    where c.status = 'new'
      and not exists (
        select 1 from items i
        where i.cluster_id = c.id and coalesce(i.published_at, i.created_at) >= cutoff
      );
  get diagnostics changed = row_count;
  return changed;
end;
$$;

-- Dollars spent since a moment in time. Used by the spending cap.
create or replace function cost_since(since timestamptz)
returns numeric
language sql
stable
security invoker
set search_path = public
as $$
  select coalesce(sum(usd), 0) from costs where created_at >= since;
$$;

-- Spending by step, for the cost page.
create or replace function cost_by_step(since timestamptz)
returns table (step text, model text, calls bigint, input_tokens bigint, output_tokens bigint, usd numeric)
language sql
stable
security invoker
set search_path = public
as $$
  select c.step, c.model, count(*), coalesce(sum(c.input_tokens), 0), coalesce(sum(c.output_tokens), 0), coalesce(sum(c.usd), 0)
  from costs c
  where c.created_at >= since
  group by c.step, c.model
  order by 6 desc;
$$;

do $$
declare
  fn text;
begin
  foreach fn in array array['skip_stale_clusters(timestamptz)', 'cost_since(timestamptz)', 'cost_by_step(timestamptz)']
  loop
    execute format('revoke all on function %s from public', fn);
    if exists (select 1 from pg_roles where rolname = 'anon') then execute format('revoke all on function %s from anon', fn); end if;
    if exists (select 1 from pg_roles where rolname = 'authenticated') then execute format('revoke all on function %s from authenticated', fn); end if;
    if exists (select 1 from pg_roles where rolname = 'service_role') then execute format('grant execute on function %s to service_role', fn); end if;
  end loop;
end $$;

create index if not exists clusters_status_idx on clusters (status, score desc);
create index if not exists stories_status_idx on stories (status, created_at desc);
create index if not exists costs_story_idx on costs (story_id);
