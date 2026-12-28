import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ cacheLife: () => undefined }));

import { groupBySlug, sectionGroups, sectionBySlug, sectionPath } from "@/config/sections";
import { site } from "@/config/site";
import {
  headlinesFor,
  poolHeadlines,
  tidy,
  type Headline,
} from "@/lib/headlines";

const NOW = Date.parse("2026-12-22T12:00:00Z");

function item(headline: string, extra: Partial<Headline> = {}): Headline {
  return {
    headline,
    url: `https://example.com/${encodeURIComponent(headline)}`,
    source: "Example",
    tier: 2,
    publishedAt: "2026-12-22T10:00:00.000Z",
    ...extra,
  };
}

describe("sections", () => {
  it("gives every section its own address that no category already uses", () => {
    const paths = sectionGroups.flatMap((group) =>
      group.sections.map((section) => sectionPath(group, section)),
    );
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toHaveLength(13);
    const categories = new Set<string>(site.categories.map((c) => c.slug));
    for (const group of sectionGroups)
      expect(categories.has(group.slug)).toBe(false);
  });

  it("finds a section by its group and slug", () => {
    expect(sectionBySlug("ai-for", "law-firms")?.name).toBe("AI for law firms");
    expect(sectionBySlug("companies", "law-firms")).toBeUndefined();
  });
});

describe("headlines for a section", () => {
  const pool = [
    item("Claude can now read spreadsheets"),
    item("A law firm tests an AI research tool"),
    item("Flawless victory for chip makers"),
    item("New model from a lab", { tier: 1 }),
  ];

  it("matches whole words, not parts of words", () => {
    const law = sectionBySlug("ai-for", "law-firms");
    expect(law && headlinesFor(pool, law).map((h) => h.headline)).toEqual([
      "A law firm tests an AI research tool",
    ]);
  });

  it("matches a company by its product names", () => {
    const section = sectionBySlug("companies", "anthropic");
    expect(section && headlinesFor(pool, section)).toHaveLength(1);
  });

  it("splits company news from press coverage by the kind of source", () => {
    const feed = groupBySlug("trending")!.feed!;
    const fresh = { match: feed[0]! };
    const hot = { match: feed[1]! };
    expect(fresh && headlinesFor(pool, fresh).map((h) => h.headline)).toEqual([
      "New model from a lab",
    ]);
    expect(hot && headlinesFor(pool, hot).map((h) => h.headline)).toEqual(["Claude can now read spreadsheets", "A law firm tests an AI research tool", "Flawless victory for chip makers"]);
  });

  it("respects the limit", () => {
    const hot = { match: groupBySlug("trending")!.feed![1]! };
    expect(hot && headlinesFor(pool, hot, 1)).toHaveLength(1);
  });

  it("keeps headlines that only share a loose word out of a section", () => {
    const loose = [
      item("Why your fine-tuning job takes longer than expected"),
      item("Scraping strains servers at a nonprofit"),
      item("A lawsuit over training data moves ahead"),
      item("Researchers say perplexity could put a speed limit on AI"),
      item("Congress weighs a trade truce"),
    ];
    for (const [group, slug] of [
      ["ai-for", "recruiters"],
      ["ai-for", "law-firms"],
      ["companies", "perplexity"],
    ] as const) {
      const section = sectionBySlug(group, slug);
      expect(section && headlinesFor(loose, section), slug).toEqual([]);
    }
    const hot = { match: groupBySlug("trending")!.feed![1]! };
    expect(hot && headlinesFor(loose, hot).map((h) => h.headline)).toEqual([
      "Researchers say perplexity could put a speed limit on AI",
    ]);
  });

  it("fills the Israel section by name only, and keeps the conflict out", () => {
    const section = sectionBySlug("trending", "israel-innovation");
    const mixed = [
      item("A startup raises a seed round", { source: "The Jerusalem Post Tech" }),
      item("An Israeli chip designer opens a lab"),
      item("Tel Aviv hosts a robotics fair"),
      item("Army tests a drone after a strike", { source: "The Jerusalem Post Tech" }),
      item("Israel and Gaza talks resume"),
      item("A chip designer opens a lab"),
    ];
    expect(section && headlinesFor(mixed, section).map((h) => h.headline)).toEqual([
      "An Israeli chip designer opens a lab",
      "Tel Aviv hosts a robotics fair",
    ]);
  });

  it("matches the company by its capitalized name", () => {
    const section = sectionBySlug("companies", "perplexity");
    expect(
      section &&
        headlinesFor(
          [item("Perplexity adds shopping to its answers")],
          section,
        ),
    ).toHaveLength(1);
  });
});

describe("the headline pool", () => {
  it("drops old items, unsafe links and repeats, newest first", () => {
    const pool = poolHeadlines(
      [
        [
          item("Old", { publishedAt: "2026-11-01T00:00:00.000Z" }),
          item("A", {
            url: "https://example.com/a",
            publishedAt: "2026-12-21T00:00:00.000Z",
          }),
        ],
        [
          item("A again", { url: "https://www.example.com/a?utm_source=x" }),
          item("Plain", { url: "http://example.com/plain" }),
          item("B", { url: "https://example.com/b" }),
        ],
      ],
      NOW,
    );
    expect(pool.map((h) => h.headline)).toEqual(["A again", "B"]);
  });

  it("turns long dashes in other outlets' headlines into hyphens", () => {
    expect(tidy("One \u2014 two")).toBe("One - two");
  });
});

describe("the front page feed", () => {
  it("keeps only clear AI headlines from outlets that cover more than AI", async () => {
    const { aiNewsOnly } = await import("@/lib/headlines");
    const general = new Set(["Insurance Journal"]);
    const mixed = [
      item("A new model ships", { source: "TechCrunch AI" }),
      item("Agents brace for a storm season", { source: "Insurance Journal" }),
      item("Insurers test AI for claims", { source: "Insurance Journal" }),
    ];
    expect(aiNewsOnly(mixed, general).map((h) => h.headline)).toEqual(["A new model ships", "Insurers test AI for claims"]);
  });
});
