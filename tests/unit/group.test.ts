import { describe, expect, it } from "vitest";
import { assignGroups, GROUP_DEFAULTS, type GroupItem } from "@/lib/group/group";
import { GROUP_MIN_GAP_MS, runGroup, summarizeGroup, type GroupStore } from "@/lib/group/job";
import { compare, weigh, words } from "@/lib/group/similarity";

let seq = 0;
function item(headline: string, sourceId: string, publishedAt: string, clusterId: string | null = null): GroupItem {
  seq += 1;
  return { id: `i${String(seq).padStart(3, "0")}`, sourceId, headline, publishedAt, clusterId };
}

function counter() {
  let n = 0;
  return () => `g${(n += 1)}`;
}

// Filler so common words such as company names count for little, as they do in real feeds.
function filler(): GroupItem[] {
  return [
    item("OpenAI opens an office in Canada", "f1", "2026-12-22T01:00:00Z"),
    item("OpenAI updates its approach to safety cases", "f2", "2026-12-22T02:00:00Z"),
    item("Google Research looks back on the year", "f3", "2026-12-22T03:00:00Z"),
    item("Google brings a creative agent to Flow", "f4", "2026-12-22T04:00:00Z"),
    item("Build a text agent with Amazon Bedrock AgentCore caching", "aws", "2026-12-22T05:00:00Z"),
    item("Legacy migration with SnapLogic and Amazon Bedrock AgentCore", "aws", "2026-12-22T06:00:00Z"),
    item("Calibrate judges in Amazon Bedrock AgentCore evaluation", "aws", "2026-12-22T07:00:00Z"),
    item("How a wealth firm puts Codex to work", "oa", "2026-12-22T08:00:00Z"),
    item("A designer turns ideas into software with Codex", "oa", "2026-12-22T09:00:00Z"),
    item("Mistral ships small and fast models", "f5", "2026-12-22T10:00:00Z"),
    item("Robots build solar farms amid a labor shortage", "f6", "2026-12-22T11:00:00Z"),
    item("Why biologists sense a reckoning ahead", "f7", "2026-12-22T12:00:00Z"),
  ];
}

function groupsOf(items: GroupItem[], existing: GroupItem[] = []) {
  const result = assignGroups(items, existing, { ...GROUP_DEFAULTS, newId: counter() });
  const byItem = new Map(result.map((a) => [a.itemId, a.clusterId]));
  return (it: GroupItem) => byItem.get(it.id);
}

describe("words", () => {
  it("drops filler words, possessives and quote marks, and keeps version numbers", () => {
    expect(words("Friend\u2019s AI pendant is now $999 per month")).toEqual(["friend", "pendant", "999", "month"]);
    expect(words("Lyria 4: Evolving music")).toEqual(["lyria", "4", "evolving", "music"]);
    expect(words("Claude Opus 5.6 models")).toEqual(["claude", "opus", "5.6", "model"]);
  });
});

describe("compare", () => {
  it("scores the same words as 1 and no shared words as 0", () => {
    const a = words("Gemini Titanium advances cyber defense");
    const weight = weigh([a]);
    expect(compare(a, a, weight).score).toBeCloseTo(1);
    expect(compare(a, words("Robots build solar farms"), weight)).toEqual({ shared: 0, score: 0 });
  });
});

