import { describe, expect, it } from "vitest";
import { sharedRun } from "@/lib/newsroom/checks";
import { linksFrom } from "@/lib/newsroom/page";
import { officialLinks, readSources } from "@/lib/newsroom/sources";
import type { Cluster } from "@/lib/newsroom/types";

const PAGE = "https://press.example/2026/devin-on-iphone";
const LONG = "The company said the agent now runs on phones and tablets. ".repeat(20);

describe("finding the announcement a press report links to", () => {
  it("reads the links on a page", () => {
    const html = '<p><a href="https://cognition.ai/blog/devin-mobile">post</a> <a href="/tag/ai">tag</a> <a href="http://old.example/x">old</a> <a href="#top">top</a></p>';
    expect(linksFrom(html, PAGE)).toEqual(["https://cognition.ai/blog/devin-mobile", "https://press.example/tag/ai"]);
  });

  it("keeps a link to the company named in the headline", () => {
    const links = ["https://press.example/tag/ai", "https://twitter.com/cognition", "https://cognition.ai/", "https://cognition.ai/blog/devin-mobile", "https://other.example/story"];
    expect(officialLinks("Cognition puts its Devin coding agent on iPhone and iPad", PAGE, links)).toEqual(["https://cognition.ai/blog/devin-mobile"]);
  });

  it("matches a company name of several words and a listed newsroom", () => {
    expect(officialLinks("Palo Alto Networks to buy Terra Security", PAGE, ["https://www.paloaltonetworks.com/company/press/2026/terra"])).toHaveLength(1);
    expect(officialLinks("Meta says its smart glasses hide faces", PAGE, ["https://about.fb.com/news/2026/12/glasses/"])).toHaveLength(1);
    expect(officialLinks("A new phone ships today", PAGE, ["https://phone.example/buy"])).toHaveLength(0);
  });

  it("adds the announcement when a group has one press report", async () => {
    const cluster = { id: "c1", category: "models-tools", score: 60, items: [{ headline: "Cognition puts its Devin coding agent on iPhone and iPad", url: PAGE, source: "Press Daily", kind: "press", tier: 2, publishedAt: "2026-12-23T00:00:00.000Z", summary: "" }] } as unknown as Cluster;
    const pages: Record<string, string> = {
      [PAGE]: `<article><p>${LONG}</p><a href="https://cognition.ai/blog/devin-mobile">the post</a></article>`,
      "https://cognition.ai/blog/devin-mobile": `<article><p>${LONG}</p></article>`,
    };
    const fetcher = { userAgent: "test", get: async (url: string) => pages[url] ?? Promise.reject(new Error("missing")) };
    const sources = await readSources(cluster, fetcher);
    expect(sources.map((s) => [s.outlet, s.kind])).toEqual([["Press Daily", "press"], ["cognition.ai", "official"]]);
  });
});

describe("the copying note", () => {
  it("names the words that match", () => {
    const source = "Customers on annual contracts keep the old price until their renewal date arrives next year.";
    const run = sharedRun("We learned that customers on annual contracts keep the old price until their renewal date arrives.", [source]);
    expect(run.length).toBeGreaterThanOrEqual(8);
    expect(run.words).toContain("annual contracts keep the old price");
  });

  it("lists every separate run, longest first", () => {
    const source = "Customers on annual contracts keep the old price until their renewal date arrives next year. The company has more than ninety thousand business customers in forty countries around the world today.";
    const run = sharedRun("Customers on annual contracts keep the old price until their renewal date. In other news, the company has more than ninety thousand business customers in forty countries, it says.", [source]);
    expect(run.all).toHaveLength(2);
    expect(run.all[0]).toBe(run.words);
    expect(run.all.join(" ")).toContain("ninety thousand business customers");
  });
});
