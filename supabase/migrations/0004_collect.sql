-- Phase 3 collect: the pages list saved items newest first, so index that order.
-- Safe to run twice.

create index if not exists items_published_idx on items (published_at desc);
create index if not exists runs_job_idx on runs (job_name, started_at desc);
