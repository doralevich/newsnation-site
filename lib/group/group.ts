import { compare, weigh, words } from "./similarity";

// Puts items about the same event into one group. An item that matches nothing
// starts a group of its own. Category and score are left for the scoring step.

export type GroupItem = {
  id: string;
  sourceId: string;
  headline: string;
  publishedAt: string;
  // The group an item already belongs to, or null when it has none yet.
  clusterId: string | null;
};

export type Assignment = { itemId: string; clusterId: string };

export type GroupOptions = {
  // Two outlets rarely report the same event more than this far apart.
  windowMs: number;
  // How alike two headlines from different sources must be.
  minScore: number;
  minShared: number;
  // Two headlines from one source must be nearly the same to count as a repeat.
  sameSourceScore: number;
  newId: () => string;
};

export const GROUP_DEFAULTS: Omit<GroupOptions, "newId"> = {
  windowMs: 72 * 60 * 60 * 1000,
  minScore: 0.17,
  minShared: 2,
  sameSourceScore: 0.85,
};

export function assignGroups(ungrouped: GroupItem[], grouped: GroupItem[], options: GroupOptions): Assignment[] {
  const todo = [...ungrouped].sort((a, b) => Date.parse(a.publishedAt) - Date.parse(b.publishedAt) || a.id.localeCompare(b.id));
  const wordsOf = new Map<string, string[]>();
  for (const item of [...grouped, ...todo]) wordsOf.set(item.id, words(item.headline));
  const weight = weigh([...wordsOf.values()]);

  const pool: { item: GroupItem; clusterId: string; time: number }[] = grouped.flatMap((item) =>
    item.clusterId ? [{ item, clusterId: item.clusterId, time: Date.parse(item.publishedAt) }] : [],
  );
  const result: Assignment[] = [];

  for (const item of todo) {
    const time = Date.parse(item.publishedAt);
    const mine = wordsOf.get(item.id) ?? [];
    let best: { clusterId: string; score: number } | null = null;
    for (const other of pool) {
      if (Math.abs(time - other.time) > options.windowMs) continue;
      const match = compare(mine, wordsOf.get(other.item.id) ?? [], weight);
      const sameSource = other.item.sourceId === item.sourceId;
      const enough = sameSource ? match.score >= options.sameSourceScore : match.shared >= options.minShared && match.score >= options.minScore;
      if (enough && (!best || match.score > best.score)) best = { clusterId: other.clusterId, score: match.score };
    }
    const clusterId = best?.clusterId ?? options.newId();
    result.push({ itemId: item.id, clusterId });
    pool.push({ item, clusterId, time });
  }
  return result;
}
