import { describe, expect, it } from "vitest";
import { site } from "@/config/site";
import { sampleStories } from "@/lib/content/samples";
import type { Story } from "@/lib/content/types";
import { indexable, newsSitemap, rssFeed, storyJsonLd } from "@/lib/seo";

const sample = sampleStories[0] as Story;
const real: Story = { ...sample, slug: "a-real-story", headline: 'Prices rise 5% & "more" <soon>', isSample: false, noindex: false };

describe("search engine output", () => {
  it("never treats a sample as indexable", () => {
    expect(sampleStories.some(indexable)).toBe(false);
    expect(indexable(real)).toBe(true);
    expect(indexable({ ...real, noindex: true })).toBe(false);
  });
  it("leaves samples out of the feed and escapes text", () => {
    const xml = rssFeed([sample, real]);
    expect(xml).not.toContain(sample.slug);
    expect(xml).toContain(`${site.url}/${real.category}/a-real-story`);
    expect(xml).toContain("Prices rise 5% &amp; &quot;more&quot; &lt;soon&gt;");
    expect(xml.startsWith('<?xml version="1.0"')).toBe(true);
  });
  it("lists only the last two days in the news sitemap", () => {
    const now = new Date(new Date(real.publishedAt).getTime() + 60 * 60 * 1000);
    expect(newsSitemap([sample, real], now)).toContain("a-real-story");
    expect(newsSitemap([sample, real], now)).not.toContain(sample.slug);
    const later = new Date(now.getTime() + 72 * 60 * 60 * 1000);
    expect(newsSitemap([real], later)).not.toContain("a-real-story");
  });
  it("describes a story as a news article by the publication", () => {
    const data = storyJsonLd(real) as { "@type": string; headline: string; datePublished: string; citation: string[]; author: { "@type": string; name: string } };
    expect(data["@type"]).toBe("NewsArticle");
    expect(data.headline).toBe(real.headline);
    expect(data.author.name).toBe(site.name);
    expect(data.author["@type"]).toBe("Organization");
    expect(data.datePublished).toBe(real.publishedAt);
    expect(data.citation).toEqual(real.sources.map((s) => s.url));
  });
});
