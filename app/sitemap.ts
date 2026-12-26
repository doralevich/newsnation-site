import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getSnapshot, storyPath } from "@/lib/content";
import { absolute, indexable } from "@/lib/seo";

// Rebuilt at least hourly so new stories are listed.
export const revalidate = 3600;

// Sample and thin pages are left out. They are also marked noindex on the page.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const snapshot = await getSnapshot();
  const fixed = [
    "/",
    ...site.categories.map((c) => `/${c.slug}`),
    ...site.trustPages.map((p) => `/${p.slug}`),
  ];
  return [
    ...fixed.map((path) => ({ url: absolute(path) })),
    ...snapshot.stories.filter(indexable).map((s) => ({ url: absolute(storyPath(s)), lastModified: s.updatedAt })),
  ];
}
