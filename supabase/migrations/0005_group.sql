-- Phase 3: grouping and the source health page. Safe to run twice.

create index if not exists items_source_idx on items (source_id, created_at desc);
create index if not exists items_ungrouped_idx on items (created_at) where cluster_id is null;

-- Puts items into groups in one step, so a group never exists half made.
-- pairs is a list of {"item_id": ..., "cluster_id": ...}. An item that already
-- has a group is left alone, so running the same list twice changes nothing.
create or replace function assign_clusters(pairs jsonb)
returns integer
language plpgsql
security invoker
set search_path = public
as $$
declare
  changed integer;
begin
  insert into clusters (id)
    select distinct (p ->> 'cluster_id')::uuid from jsonb_array_elements(pairs) p
    on conflict (id) do nothing;

  update items i
    set cluster_id = (p ->> 'cluster_id')::uuid
    from jsonb_array_elements(pairs) p
    where i.id = (p ->> 'item_id')::uuid and i.cluster_id is null;
  get diagnostics changed = row_count;

  update clusters c
    set updated_at = now()
    where c.id in (select (p ->> 'cluster_id')::uuid from jsonb_array_elements(pairs) p);

  -- A group that ended up with no items is removed again.
  delete from clusters c
    where c.id in (select (p ->> 'cluster_id')::uuid from jsonb_array_elements(pairs) p)
      and not exists (select 1 from items i where i.cluster_id = c.id);

  return changed;
end;
$$;

revoke all on function assign_clusters(jsonb) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then revoke all on function assign_clusters(jsonb) from anon; end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then revoke all on function assign_clusters(jsonb) from authenticated; end if;
  if exists (select 1 from pg_roles where rolname = 'service_role') then grant execute on function assign_clusters(jsonb) to service_role; end if;
end $$;

-- One row per source for the health page. It runs with the reader's own
-- rights, so the public roles see nothing through it.
create or replace view source_health with (security_invoker = true) as
  select
    s.id,
    s.name,
    s.tier,
    s.kind,
    s.status,
    s.last_success_at,
    s.failure_count,
    count(i.id) filter (where i.created_at > now() - interval '24 hours') as items_day,
    count(i.id) filter (where i.created_at > now() - interval '7 days') as items_week,
    max(i.published_at) as newest_item_at
  from sources s
  left join items i on i.source_id = s.id
  group by s.id;
