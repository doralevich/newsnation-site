import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SponsorCard, SponsorStrip } from "@/components/sponsor";
import { site, sponsorHref, storyCategories } from "@/config/site";
import { sampleStories } from "@/lib/content/samples";
import { contrast } from "@/lib/contrast";
import { COVER, estimateWidth, layoutHeadline } from "@/lib/cover";

describe("color contrast", () => {
  const light = site.colors;
  const dark = site.colors.dark;
  const pairs: [string, string, string][] = [
    ["text on background", light.text, light.background],
    ["text on alt background", light.text, light.backgroundAlt],
    ["muted text on background", light.textMuted, light.background],
    ["muted text on alt background", light.textMuted, light.backgroundAlt],
    ["primary on background", light.primary, light.background],
    ["primary on alt background", light.primary, light.backgroundAlt],
    ["button text on primary", light.background, light.primary],
    ["dark text on background", dark.text, dark.background],
    ["dark text on alt background", dark.text, dark.backgroundAlt],
    ["dark muted text on background", dark.textMuted, dark.background],
    ["dark muted text on alt background", dark.textMuted, dark.backgroundAlt],
    ["dark primary on background", dark.primary, dark.background],
    ["dark button text on primary", dark.background, dark.primary],
    ["inverted band text", light.background, light.text],
  ];
  it.each(pairs)("%s meets AA", (_name, a, b) => {
    expect(contrast(a, b)).toBeGreaterThanOrEqual(4.5);
  });
  it("every category label meets AA in both themes", () => {
    for (const c of site.categories) {
      expect(contrast(c.color, light.background), c.slug).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.color, light.backgroundAlt), c.slug).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.colorDark, dark.background), c.slug).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.colorDark, dark.backgroundAlt), c.slug).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("social card headlines", () => {
  const box = COVER.width - COVER.padding * 2;
  const headlines = [
    ...sampleStories.map((s) => s.headline),
    "Short",
    "A very long headline that keeps going well past the point where any sensible editor would have stopped typing and gone home",
    "Supercalifragilisticexpialidocious pneumonoultramicroscopicsilicovolcanoconiosis",
  ];
  it("has at least 20 headlines to test", () => {
    expect(sampleStories.length).toBeGreaterThanOrEqual(20);
  });
  it.each(headlines)("fits: %s", (headline) => {
    const layout = layoutHeadline(headline);
    expect(layout.lines.length).toBeGreaterThan(0);
    expect(layout.lines.length).toBeLessThanOrEqual(4);
    for (const line of layout.lines) expect(estimateWidth(line, layout.fontSize)).toBeLessThanOrEqual(box);
    expect(layout.lines.length * layout.lineHeight).toBeLessThanOrEqual(COVER.height - COVER.padding * 2 - 60);
  });
});

describe("sponsor markup", () => {
  it("labels every card and marks its link as sponsored with tracking tags", () => {
    for (const sponsor of site.sponsors) {
      const html = renderToStaticMarkup(<SponsorCard sponsor={sponsor} placement="story" />);
      expect(html.indexOf("Advertisement")).toBeGreaterThan(-1);
      expect(html.indexOf("Advertisement")).toBeLessThan(html.indexOf(sponsor.ad.headline));
      expect(html).toContain('rel="sponsored noopener"');
      expect(html).toContain("utm_source=");
      expect(html).toContain("utm_medium=sponsor");
      expect(html).toContain("utm_campaign=story");
    }
  });
  it("marks every strip link as sponsored", () => {
    const html = renderToStaticMarkup(<SponsorStrip />);
    const links = html.match(/<a [^>]+>/g) ?? [];
    expect(links.length).toBe(site.sponsors.length);
    for (const link of links) {
      expect(link).toContain('rel="sponsored noopener"');
      expect(link).toContain("utm_campaign=footer");
    }
  });
  it("keeps existing query strings when adding tags", () => {
    const url = new URL(sponsorHref("https://example.com/page?ref=1", "home"));
    expect(url.searchParams.get("ref")).toBe("1");
    expect(url.searchParams.get("utm_campaign")).toBe("home");
  });
});

describe("sample content", () => {
  it("covers every story category", () => {
    for (const c of storyCategories()) expect(sampleStories.some((s) => s.category === c.slug), c.slug).toBe(true);
  });
});

describe("story photographs", () => {
  it("gives every sample story a photograph with a description and a credit", () => {
    for (const story of sampleStories) {
      expect(story.image, story.slug).not.toBeNull();
      expect(story.image?.alt.length, story.slug).toBeGreaterThan(10);
      expect(story.image?.credit.length, story.slug).toBeGreaterThan(0);
    }
  });

  it("uses a different photograph for every sample story", () => {
    const files = sampleStories.map((story) => story.image?.src);
    expect(new Set(files).size).toBe(files.length);
  });
});
