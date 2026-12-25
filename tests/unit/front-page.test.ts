import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ cacheLife: () => {}, cacheTag: () => {} }));

import { pickByCategory, pickTop, storyLinks } from "@/lib/headlines";
import { LIBRARY, photoFor } from "@/lib/photos";

const now = Date.parse("2026-12-23T20:00:00Z");
const item = (headline: string, url: string, name: string, tier: number, at: string, status = "active") => ({
  headline,
  url,
  published_at: at,
  created_at: at,
  sources: { name, tier, status },
});

describe("top headlines", () => {
  it("orders story groups by score and shows the press headline", () => {
    const top = pickTop(
      [
        { score: 40, items: [item("Low", "https://a.example/1", "Outlet A", 2, "2026-12-23T10:00:00Z")] },
        {
          score: 72,
          items: [
            item("Introducing the model on our cloud", "https://b.example/1", "Company", 1, "2026-12-23T12:00:00Z"),
            item("Company releases new model", "https://c.example/1", "Outlet C", 2, "2026-12-23T11:00:00Z"),
          ],
        },
      ],
      now,
      5,
    );
    expect(top.map((t) => t.headline)).toEqual(["Company releases new model", "Low"]);
    expect(top[0]?.source).toBe("Outlet C");
  });

  it("drops old groups, paused sources and links that are not https", () => {
    const top = pickTop(
      [
        { score: 90, items: [item("Old", "https://a.example/1", "A", 2, "2026-12-10T10:00:00Z")] },
        { score: 80, items: [item("Paused", "https://a.example/2", "A", 2, "2026-12-23T10:00:00Z", "paused")] },
        { score: 70, items: [item("Plain", "http://a.example/3", "A", 2, "2026-12-23T10:00:00Z")] },
        { score: 60, items: null },
      ],
      now,
      5,
    );
    expect(top).toEqual([]);
  });
});

describe("photos for headlines", () => {
  it("matches a photo to the topic", () => {
    expect(photoFor("Senate passes new chip export controls", new Set()).src).toBe("/photos/s17.jpg");
  });

  it("does not repeat a photo until every one has been used", () => {
    const used = new Set<string>();
    const picks = LIBRARY.map((_, index) => photoFor(`Headline number ${index}`, used).src);
    expect(new Set(picks).size).toBe(LIBRARY.length);
    expect(photoFor("One more", used).src).toMatch(/^\/photos\/s\d\d\.jpg$/);
  });

  it("every photo has alt text", () => {
    for (const photo of LIBRARY) expect(photo.alt.length).toBeGreaterThan(10);
  });
});

describe("news by category", () => {
  it("files each story group under its category, best score first", () => {
    const at = "2026-12-23T10:00:00Z";
    const news = pickByCategory(
      [
        { category: "agents", score: 40, items: [item("Second", "https://a.example/1", "A", 2, at)] },
        { category: "agents", score: 55, items: [item("First", "https://a.example/2", "A", 2, at)] },
        { category: "tech", score: 30, items: [item("Chips", "https://a.example/3", "A", 2, at)] },
        { category: null, score: 90, items: [item("Unfiled", "https://a.example/4", "A", 2, at)] },
      ],
      now,
      5,
    );
    expect(Object.keys(news).sort()).toEqual(["agents", "tech"]);
    expect(news.agents?.map((n) => n.headline)).toEqual(["First", "Second"]);
  });
});

describe("storyLinks", () => {
  it("maps each outlet article to our own story about it", () => {
    const links = storyLinks([
      { slug: "meta-agents-talk", category: "models-tools", clusters: { items: [{ url: "https://a.example/1" }, { url: "https://b.example/2" }] } },
      { slug: "no-group", category: "agents", clusters: null },
    ]);
    expect(links).toEqual({ "https://a.example/1": "/models-tools/meta-agents-talk", "https://b.example/2": "/models-tools/meta-agents-talk" });
  });
});
