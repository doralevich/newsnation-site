import "server-only";
import { must } from "@/lib/jobs/runs";
import { serviceClient } from "@/lib/supabase/server";
import type { GroupedItem, SourceRow } from "./health";

// Reads for the admin health and group pages. Call only after requireAdmin.

// The time of this request. Pages take it from here so they stay free of clock reads.
export async function requestTime(): Promise<number> {
  return Date.now();
}

export type RunRow = { jobName: string; status: string; startedAt: string; finishedAt: string | null; detail: Record<string, unknown> };

export async function loadSources(): Promise<SourceRow[] | null> {
  const db = serviceClient();
  if (!db) return null;
  const rows = must("health read", await db.from("source_health").select("*")) as Record<string, unknown>[];
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    tier: Number(row.tier),
    kind: String(row.kind),
    status: String(row.status),
    lastSuccessAt: row.last_success_at ? String(row.last_success_at) : null,
    failureCount: Number(row.failure_count),
    itemsDay: Number(row.items_day),
    itemsWeek: Number(row.items_week),
    newestItemAt: row.newest_item_at ? String(row.newest_item_at) : null,
  }));
}

export async function loadRuns(limit = 12): Promise<RunRow[]> {
  const db = serviceClient();
  if (!db) return [];
  const rows = must("run read", await db.from("runs").select("job_name, status, started_at, finished_at, detail").order("started_at", { ascending: false }).limit(limit)) as {
    job_name: string;
    status: string;
    started_at: string;
    finished_at: string | null;
    detail: Record<string, unknown> | null;
  }[];
  return rows.map((row) => ({ jobName: row.job_name, status: row.status, startedAt: row.started_at, finishedAt: row.finished_at, detail: row.detail ?? {} }));
}

export type GroupCounts = { items: number; ungrouped: number };

export async function loadGroupCounts(): Promise<GroupCounts | null> {
  const db = serviceClient();
  if (!db) return null;
  const all = await db.from("items").select("id", { count: "exact", head: true });
  const open = await db.from("items").select("id", { count: "exact", head: true }).is("cluster_id", null);
  if (all.error || open.error) throw new Error("item count failed");
  return { items: all.count ?? 0, ungrouped: open.count ?? 0 };
}

type ItemRow = { cluster_id: string; headline: string; url: string; published_at: string | null; created_at: string; sources: { name: string } | { name: string }[] | null };

// Grouped items from the past two weeks, newest first.
export async function loadGroupedItems(now: number): Promise<GroupedItem[] | null> {
  const db = serviceClient();
  if (!db) return null;
  const since = new Date(now - 14 * 24 * 60 * 60 * 1000).toISOString();
  const all: ItemRow[] = [];
  for (let from = 0; from < 5000; from += 1000) {
    const rows = must(
      "group read",
      await db
        .from("items")
        .select("cluster_id, headline, url, published_at, created_at, sources(name)")
        .not("cluster_id", "is", null)
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .order("id")
        .range(from, from + 999),
    ) as ItemRow[];
    all.push(...rows);
    if (rows.length < 1000) break;
  }
  return all.map((row) => {
    const source = Array.isArray(row.sources) ? row.sources[0] : row.sources;
    return { clusterId: row.cluster_id, headline: row.headline, url: row.url, source: source?.name ?? "Unknown", publishedAt: new Date(row.published_at ?? row.created_at).toISOString() };
  });
}
