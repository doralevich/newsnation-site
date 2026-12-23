import type { SupabaseClient } from "@supabase/supabase-js";
import { must, runLog } from "@/lib/jobs/runs";
import type { GroupItem } from "./group";
import type { GroupStore } from "./job";

// The group job's reads and writes. The client must hold the secret key.

const PAGE = 1000;
const MAX_ROWS = 10000;

type Row = { id: string; source_id: string; headline: string; published_at: string | null; created_at: string; cluster_id: string | null };

function toItem(row: Row): GroupItem {
  // A feed item with no date is treated as published when it was saved.
  return { id: row.id, sourceId: row.source_id, headline: row.headline, publishedAt: new Date(row.published_at ?? row.created_at).toISOString(), clusterId: row.cluster_id };
}

const COLUMNS = "id, source_id, headline, published_at, created_at, cluster_id";

export function dbGroupStore(db: SupabaseClient): GroupStore {
  return {
    ...runLog(db, "group"),

    async ungroupedItems(limit) {
      const rows = must("ungrouped read", await db.from("items").select(COLUMNS).is("cluster_id", null).order("created_at").order("id").limit(limit)) as Row[];
      return rows.map(toItem);
    },

    async groupedItemsSince(sinceIso) {
      const all: Row[] = [];
      for (let from = 0; from < MAX_ROWS; from += PAGE) {
        const rows = must(
          "grouped read",
          await db
            .from("items")
            .select(COLUMNS)
            .not("cluster_id", "is", null)
            .or(`published_at.gte.${sinceIso},and(published_at.is.null,created_at.gte.${sinceIso})`)
            .order("id")
            .range(from, from + PAGE - 1),
        ) as Row[];
        all.push(...rows);
        if (rows.length < PAGE) break;
      }
      return all.map(toItem);
    },

    async saveGroups(assignments) {
      if (assignments.length === 0) return 0;
      const pairs = assignments.map((a) => ({ item_id: a.itemId, cluster_id: a.clusterId }));
      return must("group save", await db.rpc("assign_clusters", { pairs })) as number;
    },
  };
}
