import type { RunLog } from "@/lib/jobs/runs";
import { assignGroups, GROUP_DEFAULTS, type Assignment, type GroupItem } from "./group";

// The group job as the timer runs it. It refuses to start again too soon,
// records the run, and writes what happened when it ends. Grouping compares
// headlines by their words and uses no AI model, so every run costs zero.

export type GroupStore = RunLog & {
  // Items with no group yet, oldest first.
  ungroupedItems: (limit: number) => Promise<GroupItem[]>;
  // Items that have a group and were published on or after the given time.
  groupedItemsSince: (sinceIso: string) => Promise<GroupItem[]>;
  // Returns how many items were given a group. Items that have one are left alone.
  saveGroups: (assignments: Assignment[]) => Promise<number>;
};

export type GroupReport = { examined: number; grouped: number; joined: number; started: number };

export type GroupOutcome = { status: "too-soon"; lastStartedAt: string } | { status: "done"; report: GroupReport };

export const GROUP_MIN_GAP_MS = 10 * 60 * 1000;
export const GROUP_BATCH = 1000;

export async function runGroup(
  store: GroupStore,
  newId: () => string,
  now: number = Date.now(),
  minGapMs: number = GROUP_MIN_GAP_MS,
): Promise<GroupOutcome> {
  const last = await store.lastRunStartedAt();
  if (last && now - Date.parse(last) < minGapMs) return { status: "too-soon", lastStartedAt: last };
  const runId = await store.startRun();
  try {
    const ungrouped = await store.ungroupedItems(GROUP_BATCH);
    let report: GroupReport = { examined: 0, grouped: 0, joined: 0, started: 0 };
    if (ungrouped.length > 0) {
      const oldest = Math.min(...ungrouped.map((item) => Date.parse(item.publishedAt)));
      const grouped = await store.groupedItemsSince(new Date(oldest - GROUP_DEFAULTS.windowMs).toISOString());
      const known = new Set(grouped.map((item) => item.clusterId));
      const assignments = assignGroups(ungrouped, grouped, { ...GROUP_DEFAULTS, newId });
      const saved = await store.saveGroups(assignments);
      const joined = assignments.filter((a) => known.has(a.clusterId)).length;
      const started = new Set(assignments.filter((a) => !known.has(a.clusterId)).map((a) => a.clusterId)).size;
      report = { examined: ungrouped.length, grouped: saved, joined, started };
    }
    await store.finishRun(runId, "done", { ...report, usd: 0 });
    return { status: "done", report };
  } catch (error) {
    await store.finishRun(runId, "failed", { error: error instanceof Error ? error.message : "Unknown error", usd: 0 });
    throw error;
  }
}

// What a caller outside the server may see: counts only.
export function summarizeGroup(outcome: GroupOutcome): Record<string, unknown> {
  if (outcome.status === "too-soon") return { status: "too-soon" };
  return { status: "done", ...outcome.report };
}
