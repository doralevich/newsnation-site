import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getSnapshot, storyPath } from "@/lib/content";
import { absolute, indexable } from "@/lib/seo";

// Sample and thin pages are left out. They are also marked noindex on the page.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const snapshot = await getSnapshot();
  const fixed = [
    "/",
    "/edition",
    "/resources/glossary",
    ...site.categories.map((c) => `/${c.slug}`),
    ...site.trustPages.map((p) => `/${p.slug}`),
  ];
  if (!snapshot.tools.some((t) => t.isSample)) fixed.push("/resources/tools");
  if (!snapshot.prices.some((p) => p.isSample)) fixed.push("/resources/prices");
  return [
    ...fixed.map((path) => ({ url: absolute(path) })),
    ...snapshot.editions.filter((e) => !e.isSample).map((e) => ({ url: absolute(`/edition/${e.date}`) })),
    ...snapshot.stories.filter(indexable).map((s) => ({ url: absolute(storyPath(s)), lastModified: s.updatedAt })),
  ];
}
