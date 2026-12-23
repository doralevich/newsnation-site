import { describe, expect, it } from "vitest";
import type { NewItem } from "@/lib/collect/collect";
import { createFetcher } from "@/lib/collect/fetcher";
import {
  MIN_GAP_MS,
  runCollect,
  summarize,
  type CollectJobStore,
} from "@/lib/collect/job";
import type { SourceSeed } from "@/config/sources";

const NOW = Date.parse("2026-12-23T12:00:00Z");
const SEEDS: SourceSeed[] = [
  {
    name: "Good",
    feedUrl: "https://good.example/feed",
    tier: 1,
    kind: "official",
  },
  { name: "Bad", feedUrl: "https://bad.example/feed", tier: 2, kind: "press" },
];
const FEED = `<rss><channel><item><title>One</title><link>https://good.example/one</link></item><item><title>Two</title><link>https://good.example/two</link></item></channel></rss>`;

function memory(lastRun: string | null = null) {
  const items = new Map<string, NewItem>();
  const runs: {
    id: string;
    status: string;
    detail: Record<string, unknown>;
  }[] = [];
  const failures: string[] = [];
  let synced: SourceSeed[] = [];
  const store: CollectJobStore = {
    syncSources: async (seeds) => {
      synced = seeds;
    },
    activeSources: async () =>
      synced.map((seed) => ({
        id: seed.name,
        name: seed.name,
        feedUrl: seed.feedUrl,
      })),
    saveItems: async (rows) => {
      let added = 0;
      for (const row of rows) {
        if (items.has(row.fingerprint)) continue;
        items.set(row.fingerprint, row);
        added += 1;
      }
      return added;
    },
    markSuccess: async () => undefined,
    markFailure: async (id) => {
      failures.push(id);
    },
    lastRunStartedAt: async () => lastRun,
    startRun: async () => {
      runs.push({ id: String(runs.length + 1), status: "started", detail: {} });
      return String(runs.length);
    },
    finishRun: async (id, status, detail) => {
      const run = runs.find((r) => r.id === id);
      if (run) Object.assign(run, { status, detail });
    },
  };
  return { store, items, runs, failures };
}

function fetcher() {
  const fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.endsWith("/robots.txt")) return new Response("", { status: 404 });
    if (url.startsWith("https://good.example/"))
      return new Response(FEED, { status: 200 });
    return new Response("down", { status: 500 });
  }) as typeof globalThis.fetch;
  return createFetcher({
    agentName: "TestBot",
    contactUrl: "https://example.com/sources",
    fetch,
    minGapMs: 0,
    sleep: async () => undefined,
  });
}

describe("the collect job", () => {
  it("saves new items, records the run and logs a cost of zero", async () => {
    const m = memory();
    const outcome = await runCollect(m.store, fetcher(), SEEDS, NOW);
    expect(outcome.status).toBe("done");
    expect(m.items.size).toBe(2);
    expect(m.runs).toHaveLength(1);
    expect(m.runs[0]?.status).toBe("done");
    expect(m.runs[0]?.detail).toMatchObject({ added: 2, failed: 1, usd: 0 });
    expect(m.failures).toEqual(["Bad"]);
    expect(summarize(outcome)).toEqual({
      status: "done",
      sources: 2,
      added: 2,
      failed: ["Bad"],
    });
  });

  it("adds nothing when the same feeds are read again", async () => {
    const m = memory();
    await runCollect(m.store, fetcher(), SEEDS, NOW);
    const again = await runCollect(m.store, fetcher(), SEEDS, NOW);
    expect(again.status === "done" && again.report.added).toBe(0);
    expect(m.items.size).toBe(2);
  });

  it("refuses to start within ten minutes of the last run", async () => {
    const m = memory(new Date(NOW - 60000).toISOString());
    const outcome = await runCollect(m.store, fetcher(), SEEDS, NOW);
    expect(outcome.status).toBe("too-soon");
    expect(m.runs).toHaveLength(0);
    expect(summarize(outcome)).toEqual({ status: "too-soon" });
  });

  it("starts once ten minutes have passed", async () => {
    const m = memory(new Date(NOW - MIN_GAP_MS - 1000).toISOString());
    expect((await runCollect(m.store, fetcher(), SEEDS, NOW)).status).toBe(
      "done",
    );
  });

  it("marks the run failed when the store breaks", async () => {
    const m = memory();
    m.store.syncSources = async () => {
      throw new Error("database down");
    };
    await expect(runCollect(m.store, fetcher(), SEEDS, NOW)).rejects.toThrow(
      "database down",
    );
    expect(m.runs[0]).toMatchObject({
      status: "failed",
      detail: { error: "database down", usd: 0 },
    });
  });
});
