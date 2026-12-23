import "server-only";
import { cacheLife } from "next/cache";
import { site } from "@/config/site";
import { launchSources } from "@/config/sources";
import { parseFeed } from "@/lib/collect/feed";
import { createFetcher } from "@/lib/collect/fetcher";
import { fingerprint } from "@/lib/collect/fingerprint";

// Recent headlines from the public feeds of AI companies and news outlets.
// Only the headline, link, source and date are kept, and every headline links
// to the original article. Feed text is untrusted and is shown as plain text.

export type Headline = { headline: string; url: string; source: string; publishedAt: string };

const PER_SOURCE = 3;
const TOTAL = 12;
const MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;

// Our pages use no long dashes, so the ones in other outlets' headlines become hyphens.
export function tidy(headline: string): string {
  return headline.replace(/\s*[\u2014\u2013]\s*/g, " - ").trim();
}

export function pickHeadlines(bySource: Headline[][], now: number): Headline[] {
  const seen = new Set<string>();
  return bySource
    .flatMap((items) =>
      items
        .filter((item) => item.url.startsWith("https://"))
        .filter((item) => {
          const age = now - Date.parse(item.publishedAt);
          return age > -3600000 && age < MAX_AGE_MS;
        })
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
        .slice(0, PER_SOURCE),
    )
    .filter((item) => {
      const print = fingerprint(item.url);
      if (seen.has(print)) return false;
      seen.add(print);
      return true;
    })
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, TOTAL);
}

export async function getHeadlines(): Promise<Headline[]> {
  "use cache";
  cacheLife("minutes");
  const fetcher = createFetcher({ agentName: site.crawler.name, contactUrl: `${site.url}${site.crawler.contactPath}`, timeoutMs: 6000, minGapMs: 250 });
  const feeds = launchSources.filter((source) => source.tier <= 2);
  const bySource = await Promise.all(
    feeds.map(async (source): Promise<Headline[]> => {
      try {
        const items = parseFeed(await fetcher.get(source.feedUrl), source.feedUrl);
        return items.flatMap((item) => (item.publishedAt ? [{ headline: tidy(item.headline), url: item.url, source: source.name, publishedAt: item.publishedAt }] : []));
      } catch {
        return [];
      }
    }),
  );
  return pickHeadlines(bySource, Date.now());
}
