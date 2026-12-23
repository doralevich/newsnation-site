import { site } from "@/config/site";
import type { Fetcher } from "@/lib/collect/fetcher";
import { htmlToText } from "./page";
import type { Cluster, ClusterItem, SourceText } from "./types";

// Reads the pages behind a group's items. The fetcher obeys robots.txt and
// waits between requests. A page that cannot be read falls back to the short
// summary its feed gave us. Page text is used once and never saved.

const MIN_PAGE = 600;
const MIN_SUMMARY = 200;

function rank(item: ClusterItem): number {
  return (item.kind === "official" || item.kind === "research" ? 0 : 10) + item.tier;
}

// One item per outlet, primary sources first.
export function chooseItems(cluster: Cluster): ClusterItem[] {
  const seen = new Set<string>();
  return [...cluster.items]
    .sort((a, b) => rank(a) - rank(b) || a.publishedAt.localeCompare(b.publishedAt))
    .filter((item) => (seen.has(item.source) ? false : (seen.add(item.source), true)))
    .slice(0, site.limits.sourcesPerStory);
}

export async function readSources(cluster: Cluster, fetcher: Fetcher): Promise<SourceText[]> {
  const result: SourceText[] = [];
  for (const item of chooseItems(cluster)) {
    let text = "";
    try {
      text = htmlToText(await fetcher.get(item.url), site.limits.sourceCharsPerStory);
    } catch {
      text = "";
    }
    if (text.length < MIN_PAGE) {
      const summary = htmlToText(item.summary, site.limits.sourceCharsPerStory);
      text = summary.length >= MIN_SUMMARY ? summary : "";
    }
    if (text) result.push({ outlet: item.source, kind: item.kind, title: item.headline, url: item.url, text });
  }
  return result;
}
