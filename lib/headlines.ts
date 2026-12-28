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
  // A short teaser from the outlet's own feed. Never the article itself.
  summary?: string;
  // The address of our own story about this, when we have published one.
  storyPath?: string;
};

const EXCERPT_CHARS = 150;

// The start of a feed summary, cut at a word and kept short, as plain text.
export function excerpt(summary: string | null | undefined): string | undefined {
  const text = tidy((summary ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " "));
  if (text.length < 40) return undefined;
  if (text.length <= EXCERPT_CHARS) return text;
  return `${text.slice(0, EXCERPT_CHARS).replace(/\s+\S*$/, "").replace(/[.,;:!?-]+$/, "")}...`;
}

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
  const pattern = (list: string[], flags: string) => new RegExp(`(^|[^A-Za-z0-9])(${list.map(escape).join("|")})([^A-Za-z0-9]|$)`, flags);
  const words = match.keywords ? pattern(match.keywords, "exact" in match && match.exact ? "" : "i") : null;
  if ("sources" in match) {
    const feeds = new Set(match.sources);
    const out = match.exclude?.length ? pattern(match.exclude, "i") : null;
    return pool
      .filter((item) => feeds.has(item.source) || (words?.test(item.headline) ?? false))
      .filter((item) => !out || !out.test(item.headline))
      .slice(0, limit);
  }
  return pool
    .filter((item) => !("tier" in match) || item.tier === match.tier)
    .filter((item) => !words || words.test(item.headline))
    .slice(0, limit);
}

// Words that mark a headline as AI news with little room for doubt.
const CLEAR_AI = /(^|[^A-Za-z0-9])(AI|A\.I\.|artificial intelligence|machine learning|LLMs?|chatbots?|OpenAI|ChatGPT|Anthropic|Claude|Gemini|Copilot|Nvidia|DeepMind)([^A-Za-z0-9]|$)/;

// The front page feed: everything from the AI feeds, and only the clear AI
// headlines from outlets that cover more than AI.
export function aiNewsOnly(pool: Headline[], general: ReadonlySet<string>): Headline[] {
  return pool.filter((item) => !general.has(item.source) || CLEAR_AI.test(item.headline));
}

// The headlines that fit any one of several matches, newest first.
export function headlinesForAny(pool: Headline[], matches: Section["match"][], limit = 18): Headline[] {
  const keep = new Set(matches.flatMap((match) => headlinesFor(pool, { match }, pool.length).map((item) => item.url)));
  return pool.filter((item) => keep.has(item.url)).slice(0, limit);
}

