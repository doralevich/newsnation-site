import type { SupabaseClient } from "@supabase/supabase-js";
import type { SourceSeed } from "@/config/sources";
import type { NewItem } from "./collect";
import type { CollectJobStore } from "./job";

// The collect job's reads and writes. The client must hold the secret key,
// because the public roles cannot write to these tables.

const JOB = "collect";

function must<T>(
  label: string,
  result: { data: T | null; error: { message: string } | null },
): T {
  if (result.error) throw new Error(`${label} failed: ${result.error.message}`);
  return result.data as T;
}

export function dbCollectStore(db: SupabaseClient): CollectJobStore {
  return {
    async syncSources(seeds: SourceSeed[]) {
      // Company and press feeds were tested and start active. The rest wait as candidates.
      const rows = seeds.map((seed) => ({
        name: seed.name,
        feed_url: seed.feedUrl,
        tier: seed.tier,
        kind: seed.kind,
        status: seed.tier <= 2 ? "active" : "candidate",
      }));
      must(
        "source sync",
        await db
          .from("sources")
          .upsert(rows, { onConflict: "feed_url", ignoreDuplicates: true })
          .select("id"),
      );
    },

    async activeSources() {
      const rows = must(
        "source read",
        await db
          .from("sources")
          .select("id, name, feed_url")
          .eq("status", "active")
          .not("feed_url", "is", null)
          .order("tier")
          .order("name"),
      ) as { id: string; name: string; feed_url: string }[];
      return rows.map((row) => ({
        id: row.id,
        name: row.name,
        feedUrl: row.feed_url,
      }));
    },

    async saveItems(items: NewItem[]) {
      const rows = items.map((item) => ({
        source_id: item.sourceId,
        headline: item.headline,
        url: item.url,
        published_at: item.publishedAt,
        feed_summary: item.feedSummary,
        fingerprint: item.fingerprint,
      }));
      // A fingerprint already in the table is skipped, so a second run adds nothing.
      const added = must(
        "item save",
        await db
          .from("items")
          .upsert(rows, { onConflict: "fingerprint", ignoreDuplicates: true })
          .select("id"),
      ) as { id: string }[];
      return added.length;
    },

    async markSuccess(sourceId: string) {
      must(
        "source update",
        await db
          .from("sources")
          .update({
            last_success_at: new Date().toISOString(),
            failure_count: 0,
          })
          .eq("id", sourceId)
          .select("id"),
      );
    },

    async markFailure(sourceId: string) {
      const rows = must(
        "source read",
        await db.from("sources").select("failure_count").eq("id", sourceId),
      ) as { failure_count: number }[];
      must(
        "source update",
        await db
          .from("sources")
          .update({ failure_count: (rows[0]?.failure_count ?? 0) + 1 })
          .eq("id", sourceId)
          .select("id"),
      );
    },

    async lastRunStartedAt() {
      const rows = must(
        "run read",
        await db
          .from("runs")
          .select("started_at")
          .eq("job_name", JOB)
          .in("status", ["started", "done"])
          .order("started_at", { ascending: false })
          .limit(1),
      ) as { started_at: string }[];
      return rows[0]?.started_at ?? null;
    },

    async startRun() {
      const rows = must(
        "run start",
        await db
          .from("runs")
          .insert({ job_name: JOB, status: "started" })
          .select("id"),
      ) as { id: string }[];
      const id = rows[0]?.id;
      if (!id) throw new Error("run start failed: no row returned");
      return id;
    },

    async finishRun(runId, status, detail) {
      must(
        "run finish",
        await db
          .from("runs")
          .update({ status, detail, finished_at: new Date().toISOString() })
          .eq("id", runId)
          .select("id"),
      );
    },
  };
}

export type SavedHeadline = {
  headline: string;
  url: string;
  publishedAt: string;
  source: string;
  tier: 1 | 2 | 3;
};

type ItemRow = {
  headline: string;
  url: string;
  published_at: string;
  sources:
    | { name: string; tier: number }
    | { name: string; tier: number }[]
    | null;
};

// Saved items from active sources, newest first.
export async function loadSavedHeadlines(
  db: SupabaseClient,
  sinceIso: string,
  limit = 1000,
): Promise<SavedHeadline[]> {
  const rows = must(
    "item read",
    await db
      .from("items")
      .select("headline, url, published_at, sources!inner(name, tier, status)")
      .eq("sources.status", "active")
      .gte("published_at", sinceIso)
      .order("published_at", { ascending: false })
      .limit(limit),
  ) as ItemRow[];
  return rows.flatMap((row) => {
    const source = Array.isArray(row.sources) ? row.sources[0] : row.sources;
    if (!source) return [];
    return [
      {
        headline: row.headline,
        url: row.url,
        publishedAt: new Date(row.published_at).toISOString(),
        source: source.name,
        tier: source.tier as 1 | 2 | 3,
      },
    ];
  });
}
