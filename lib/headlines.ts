import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { site } from "@/config/site";
import type { Section } from "@/config/sections";
import { launchSources } from "@/config/sources";
import { loadSavedHeadlines } from "@/lib/collect/db-store";
import { parseFeed } from "@/lib/collect/feed";
import { createFetcher } from "@/lib/collect/fetcher";
import { fingerprint } from "@/lib/collect/fingerprint";
import { serviceClient } from "@/lib/supabase/server";

// Recent headlines from the public feeds of AI companies and news outlets.
// Only the headline, link, source and date are kept, and every headline links
// to the original article. Feed text is untrusted and is shown as plain text.

export type Headline = {
  headline: string;
  url: string;
  source: string;
  tier: 1 | 2 | 3;
  publishedAt: string;
};

const PER_SOURCE = 3;
const TOTAL = 12;
const MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;
// Saved items reach back further than a live feed does.
const SAVED_AGE_MS = 90 * 24 * 60 * 60 * 1000;

export const HEADLINES_TAG = "headlines";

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

// Every recent item from the feeds, newest first, with repeats removed.
export function poolHeadlines(
  bySource: Headline[][],
  now: number,
  maxAgeMs: number = MAX_AGE_MS,
): Headline[] {
  const seen = new Set<string>();
  return bySource
    .flat()
    .filter((item) => item.url.startsWith("https://"))
    .filter((item) => {
      const age = now - Date.parse(item.publishedAt);
      return age > -3600000 && age < maxAgeMs;
    })
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .filter((item) => {
      const print = fingerprint(item.url);
      if (seen.has(print)) return false;
      seen.add(print);
      return true;
    });
}

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// The headlines that belong in a section, newest first.
export function headlinesFor(
  pool: Headline[],
  section: Pick<Section, "match">,
  limit = 18,
): Headline[] {
  const match = section.match;
  const words = match.keywords
    ? new RegExp(
        `(^|[^A-Za-z0-9])(${match.keywords.map(escape).join("|")})([^A-Za-z0-9]|$)`,
        "exact" in match && match.exact ? "" : "i",
      )
    : null;
  return pool
    .filter((item) => !("tier" in match) || item.tier === match.tier)
    .filter((item) => !words || words.test(item.headline))
    .slice(0, limit);
}

// What the collect job has saved. Empty when there is no database or nothing saved yet.
async function savedPool(now: number): Promise<Headline[]> {
  const db = serviceClient();
  if (!db) return [];
  try {
    const rows = await loadSavedHeadlines(db, new Date(now - SAVED_AGE_MS).toISOString());
    return poolHeadlines([rows.map((row) => ({ ...row, headline: tidy(row.headline) }))], now, SAVED_AGE_MS);
  } catch {
    return [];
  }
}

export async function getHeadlinePool(): Promise<Headline[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(HEADLINES_TAG);
  const saved = await savedPool(Date.now());
  if (saved.length > 0) return saved;
  // Nothing saved yet: read the feeds directly.
  const fetcher = createFetcher({
    agentName: site.crawler.name,
    contactUrl: `${site.url}${site.crawler.contactPath}`,
    timeoutMs: 6000,
    minGapMs: 250,
  });
  const feeds = launchSources.filter((source) => source.tier <= 2);
  const bySource = await Promise.all(
    feeds.map(async (source): Promise<Headline[]> => {
      try {
        const items = parseFeed(
          await fetcher.get(source.feedUrl),
          source.feedUrl,
        );
        return items.flatMap((item) =>
          item.publishedAt
            ? [
                {
                  headline: tidy(item.headline),
                  url: item.url,
                  source: source.name,
                  tier: source.tier,
                  publishedAt: item.publishedAt,
                },
              ]
            : [],
        );
      } catch {
        return [];
      }
    }),
  );
  return poolHeadlines(bySource, Date.now());
}

// The home page mix: a few from each source, so no one outlet fills the list.
export async function getHeadlines(): Promise<Headline[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(HEADLINES_TAG);
  const pool = await getHeadlinePool();
  const bySource = new Map<string, Headline[]>();
  for (const item of pool)
    bySource.set(item.source, [...(bySource.get(item.source) ?? []), item]);
  return pickHeadlines([...bySource.values()], Date.now());
}
