import { describe, expect, it } from "vitest";
import { ago, sharedGroups, sortForHealth, sourceState, type SourceRow } from "@/lib/health";

const NOW = Date.parse("2026-12-23T12:00:00Z");
const HOUR = 60 * 60 * 1000;

function row(over: Partial<SourceRow> = {}): SourceRow {
  return {
    id: "1",
    name: "Example",
    tier: 1,
    kind: "official",
    status: "active",
    lastSuccessAt: new Date(NOW - HOUR).toISOString(),
    failureCount: 0,
    itemsDay: 2,
    itemsWeek: 9,
    newestItemAt: new Date(NOW - 2 * HOUR).toISOString(),
    ...over,
  };
}

describe("sourceState", () => {
  it("calls a source that reads and sends items healthy", () => {
    expect(sourceState(row(), NOW)).toBe("healthy");
  });
  it("calls three failed reads in a row failing", () => {
    expect(sourceState(row({ failureCount: 3 }), NOW)).toBe("failing");
    expect(sourceState(row({ failureCount: 2 }), NOW)).toBe("healthy");
  });
  it("calls a source with no good read in six hours stale, or failing if reads are failing", () => {
    expect(sourceState(row({ lastSuccessAt: new Date(NOW - 7 * HOUR).toISOString() }), NOW)).toBe("stale");
    expect(sourceState(row({ lastSuccessAt: null }), NOW)).toBe("stale");
    expect(sourceState(row({ lastSuccessAt: null, failureCount: 1 }), NOW)).toBe("failing");
  });
  it("calls a source with nothing new this week quiet", () => {
    expect(sourceState(row({ itemsDay: 0, itemsWeek: 0 }), NOW)).toBe("quiet");
  });
  it("does not judge sources that are not switched on", () => {
    expect(sourceState(row({ status: "candidate", lastSuccessAt: null }), NOW)).toBe("waiting");
    expect(sourceState(row({ status: "paused", failureCount: 9 }), NOW)).toBe("paused");
    expect(sourceState(row({ status: "removed" }), NOW)).toBe("paused");
  });
});

describe("sortForHealth", () => {
  it("lists trouble first", () => {
    const sorted = sortForHealth([row({ id: "a", name: "Fine" }), row({ id: "b", name: "Broken", failureCount: 5 }), row({ id: "c", name: "Idle", status: "candidate" })], NOW);
    expect(sorted.map((r) => r.name)).toEqual(["Broken", "Fine", "Idle"]);
  });
});

describe("ago", () => {
  it("reads times in plain words", () => {
    expect(ago(null, NOW)).toBe("never");
    expect(ago(new Date(NOW - 20000).toISOString(), NOW)).toBe("just now");
    expect(ago(new Date(NOW - 12 * 60000).toISOString(), NOW)).toBe("12 min ago");
    expect(ago(new Date(NOW - 5 * HOUR).toISOString(), NOW)).toBe("5 hr ago");
    expect(ago(new Date(NOW - 72 * HOUR).toISOString(), NOW)).toBe("3 days ago");
  });
});

describe("sharedGroups", () => {
  it("keeps only groups with two or more items, newest first", () => {
    const item = (clusterId: string, headline: string, publishedAt: string) => ({ clusterId, headline, url: `https://example.com/${headline}`, source: "S", publishedAt });
    const groups = sharedGroups(
      [item("a", "one", "2026-12-20T00:00:00Z"), item("a", "two", "2026-12-21T00:00:00Z"), item("b", "solo", "2026-12-23T00:00:00Z"), item("c", "x", "2026-12-22T00:00:00Z"), item("c", "y", "2026-12-22T01:00:00Z")],
      50,
    );
    expect(groups.map((g) => g.id)).toEqual(["c", "a"]);
    expect(groups[1]?.items.map((i) => i.headline)).toEqual(["one", "two"]);
  });
});
