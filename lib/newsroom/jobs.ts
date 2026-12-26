import { site } from "@/config/site";
import type { StoryImage } from "@/lib/content/types";
import type { RunLog } from "@/lib/jobs/runs";
import type { PublishMode } from "@/lib/settings";
import { BudgetStop, periodStart, type Ask } from "./model";
import { scoreBatch, type Scored } from "./score";
import { newestAt, type Check, type Cluster, type Draft, type Fact, type SourceText } from "./types";
import { buildStory, decide, slugFor } from "./write";

// The score and write jobs as the timer runs them. Each refuses to start
// again too soon, records its run with what it spent, and can be run twice
// without harm: a group is scored once and claimed before it is written.

export const NEWSROOM_MIN_GAP_MS = 10 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

export type StoryInput = {
  clusterId: string;
  slug: string;
  category: string;
  draft: Draft;
  sources: SourceText[];
  image: StoryImage;
  status: "published" | "held";
  holdReason: string | null;
  facts: Fact[];
  checks: Check[];
  costIds: string[];
};

export type ScoreStore = RunLog & {
  skipStale: (cutoffIso: string) => Promise<number>;
  newClusters: (limit: number) => Promise<Cluster[]>;
  saveScores: (scored: Scored[]) => Promise<void>;
};

export type WriteStore = RunLog & {
  scoredClusters: (minScore: number, limit: number) => Promise<Cluster[]>;
  storiesSince: (sinceIso: string) => Promise<number>;
  // The categories that already have a story written since then.
  categoriesSince: (sinceIso: string) => Promise<string[]>;
  recentHeadlines: (sinceIso: string) => Promise<string[]>;
  // True when this run now owns the group. False when another run took it.
  claim: (clusterId: string) => Promise<boolean>;
  release: (clusterId: string) => Promise<void>;
  close: (clusterId: string, status: "drafted" | "skipped") => Promise<void>;
  slugsStartingWith: (base: string) => Promise<string[]>;
  saveStory: (story: StoryInput) => Promise<string>;
};

export type MakeAsk = (runId: string) => Ask;

export type ScoreReport = { closedAsOld: number; scored: number; worthWriting: number; stopped: string | null; usd: number };
export type ScoreOutcome = { status: "too-soon" } | { status: "done"; report: ScoreReport };

export async function runScore(store: ScoreStore, makeAsk: MakeAsk, now: number = Date.now(), minGapMs: number = NEWSROOM_MIN_GAP_MS): Promise<ScoreOutcome> {
  const last = await store.lastRunStartedAt();
  if (last && now - Date.parse(last) < minGapMs) return { status: "too-soon" };
  const runId = await store.startRun();
  const ask = makeAsk(runId);
  const report: ScoreReport = { closedAsOld: 0, scored: 0, worthWriting: 0, stopped: null, usd: 0 };
  try {
    report.closedAsOld = await store.skipStale(new Date(now - site.limits.freshHours * HOUR).toISOString());
    for (let batch = 0; batch < site.limits.scoreBatchesPerRun; batch++) {
      const clusters = await store.newClusters(site.limits.scoreBatchSize);
      if (clusters.length === 0) break;
      let scored: Scored[];
      try {
        scored = await scoreBatch(ask, clusters);
      } catch (error) {
        if (!(error instanceof BudgetStop)) throw error;
        report.stopped = error.message;
        break;
      }
      if (scored.length === 0) break;
      await store.saveScores(scored);
      report.scored += scored.length;
      report.worthWriting += scored.filter((s) => s.score >= site.limits.draftScoreThreshold).length;
    }
    report.usd = ask.spentUsd();
    await store.finishRun(runId, "done", { ...report });
    return { status: "done", report };
  } catch (error) {
    await store.finishRun(runId, "failed", { error: error instanceof Error ? error.message : "Unknown error", usd: ask.spentUsd() });
    throw error;
  }
}

// Which groups to write, in order. The best group of each category that has
// no story yet today comes first, so every category gets covered. Those may
// score below the usual bar. After them come the rest that clear the bar.
export function orderForCoverage(pool: Cluster[], covered: string[], threshold: number): Cluster[] {
  const byScore = [...pool].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const seen = new Set(covered);
  const first: Cluster[] = [];
  for (const cluster of byScore) {
    if (!cluster.category || seen.has(cluster.category)) continue;
    seen.add(cluster.category);
    first.push(cluster);
  }
  const taken = new Set(first.map((c) => c.id));
  return [...first, ...byScore.filter((c) => !taken.has(c.id) && (c.score ?? 0) >= threshold)];
}

// Newest news first. Groups with news inside the recent window are ordered
// ahead of every older group, whatever the scores. Older groups fill in only
// when nothing recent is left to write.
export function orderNewestFirst(pool: Cluster[], covered: string[], threshold: number, recentSince: number): Cluster[] {
  const recent = pool.filter((c) => newestAt(c) >= recentSince);
  const older = pool.filter((c) => newestAt(c) < recentSince);
  return [...orderForCoverage(recent, covered, threshold), ...orderForCoverage(older, covered, threshold)];
}

