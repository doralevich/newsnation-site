import type { SourceSeed } from "@/config/sources";
import { collect, type CollectReport, type CollectStore } from "./collect";
import type { Fetcher } from "./fetcher";

// The collect job as the timer runs it. It refuses to start again too soon,
// records the run, and writes what happened when it ends. Collecting uses no
// AI model, so the cost of every run is zero and is logged as zero.

export type RunStatus = "done" | "failed";

export type CollectJobStore = CollectStore & {
  // Adds launch feeds that are not in the table yet. Never changes a saved one.
  syncSources: (seeds: SourceSeed[]) => Promise<void>;
  lastRunStartedAt: () => Promise<string | null>;
  startRun: () => Promise<string>;
  finishRun: (
    runId: string,
    status: RunStatus,
    detail: Record<string, unknown>,
  ) => Promise<void>;
};

export type CollectOutcome =
  | { status: "too-soon"; lastStartedAt: string }
  | { status: "done"; report: CollectReport };

export const MIN_GAP_MS = 10 * 60 * 1000;

export async function runCollect(
  store: CollectJobStore,
  fetcher: Fetcher,
  seeds: SourceSeed[],
  now: number = Date.now(),
  minGapMs: number = MIN_GAP_MS,
): Promise<CollectOutcome> {
  const last = await store.lastRunStartedAt();
  if (last && now - Date.parse(last) < minGapMs)
    return { status: "too-soon", lastStartedAt: last };
  const runId = await store.startRun();
  try {
    await store.syncSources(seeds);
    const report = await collect(store, fetcher);
    await store.finishRun(runId, "done", { ...report, usd: 0 });
    return { status: "done", report };
  } catch (error) {
    await store.finishRun(runId, "failed", {
      error: error instanceof Error ? error.message : "Unknown error",
      usd: 0,
    });
    throw error;
  }
}

// What a caller outside the server may see: counts, and which feeds failed.
export function summarize(outcome: CollectOutcome): Record<string, unknown> {
  if (outcome.status === "too-soon") return { status: "too-soon" };
  const { report } = outcome;
  return {
    status: "done",
    sources: report.sources,
    added: report.added,
    failed: report.results.filter((r) => r.error !== null).map((r) => r.source),
  };
}
