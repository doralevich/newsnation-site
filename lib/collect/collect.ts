import { parseFeed, type FeedItem } from "./feed";
import { FetchRefused, type Fetcher } from "./fetcher";
import { fingerprint } from "./fingerprint";

// The collect job: read each active feed and save items not seen before.
// Running it twice adds nothing the second time, because every item carries a
// fingerprint of its link and the store ignores a fingerprint it already has.

export type CollectSource = { id: string; name: string; feedUrl: string };

export type NewItem = { sourceId: string; headline: string; url: string; publishedAt: string | null; feedSummary: string | null; fingerprint: string };

export type CollectStore = {
  activeSources: () => Promise<CollectSource[]>;
  // Saves the items whose fingerprints are new and returns how many were added.
  saveItems: (items: NewItem[]) => Promise<number>;
  markSuccess: (sourceId: string) => Promise<void>;
  markFailure: (sourceId: string, reason: string) => Promise<void>;
};

export type SourceResult = { source: string; fetched: number; added: number; error: string | null; refused: boolean };

export type CollectReport = { sources: number; added: number; failed: number; results: SourceResult[] };

const MAX_ITEMS_PER_FEED = 50;

export function toNewItems(sourceId: string, items: FeedItem[]): NewItem[] {
  const seen = new Set<string>();
  const out: NewItem[] = [];
  for (const item of items.slice(0, MAX_ITEMS_PER_FEED)) {
    const print = fingerprint(item.url);
    if (seen.has(print)) continue;
    seen.add(print);
    out.push({ sourceId, headline: item.headline, url: item.url, publishedAt: item.publishedAt, feedSummary: item.summary, fingerprint: print });
  }
  return out;
}

export async function collect(store: CollectStore, fetcher: Fetcher): Promise<CollectReport> {
  const sources = await store.activeSources();
  const results: SourceResult[] = [];
  for (const source of sources) {
    try {
      const xml = await fetcher.get(source.feedUrl);
      const items = toNewItems(source.id, parseFeed(xml, source.feedUrl));
      const added = items.length > 0 ? await store.saveItems(items) : 0;
      await store.markSuccess(source.id);
      results.push({ source: source.name, fetched: items.length, added, error: null, refused: false });
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Unknown error";
      await store.markFailure(source.id, reason);
      results.push({ source: source.name, fetched: 0, added: 0, error: reason, refused: error instanceof FetchRefused });
    }
  }
  return {
    sources: sources.length,
    added: results.reduce((sum, r) => sum + r.added, 0),
    failed: results.filter((r) => r.error !== null).length,
    results,
  };
}