// What the collect job has saved. Empty when there is no database or nothing saved yet.
async function savedPool(now: number): Promise<Headline[]> {
  const db = serviceClient();
  if (!db) return [];
  try {
    const rows = await loadSavedHeadlines(db, new Date(now - SAVED_AGE_MS).toISOString());
    return poolHeadlines([rows.map((row) => ({ ...row, headline: tidy(row.headline), summary: excerpt(row.summary) }))], now, SAVED_AGE_MS);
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
                  summary: excerpt(item.summary),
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

// The day's top news: one headline per scored story group, best score first.
// Falls back to the newest headlines when nothing has been scored yet.
export type TopHeadline = Headline & { score: number };

type TopRow = {
  score: number | null;
  items: { headline: string; url: string; published_at: string | null; created_at: string; sources: { name: string; tier: number; status: string } | { name: string; tier: number; status: string }[] | null }[] | null;
};

export function pickTop(rows: TopRow[], now: number, limit: number, maxAgeMs: number = TOP_AGE_MS): TopHeadline[] {
  const result: TopHeadline[] = [];
  for (const row of rows) {
    const items = (row.items ?? []).flatMap((item) => {
      const source = Array.isArray(item.sources) ? item.sources[0] : item.sources;
      if (!source || source.status !== "active" || !item.url.startsWith("https://")) return [];
      return [{ headline: tidy(item.headline), url: item.url, source: source.name, tier: source.tier as 1 | 2 | 3, publishedAt: new Date(item.published_at ?? item.created_at).toISOString() }];
    });
    // Press headlines read better than a company's own announcement title.
    const best = items.sort((a, b) => (a.tier === 2 ? 0 : 1) - (b.tier === 2 ? 0 : 1) || b.publishedAt.localeCompare(a.publishedAt))[0];
    if (!best || now - Date.parse(best.publishedAt) > maxAgeMs) continue;
    result.push({ ...best, score: row.score ?? 0 });
  }
  return result.sort((a, b) => b.score - a.score || b.publishedAt.localeCompare(a.publishedAt)).slice(0, limit);
}

// The front page shows the past day and a half. Older news is not news.
const TOP_AGE_MS = 36 * 60 * 60 * 1000;
// A category page may reach back further so it is never empty.
const CATEGORY_AGE_MS = 4 * 24 * 60 * 60 * 1000;

export async function getTopHeadlines(limit = 9): Promise<TopHeadline[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(HEADLINES_TAG);
  const now = Date.now();
  const db = serviceClient();
  if (db) {
    try {
      const { data, error } = await db
        .from("clusters")
        .select("score, items(headline, url, published_at, created_at, sources(name, tier, status))")
        .gte("score", 30)
        .gte("updated_at", new Date(now - TOP_AGE_MS).toISOString())
        .order("score", { ascending: false })
        .limit(60);
      const top = error ? [] : pickTop((data ?? []) as TopRow[], now, limit);
      if (top.length >= limit) return top;
      // Fill the rest with the newest headlines, so the page is never stale.
      const seen = new Set(top.map((item) => item.url));
      const newest = (await getHeadlines()).filter((item) => !seen.has(item.url)).map((item) => ({ ...item, score: 0 }));
      return [...top, ...newest].slice(0, limit);
    } catch {
      // Fall through to the newest headlines.
    }
  }
  return (await getHeadlines()).slice(0, limit).map((item) => ({ ...item, score: 0 }));
}

// The news in each story category, best score first, one headline per story
// group. The score job files each group under a category.
export type CategoryRow = TopRow & { category: string | null };

export function pickByCategory(rows: CategoryRow[], now: number, perCategory: number): Record<string, TopHeadline[]> {
  const groups = new Map<string, CategoryRow[]>();
  for (const row of rows) if (row.category) groups.set(row.category, [...(groups.get(row.category) ?? []), row]);
  const day = (item: TopHeadline) => Math.floor((now - Date.parse(item.publishedAt)) / 86_400_000);
  return Object.fromEntries(
    [...groups].map(([category, list]) => [category, pickTop(list, now, list.length, CATEGORY_AGE_MS).sort((a, b) => day(a) - day(b) || b.score - a.score).slice(0, perCategory)]),
  );
}

export async function getCategoryHeadlines(perCategory = 12): Promise<Record<string, TopHeadline[]>> {
  "use cache";
  cacheLife("minutes");
  cacheTag(HEADLINES_TAG);
  const now = Date.now();
  const db = serviceClient();
  if (!db) return {};
  try {
    const { data, error } = await db
      .from("clusters")
      .select("category, score, items(headline, url, published_at, created_at, sources(name, tier, status))")
      .not("category", "is", null)
      .gte("score", 15)
      .gte("updated_at", new Date(now - CATEGORY_AGE_MS).toISOString())
      .order("score", { ascending: false })
      .limit(300);
    return error ? {} : pickByCategory((data ?? []) as CategoryRow[], now, perCategory);
  } catch {
    return {};
  }
}

type StoryLinkRow = { slug: string; category: string; clusters: { items: { url: string }[] | null } | { items: { url: string }[] | null }[] | null };

// Which outlet articles we have written up ourselves: the article address, then our story's address.
export function storyLinks(rows: StoryLinkRow[]): Record<string, string> {
  const links: Record<string, string> = {};
  for (const row of rows) {
    const cluster = Array.isArray(row.clusters) ? row.clusters[0] : row.clusters;
    for (const item of cluster?.items ?? []) links[item.url] = `/${row.category}/${row.slug}`;
  }
  return links;
}

export async function getStoryLinks(): Promise<Record<string, string>> {
  "use cache";
  cacheLife("minutes");
  cacheTag(HEADLINES_TAG);
  const db = serviceClient();
  if (!db) return {};
  try {
    const { data, error } = await db
      .from("stories")
      .select("slug, category, clusters(items(url))")
      .eq("status", "published")
      .eq("is_sample", false)
      .not("cluster_id", "is", null)
      .order("published_at", { ascending: false })
      .limit(300);
    return error ? {} : storyLinks((data ?? []) as StoryLinkRow[]);
  } catch {
    return {};
  }
}
