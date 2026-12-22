import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/supabase/env";
import type { Correction, Edition, Price, Snapshot, Source, Story, Term, Tool, Topic } from "./types";

// Reads with the publishable key and no session, so row level security limits
// every query to published rows.
export function publicClient(): SupabaseClient | null {
  const env = supabaseEnv();
  if (!env) return null;
  return createClient(env.url, env.publishableKey, { auth: { persistSession: false } });
}

const STORY_COLUMNS =
  "id, slug, category, headline, short_version, what_changed, does_it_matter, what_to_do, sources, image_url, image_alt, image_credit, is_sample, noindex, reviewed_by, published_at, updated_at, story_topics(topics(slug)), corrections(note, reason, corrected_at)";

type StoryRow = {
  id: string;
  slug: string;
  category: string;
  headline: string;
  short_version: string;
  what_changed: string;
  does_it_matter: string;
  what_to_do: string;
  sources: Source[] | null;
  image_url: string | null;
  image_alt: string | null;
  image_credit: string | null;
  is_sample: boolean;
  noindex: boolean;
  reviewed_by: string | null;
  published_at: string | null;
  updated_at: string;
  story_topics: { topics: { slug: string } | { slug: string }[] | null }[] | null;
  corrections: { note: string; reason: string | null; corrected_at: string }[] | null;
};

function toStory(row: StoryRow): Story {
  const topics = (row.story_topics ?? []).flatMap((link) => {
    const t = link.topics;
    if (!t) return [];
    return Array.isArray(t) ? t.map((x) => x.slug) : [t.slug];
  });
  const corrections: Correction[] = (row.corrections ?? []).map((c) => ({
    note: c.note,
    reason: c.reason,
    correctedAt: c.corrected_at,
  }));
  return {
    slug: row.slug,
    category: row.category,
    headline: row.headline,
    shortVersion: row.short_version,
    whatChanged: row.what_changed,
    doesItMatter: row.does_it_matter,
    whatToDo: row.what_to_do,
    sources: row.sources ?? [],
    image: row.image_url ? { src: row.image_url, alt: row.image_alt ?? "", credit: row.image_credit ?? "" } : null,
    isSample: row.is_sample,
    noindex: row.noindex || row.is_sample,
    reviewedBy: row.reviewed_by,
    publishedAt: row.published_at ?? row.updated_at,
    updatedAt: row.updated_at,
    topics,
    corrections,
  };
}

function check<T>(label: string, result: { data: T | null; error: { message: string } | null }): T {
  if (result.error || result.data === null) {
    throw new Error(`Could not load ${label}: ${result.error?.message ?? "no data"}`);
  }
  return result.data;
}

export async function loadSnapshotFromDb(db: SupabaseClient): Promise<Snapshot> {
  const [storyRows, topicRows, editionRows, toolRows, priceRows, termRows] = await Promise.all([
    db.from("stories").select(STORY_COLUMNS).eq("status", "published").order("published_at", { ascending: false }).limit(200),
    db.from("topics").select("slug, name, summary, noindex, is_sample").eq("published", true).order("name"),
    db.from("editions").select("id, edition_date, title, intro, story_ids, is_sample").eq("status", "published").order("edition_date", { ascending: false }).limit(60),
    db.from("tools").select("slug, name, what_it_does, who_it_suits, price_note, url, last_checked_at, is_sample").eq("published", true).order("name"),
    db.from("prices").select("vendor, plan, unit, amount_usd, source_url, effective_from, effective_to, last_checked_at, is_sample").eq("published", true).order("vendor").order("plan").order("effective_from", { ascending: false }),
    db.from("glossary").select("slug, term, definition").eq("published", true).order("term"),
  ]);

  const rows = check("stories", storyRows) as unknown as StoryRow[];
  const slugById = new Map(rows.map((r) => [r.id, r.slug]));
  const stories = rows.map(toStory);

  const topics: Topic[] = check("topics", topicRows).map((t) => ({
    slug: t.slug, name: t.name, summary: t.summary ?? "", noindex: t.noindex, isSample: t.is_sample,
  }));
  const editions: Edition[] = check("editions", editionRows).map((e) => ({
    date: e.edition_date,
    title: e.title,
    intro: e.intro ?? "",
    storySlugs: (e.story_ids as string[]).flatMap((id) => slugById.get(id) ?? []),
    isSample: e.is_sample,
  }));
  const tools: Tool[] = check("tools", toolRows).map((t) => ({
    slug: t.slug, name: t.name, whatItDoes: t.what_it_does, whoItSuits: t.who_it_suits ?? "",
    priceNote: t.price_note ?? "", url: t.url, lastCheckedAt: t.last_checked_at ?? "", isSample: t.is_sample,
  }));
  const prices: Price[] = check("prices", priceRows).map((p) => ({
    vendor: p.vendor, plan: p.plan, unit: p.unit, amountUsd: Number(p.amount_usd), sourceUrl: p.source_url,
    effectiveFrom: p.effective_from, effectiveTo: p.effective_to, lastCheckedAt: p.last_checked_at ?? "", isSample: p.is_sample,
  }));
  const glossary: Term[] = check("glossary", termRows);
  return { stories, topics, editions, tools, prices, glossary };
}

export async function loadStoryFromDb(db: SupabaseClient, slug: string): Promise<Story | null> {
  const result = await db.from("stories").select(STORY_COLUMNS).eq("status", "published").eq("slug", slug).maybeSingle();
  if (result.error) throw new Error(`Could not load story: ${result.error.message}`);
  return result.data ? toStory(result.data as unknown as StoryRow) : null;
}

// Full text search over published stories, newest first within rank order.
export async function searchStoriesInDb(db: SupabaseClient, query: string): Promise<Story[]> {
  const result = await db
    .from("stories")
    .select(STORY_COLUMNS)
    .eq("status", "published")
    .textSearch("search", query, { type: "websearch", config: "english" })
    .order("published_at", { ascending: false })
    .limit(30);
  if (result.error) throw new Error(`Search failed: ${result.error.message}`);
  return (result.data as unknown as StoryRow[]).map(toStory);
}
