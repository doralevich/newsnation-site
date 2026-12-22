import { describe, expect, it } from "vitest";
import { allHeldEntities, categoryBySlug, site } from "@/config/site";

describe("site config", () => {
  it("has the nine categories with unique slugs", () => {
    const slugs = site.categories.map((c) => c.slug);
    expect(slugs).toHaveLength(9);
    expect(new Set(slugs).size).toBe(9);
    expect(categoryBySlug("worth-ignoring")?.name).toBe("Worth Ignoring");
  });
  it("uses a different model to check than to write", () => {
    expect(site.models.check).not.toBe(site.models.write);
  });
  it("has score weights that add up to 100", () => {
    const total = Object.values(site.limits.scoreWeights).reduce((a, b) => a + b, 0);
    expect(total).toBe(100);
  });
  it("always holds stories about the sponsors", () => {
    for (const sponsor of site.sponsors) expect(allHeldEntities()).toContain(sponsor.name);
  });
  it("keeps the cost alert below the hard cap", () => {
    expect(site.limits.monthlyCostAlertUsd).toBeLessThan(site.limits.monthlyCostCapUsd);
  });
});
