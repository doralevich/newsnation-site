import { categoryBySlug, site } from "@/config/site";
import type { Story } from "@/lib/content/types";

export function absolute(path: string): string {
  return new URL(path, site.url).toString();
}

function path(story: Pick<Story, "category" | "slug">): string {
  return `/${story.category}/${story.slug}`;
}

export function indexable(story: Story): boolean {
  return !story.noindex && !story.isSample;
}

// schema.org markup for one story. The byline is the publication.
export function storyJsonLd(story: Story): Record<string, unknown> {
  const publisher = { "@type": "Organization", name: site.name, url: site.url };
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: story.headline,
    description: story.shortVersion,
    datePublished: story.publishedAt,
    dateModified: story.updatedAt,
    articleSection: categoryBySlug(story.category)?.name,
    mainEntityOfPage: absolute(path(story)),
    url: absolute(path(story)),
    image: [absolute(`${path(story)}/opengraph-image`)],
    author: publisher,
    publisher,
    isAccessibleForFree: true,
    citation: story.sources.map((s) => s.url),
  };
}

function esc(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

export function rssFeed(stories: Story[]): string {
  const items = stories
    .filter(indexable)
    .slice(0, 50)
    .map(
      (s) => `    <item>
      <title>${esc(s.headline)}</title>
      <link>${esc(absolute(path(s)))}</link>
      <guid isPermaLink="true">${esc(absolute(path(s)))}</guid>
      <pubDate>${new Date(s.publishedAt).toUTCString()}</pubDate>
      <category>${esc(categoryBySlug(s.category)?.name ?? s.category)}</category>
      <description>${esc(s.shortVersion)}</description>
    </item>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(site.name)}</title>
    <link>${esc(site.url)}</link>
    <description>${esc(site.tagline)}</description>
    <language>en-us</language>
    <atom:link href="${esc(absolute("/feed.xml"))}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}

// Google News sitemaps list stories from the last two days only.
export function newsSitemap(stories: Story[], now: Date): string {
  const cutoff = now.getTime() - 48 * 60 * 60 * 1000;
  const urls = stories
    .filter(indexable)
    .filter((s) => new Date(s.publishedAt).getTime() >= cutoff)
    .slice(0, 1000)
    .map(
      (s) => `  <url>
    <loc>${esc(absolute(path(s)))}</loc>
    <news:news>
      <news:publication>
        <news:name>${esc(site.name)}</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${new Date(s.publishedAt).toISOString()}</news:publication_date>
      <news:title>${esc(s.headline)}</news:title>
    </news:news>
  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls}
</urlset>
`;
}