export type WriteDeps = {
  makeAsk: MakeAsk;
  readSources: (cluster: Cluster) => Promise<SourceText[]>;
  pickPhoto: (search: string, seed: string) => Promise<StoryImage>;
  mode: PublishMode;
  // Milliseconds this run may spend before it stops taking on new stories.
  budgetMs?: number;
  clock?: () => number;
};

export type WriteReport = { written: number; published: number; held: number; skipped: string[]; stopped: string | null; usd: number };
export type WriteOutcome = { status: "too-soon" } | { status: "done"; report: WriteReport };

export async function runWrite(store: WriteStore, deps: WriteDeps, now: number = Date.now(), minGapMs: number = NEWSROOM_MIN_GAP_MS): Promise<WriteOutcome> {
  const last = await store.lastRunStartedAt();
  if (last && now - Date.parse(last) < minGapMs) return { status: "too-soon" };
  const runId = await store.startRun();
  const ask = deps.makeAsk(runId);
  const clock = deps.clock ?? Date.now;
  const started = clock();
  const report: WriteReport = { written: 0, published: 0, held: 0, skipped: [], stopped: null, usd: 0 };
  try {
    const today = await store.storiesSince(periodStart(now, "day"));
    const room = Math.min(site.limits.storiesPerRun, site.limits.maxBriefsPerDay - today);
    if (room <= 0) report.stopped = "The daily story limit is reached";
    const fresh = now - site.limits.freshHours * HOUR;
    const floor = Math.min(site.limits.categoryFloorScore, site.limits.draftScoreThreshold);
    const pool = room > 0 ? (await store.scoredClusters(floor, 60)).filter((c) => c.items.length > 0 && newestAt(c) >= fresh) : [];
    const candidates = orderNewestFirst(pool, room > 0 ? await store.categoriesSince(periodStart(now, "day")) : [], site.limits.draftScoreThreshold, now - site.limits.recentHours * HOUR);
    const recent = room > 0 ? await store.recentHeadlines(new Date(now - site.limits.duplicateWindowDays * 24 * HOUR).toISOString()) : [];

    for (const cluster of candidates) {
      if (report.written >= room) break;
      if (clock() - started > (deps.budgetMs ?? 170_000)) {
        report.stopped = "Out of time for this run";
        break;
      }
      if (!(await store.claim(cluster.id))) continue;
      const costsBefore = ask.costIds().length;
      try {
        // No new rewrite pass late in the run, so the story is saved before the time limit.
        const built = await buildStory(ask, cluster, await deps.readSources(cluster), recent, () => clock() - started < (deps.budgetMs ?? 170_000) + 20_000);
        if (built.status === "skipped") {
          report.skipped.push(built.reason);
          await store.close(cluster.id, "skipped");
          continue;
        }
        const verdict = decide(built.checks, deps.mode);
        const taken = new Set(await store.slugsStartingWith(slugFor(built.draft.headline, () => false)));
        const slug = slugFor(built.draft.headline, (s) => taken.has(s));
        await store.saveStory({
          clusterId: cluster.id,
          slug,
          category: built.category,
          draft: built.draft,
          sources: built.sources,
          image: await deps.pickPhoto(built.draft.photoSearch, slug),
          status: verdict.status,
          holdReason: verdict.holdReason,
          facts: built.facts,
          checks: built.checks,
          costIds: ask.costIds().slice(costsBefore),
        });
        await store.close(cluster.id, "drafted");
        recent.push(built.draft.headline);
        report.written += 1;
        if (verdict.status === "published") report.published += 1;
        else report.held += 1;
      } catch (error) {
        if (error instanceof BudgetStop) {
          await store.release(cluster.id);
          report.stopped = error.message;
          break;
        }
        // One bad story must not stop the rest. The group is closed so it is not paid for twice.
        report.skipped.push(error instanceof Error ? error.message : "Unknown error");
        await store.close(cluster.id, "skipped");
      }
    }
    report.usd = ask.spentUsd();
    await store.finishRun(runId, "done", { ...report });
    return { status: "done", report };
  } catch (error) {
    await store.finishRun(runId, "failed", { error: error instanceof Error ? error.message : "Unknown error", usd: ask.spentUsd() });
    throw error;
  }
}

// What a caller outside the server may see: counts only.
export function summarizeNewsroom(outcome: ScoreOutcome | WriteOutcome): Record<string, unknown> {
  if (outcome.status === "too-soon") return { status: "too-soon" };
  const { usd, ...rest } = outcome.report;
  const counts = "skipped" in rest ? { ...rest, skipped: rest.skipped.length } : rest;
  return { status: "done", ...counts, usd: Number(usd.toFixed(4)) };
}
