import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { categoryBySlug, site, storyCategories } from "@/config/site";
import { loadSnapshotFromDb, loadStoryFromDb, publicClient, searchStoriesInDb } from "./db-store";
import { glossary } from "./glossary";
import { sampleEditions, samplePrices, sampleStories, sampleTools, sampleTopics } from "./samples";
import { searchResources, searchStoriesInMemory, type SearchResults } from "./search";
import type { Edition, Snapshot, Story, Term, Topic } from "./types";

export const CONTENT_TAG = "content";

// With no database configured, the site runs on the sample set. That covers
// local work, tests and preview builds.
export function usingSamples(): boolean {
  return publicClient() === null;
}

function byNewest(a: Story, b: Story): number {
  return b.publishedAt.localeCompare(a.publishedAt);
}

export function sampleSnapshot(): Snapshot {
  return {
    stories: [...sampleStories].sort(byNewest),
    topics: sampleTopics,
    editions: sampleEditions,
    tools: sampleTools,
    prices: samplePrices,
    glossary,
  };
}

// Everything the public pages need, in one cached read.
export async function getSnapshot(): Promise<Snapshot> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);
  const db = publicClient();
  if (!db) return sampleSnapshot();
  return loadSnapshotFromDb(db);
}

export async function getStory(slug: string): Promise<Story | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);
  const db = publicClient();
  if (!db) return sampleStories.find((s) => s.slug === slug) ?? null;
  return loadStoryFromDb(db, slug);
}

export async function search(query: string): Promise<SearchResults> {
  const trimmed = query.trim().slice(0, 100);
  if (!trimmed) return { stories: [], tools: [], terms: [] };
  const snapshot = await getSnapshot();
  const db = publicClient();
  const stories = db ? await searchStoriesInDb(db, trimmed) : searchStoriesInMemory(snapshot.stories, trimmed);
  return { stories, ...searchResources(snapshot, trimmed) };
}

// Selectors over a snapshot. Pure, so they are easy to test.

export function storyPath(story: Pick<Story, "category" | "slug">): string {
  return `/${story.category}/${story.slug}`;
}

export function storiesIn(snapshot: Snapshot, category: string): Story[] {
  return snapshot.stories.filter((s) => s.category === category);
}

export function storiesAbout(snapshot: Snapshot, topic: string): Story[] {
  return snapshot.stories.filter((s) => s.topics.includes(topic));
}

export function latestEdition(snapshot: Snapshot): Edition | undefined {
  return snapshot.editions[0];
}

export function editionStories(snapshot: Snapshot, edition: Edition): Story[] {
  const bySlug = new Map(snapshot.stories.map((s) => [s.slug, s]));
  return edition.storySlugs.flatMap((slug) => bySlug.get(slug) ?? []);
}

// The lead is the first story of the latest edition, or the newest story.
export function leadStory(snapshot: Snapshot): Story | undefined {
  const edition = latestEdition(snapshot);
  const first = edition ? editionStories(snapshot, edition)[0] : undefined;
  return first ?? snapshot.stories.find((s) => s.category !== site.signatureCategory) ?? snapshot.stories[0];
}

export function relatedStories(snapshot: Snapshot, story: Story, limit = 3): Story[] {
  const scored = snapshot.stories
    .filter((s) => s.slug !== story.slug)
    .map((s) => ({
      story: s,
      score: s.topics.filter((t) => story.topics.includes(t)).length * 2 + (s.category === story.category ? 1 : 0),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || byNewest(a.story, b.story));
  return scored.slice(0, limit).map((x) => x.story);
}

export function topicsOf(snapshot: Snapshot, story: Story): Topic[] {
  return snapshot.topics.filter((t) => story.topics.includes(t.slug));
}

// Glossary terms that appear in a story, so the page can link to them.
export function termsIn(snapshot: Snapshot, story: Story): Term[] {
  const text = [story.headline, story.shortVersion, story.whatChanged, story.doesItMatter, story.whatToDo]
    .join(" ")
    .toLowerCase();
  return snapshot.glossary.filter((t) => text.includes(t.term.toLowerCase()));
}

export function isStoryCategory(slug: string): boolean {
  return storyCategories().some((c) => c.slug === slug) && categoryBySlug(slug) !== undefined;
}

export function hasSamples(snapshot: Snapshot): boolean {
  return snapshot.stories.some((s) => s.isSample);
}
