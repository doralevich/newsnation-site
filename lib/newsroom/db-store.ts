import type { SupabaseClient } from "@supabase/supabase-js";
import { must, runLog } from "@/lib/jobs/runs";
import type { ScoreStore, WriteStore } from "./jobs";
import type { Ledger } from "./model";
import type { Cluster, ClusterItem, SourceKind } from "./types";

// The newsroom's reads and writes. The client must hold the secret key.

type ItemRow = { headline: string; url: string; published_at: string | null; created_at: string; feed_summary: string | null; sources: { name: string; tier: number; kind: string } | { name: string; tier: number; kind: string }[] | null };
type ClusterRow = { id: string; category: string | null; score: number | null; items: ItemRow[] | null };

const CLUSTER_COLUMNS = "id, category, score, items(headline, url, published_at, created_at, feed_summary, sources(name, tier, kind))";

function toCluster(row: ClusterRow): Cluster {
  const items: ClusterItem[] = (row.items ?? []).map((item) => {
    const source = Array.isArray(item.sources) ? item.sources[0] : item.sources;
    return {
      headline: item.headline,
      url: item.url,
      publishedAt: new Date(item.published_at ?? item.created_at).toISOString(),
      summary: item.feed_summary ?? "",
      source: source?.name ?? "Unknown",
      tier: source?.tier ?? 3,
      kind: (source?.kind ?? "press") as SourceKind,
    };
  });
  return { id: row.id, category: row.category, score: row.score, items };
}

export function dbLedger(db: SupabaseClient): Ledger {
  return {
    async spentSince(sinceIso) {
      return Number(must("cost read", await db.rpc("cost_since", { since: sinceIso })) ?? 0);
    },
    async record(row) {
      const rows = must(
        "cost save",
        await db.from("costs").insert({ run_id: row.runId, step: row.step, model: row.model, input_tokens: row.inputTokens, output_tokens: row.outputTokens, usd: row.usd }).select("id"),
      ) as { id: string }[];
      return rows[0]?.id ?? "";
    },
  };
}

export function dbScoreStore(db: SupabaseClient): ScoreStore {
  return {
    ...runLog(db, "score"),

    async skipStale(cutoffIso) {
      return Number(must("stale close", await db.rpc("skip_stale_clusters", { cutoff: cutoffIso })) ?? 0);
    },

    async newClusters(limit) {
      const rows = must("group read", await db.from("clusters").select(CLUSTER_COLUMNS).eq("status", "new").order("created_at", { ascending: false }).order("id").limit(limit)) as ClusterRow[];
      return rows.map(toCluster).filter((c) => c.items.length > 0);
    },

    async saveScores(scored) {
      for (const row of scored) {
        must(
          "score save",
          await db
            .from("clusters")
            .update({ category: row.category, score: row.score, status: row.category ? "scored" : "skipped", updated_at: new Date().toISOString() })
            .eq("id", row.id)
            .eq("status", "new")
            .select("id"),
        );
      }
    },
  };
}

export function dbWriteStore(db: SupabaseClient): WriteStore {
  const setStatus = async (id: string, status: string, from?: string) => {
    let query = db.from("clusters").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
    if (from) query = query.eq("status", from);
    return must("group update", await query.select("id")) as { id: string }[];
  };
  return {
    ...runLog(db, "write"),

    async scoredClusters(minScore, limit) {
      const rows = must(
        "group read",
        await db.from("clusters").select(CLUSTER_COLUMNS).eq("status", "scored").gte("score", minScore).order("score", { ascending: false }).order("id").limit(limit),
      ) as ClusterRow[];
      return rows.map(toCluster);
    },

    async storiesSince(sinceIso) {
      const result = await db.from("stories").select("id", { count: "exact", head: true }).eq("is_sample", false).gte("created_at", sinceIso);
      if (result.error) throw new Error(`story count failed: ${result.error.message}`);
      return result.count ?? 0;
    },

    async categoriesSince(sinceIso) {
      const rows = must("category read", await db.from("stories").select("category").eq("is_sample", false).gte("created_at", sinceIso).limit(200)) as { category: string }[];
      return [...new Set(rows.map((r) => r.category))];
    },

    async recentHeadlines(sinceIso) {
      const rows = must("headline read", await db.from("stories").select("headline").eq("is_sample", false).neq("status", "rejected").gte("created_at", sinceIso).limit(500)) as { headline: string }[];
      return rows.map((r) => r.headline);
    },

    async claim(clusterId) {
      return (await setStatus(clusterId, "drafting", "scored")).length === 1;
    },

    async release(clusterId) {
      await setStatus(clusterId, "scored", "drafting");
    },

    async close(clusterId, status) {
      await setStatus(clusterId, status);
    },

    async slugsStartingWith(base) {
      const rows = must("slug read", await db.from("stories").select("slug").like("slug", `${base}%`).limit(200)) as { slug: string }[];
      return rows.map((r) => r.slug);
    },

    async saveStory(story) {
      const now = new Date().toISOString();
      const rows = must(
        "story save",
        await db
          .from("stories")
          .insert({
            cluster_id: story.clusterId,
            slug: story.slug,
            category: story.category,
            headline: story.draft.headline.slice(0, 70),
            short_version: story.draft.shortVersion,
            what_changed: story.draft.whatChanged,
            does_it_matter: story.draft.doesItMatter,
            what_to_do: story.draft.whatToDo,
            sources: story.sources.map((s) => ({ outlet: s.outlet, title: s.title, url: s.url })),
            image_url: story.image.src,
            image_alt: story.image.alt,
            image_credit: story.image.credit,
            status: story.status,
            hold_reason: story.holdReason,
            published_at: story.status === "published" ? now : null,
          })
          .select("id"),
      ) as { id: string }[];
      const id = rows[0]?.id;
      if (!id) throw new Error("story save failed: no row returned");
      if (story.facts.length > 0) {
        must(
          "fact save",
          await db.from("facts").insert(story.facts.map((f) => ({ cluster_id: story.clusterId, story_id: id, statement: f.statement, source_url: f.sourceUrl, supporting_words: f.supportingWords }))).select("id"),
        );
      }
      must("check save", await db.from("story_checks").insert(story.checks.map((c) => ({ story_id: id, story_version: 1, check_name: c.name, passed: c.passed, reason: c.reason }))).select("id"));
      if (story.costIds.length > 0) must("cost link", await db.from("costs").update({ story_id: id }).in("id", story.costIds).select("id"));
      return id;
    },
  };
}