describe("assignGroups", () => {
  it("groups two outlets reporting the same event", () => {
    const a = item("Friend\u2019s AI pendant is now $999 per month", "verge", "2026-12-23T14:00:00Z");
    const b = item("Friend\u2019s AI pendant now does errands, for a whopping $999 a month", "tc", "2026-12-22T21:00:00Z");
    const c = item("Google announces Lyria 4 music AI with more creative control", "ars", "2026-12-22T18:00:00Z");
    const d = item("Lyria 4: Evolving music generation into co-production", "dm", "2026-12-22T18:01:00Z");
    const of = groupsOf([...filler(), a, b, c, d]);
    expect(of(a)).toBe(of(b));
    expect(of(c)).toBe(of(d));
    expect(of(a)).not.toBe(of(c));
  });

  it("keeps apart posts that share only a product or company name", () => {
    const all = filler();
    const of = groupsOf(all);
    expect(new Set(all.map(of)).size).toBe(all.length);
  });

  it("does not group one source with itself unless the headline repeats", () => {
    const a = item("Introducing GPT-6.3 Astra for finance teams", "oa", "2026-12-22T10:00:00Z");
    const b = item("GPT-6.3 Astra helps finance teams close faster", "oa", "2026-12-22T11:00:00Z");
    const c = item("Introducing GPT-6.3 Astra for finance teams", "oa", "2026-12-22T12:00:00Z");
    const of = groupsOf([...filler(), a, b, c]);
    expect(of(a)).not.toBe(of(b));
    expect(of(a)).toBe(of(c));
  });

  it("does not group matching headlines more than three days apart", () => {
    const a = item("Senate passes new chip export controls", "tc", "2026-12-10T10:00:00Z");
    const b = item("Senate passes new chip export controls", "wired", "2026-12-20T10:00:00Z");
    const of = groupsOf([...filler(), a, b]);
    expect(of(a)).not.toBe(of(b));
  });

  it("joins a new item to a group that already exists", () => {
    const old = item("Senate passes new chip export controls", "tc", "2026-12-20T21:00:00Z", "existing");
    const fresh = item("US Senate passes chip export controls bill", "wired", "2026-12-21T09:00:00Z");
    const of = groupsOf([...filler(), fresh], [old]);
    expect(of(fresh)).toBe("existing");
  });

  it("gives the same answer whatever order the items arrive in", () => {
    const list = filler();
    const first = assignGroups(list, [], { ...GROUP_DEFAULTS, newId: counter() });
    const second = assignGroups([...list].reverse(), [], { ...GROUP_DEFAULTS, newId: counter() });
    expect(second).toEqual(first);
  });
});

function memory(items: GroupItem[], lastRun: string | null = null) {
  const runs: { id: string; status: string; detail: Record<string, unknown> }[] = [];
  const store: GroupStore = {
    lastRunStartedAt: async () => lastRun,
    startRun: async () => {
      runs.push({ id: `r${runs.length}`, status: "started", detail: {} });
      return `r${runs.length - 1}`;
    },
    finishRun: async (id, status, detail) => {
      const run = runs.find((r) => r.id === id);
      if (run) Object.assign(run, { status, detail });
    },
    ungroupedItems: async (limit) => items.filter((i) => !i.clusterId).slice(0, limit),
    groupedItemsSince: async (since) => items.filter((i) => i.clusterId && i.publishedAt >= since),
    saveGroups: async (assignments) => {
      let changed = 0;
      for (const a of assignments) {
        const found = items.find((i) => i.id === a.itemId);
        if (found && !found.clusterId) {
          found.clusterId = a.clusterId;
          changed += 1;
        }
      }
      return changed;
    },
  };
  return { store, runs };
}

describe("runGroup", () => {
  const NOW = Date.parse("2026-12-23T12:00:00Z");

  it("groups every waiting item and records a run that cost nothing", async () => {
    const items = filler();
    const { store, runs } = memory(items);
    const outcome = await runGroup(store, counter(), NOW);
    expect(outcome).toEqual({ status: "done", report: { examined: 12, grouped: 12, joined: 0, started: 12 } });
    expect(items.every((i) => i.clusterId)).toBe(true);
    expect(runs[0]).toMatchObject({ status: "done", detail: { grouped: 12, usd: 0 } });
    expect(summarizeGroup(outcome)).toEqual({ status: "done", examined: 12, grouped: 12, joined: 0, started: 12 });
  });

  it("changes nothing when run a second time", async () => {
    const items = filler();
    const { store } = memory(items);
    await runGroup(store, counter(), NOW);
    const before = items.map((i) => i.clusterId);
    const again = await runGroup(store, counter(), NOW + GROUP_MIN_GAP_MS);
    expect(again).toEqual({ status: "done", report: { examined: 0, grouped: 0, joined: 0, started: 0 } });
    expect(items.map((i) => i.clusterId)).toEqual(before);
  });

  it("refuses to start again within ten minutes", async () => {
    const { store, runs } = memory(filler(), new Date(NOW - 60000).toISOString());
    expect((await runGroup(store, counter(), NOW)).status).toBe("too-soon");
    expect(runs).toHaveLength(0);
  });

  it("records a failed run and passes the error on", async () => {
    const { store, runs } = memory(filler());
    store.saveGroups = async () => {
      throw new Error("save broke");
    };
    await expect(runGroup(store, counter(), NOW)).rejects.toThrow("save broke");
    expect(runs[0]).toMatchObject({ status: "failed", detail: { error: "save broke", usd: 0 } });
  });
});
