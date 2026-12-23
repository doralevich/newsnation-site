// How each source is doing, for the health page. No judgment calls here: the
// rules are fixed numbers, so the page says the same thing every time.

export type SourceRow = {
  id: string;
  name: string;
  tier: number;
  kind: string;
  status: string;
  lastSuccessAt: string | null;
  failureCount: number;
  itemsDay: number;
  itemsWeek: number;
  newestItemAt: string | null;
};

export type SourceState = "healthy" | "failing" | "stale" | "quiet" | "waiting" | "paused";

export const FAILING_AFTER = 3;
export const STALE_AFTER_MS = 6 * 60 * 60 * 1000;

export const STATE_NOTE: Record<SourceState, string> = {
  healthy: "Read without trouble and sent items this week.",
  failing: "The last three or more reads failed.",
  stale: "No successful read in the past six hours.",
  quiet: "Reads fine, but nothing new this week.",
  waiting: "A candidate. Not read until it is switched on.",
  paused: "Switched off.",
};

export function sourceState(row: SourceRow, now: number): SourceState {
  if (row.status === "candidate") return "waiting";
  if (row.status !== "active") return "paused";
  if (row.failureCount >= FAILING_AFTER) return "failing";
  if (!row.lastSuccessAt || now - Date.parse(row.lastSuccessAt) > STALE_AFTER_MS) return row.failureCount > 0 ? "failing" : "stale";
  if (row.itemsWeek === 0) return "quiet";
  return "healthy";
}

const ORDER: SourceState[] = ["failing", "stale", "quiet", "healthy", "waiting", "paused"];

// Trouble first, then by tier and name.
export function sortForHealth(rows: SourceRow[], now: number): (SourceRow & { state: SourceState })[] {
  return rows
    .map((row) => ({ ...row, state: sourceState(row, now) }))
    .sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state) || a.tier - b.tier || a.name.localeCompare(b.name));
}

export function ago(iso: string | null, now: number): string {
  if (!iso) return "never";
  const minutes = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours} hr ago`;
  return `${Math.round(hours / 24)} days ago`;
}

export type GroupedItem = { clusterId: string; headline: string; url: string; source: string; publishedAt: string };
export type Group = { id: string; newestAt: string; items: GroupedItem[] };

// Groups with two or more items, newest first, for checking by hand.
export function sharedGroups(items: GroupedItem[], limit: number): Group[] {
  const byGroup = new Map<string, GroupedItem[]>();
  for (const item of items) byGroup.set(item.clusterId, [...(byGroup.get(item.clusterId) ?? []), item]);
  return [...byGroup.entries()]
    .filter(([, list]) => list.length > 1)
    .map(([id, list]) => {
      const sorted = [...list].sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
      return { id, newestAt: sorted[sorted.length - 1]?.publishedAt ?? "", items: sorted };
    })
    .sort((a, b) => b.newestAt.localeCompare(a.newestAt))
    .slice(0, limit);
}
