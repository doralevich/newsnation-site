import { site } from "@/config/site";
import type { Fetcher } from "@/lib/collect/fetcher";
import { htmlToText, linksFrom } from "./page";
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

// A press report usually links to the announcement it is about. Such a link is
// the company's own page when its address carries a name from the headline, or
// when it is one of the newsrooms we list. Shared and social sites never count.
const NOT_A_COMPANY = /(^|\.)(twitter|x|facebook|linkedin|youtube|instagram|threads|reddit|tiktok|bsky|google|apple|amazon|wikipedia|github|substack|medium)\.[a-z.]+$/;

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

export function officialLinks(headline: string, pageUrl: string, links: string[]): string[] {
  const own = hostOf(pageUrl);
  // Only capitalized words: a company name, never an ordinary word like "phone".
  const words = headline.replace(/[^A-Za-z0-9 ]+/g, " ").split(/\s+/).filter((w) => /^[A-Z]/.test(w)).map((w) => w.toLowerCase());
  // Names in a headline, alone or run together: "palo alto networks" matches paloaltonetworks.com.
  const names = new Set<string>();
  for (let i = 0; i < words.length; i++) {
    for (let size = 1; size <= 3 && i + size <= words.length; size++) {
      const name = words.slice(i, i + size).join("");
      if (name.length >= 5) names.add(name);
    }
  }
  const listed: readonly string[] = site.officialHosts;
  const seen = new Set<string>();
  return links.filter((link) => {
    const host = hostOf(link);
    if (!host || host === own || host.endsWith(`.${own}`) || seen.has(host)) return false;
    const known = listed.some((h) => host === h || host.endsWith(`.${h}`));
    const label = host.split(".").slice(-2, -1)[0] ?? "";
    if (!known && (NOT_A_COMPANY.test(host) || !names.has(label))) return false;
    // The home page says nothing about the news.
    if (new URL(link).pathname.length < 2) return false;
    seen.add(host);
    return true;
  });
}

export async function readSources(cluster: Cluster, fetcher: Fetcher): Promise<SourceText[]> {
  const result: SourceText[] = [];
  const pages: { item: ClusterItem; html: string }[] = [];
  for (const item of chooseItems(cluster)) {
    let html = "";
    let text = "";
    try {
      html = await fetcher.get(item.url);
      text = htmlToText(html, site.limits.sourceCharsPerStory);
    } catch {
      text = "";
    }
    if (text.length < MIN_PAGE) {
      const summary = htmlToText(item.summary, site.limits.sourceCharsPerStory);
      text = summary.length >= MIN_SUMMARY ? summary : "";
    }
    if (text) result.push({ outlet: item.source, kind: item.kind, title: item.headline, url: item.url, text });
    if (html && item.kind === "press") pages.push({ item, html });
  }
  // The source rule asks for one official source or two press outlets. When a
  // group has neither, look for the announcement the press report links to.
  const official = result.some((s) => s.kind === "official" || s.kind === "research");
  const outlets = new Set(result.filter((s) => s.kind === "press").map((s) => s.outlet));
  if (!official && outlets.size < 2) {
    for (const { item, html } of pages) {
      for (const link of officialLinks(item.headline, item.url, linksFrom(html, item.url)).slice(0, 2)) {
        try {
          const text = htmlToText(await fetcher.get(link), site.limits.sourceCharsPerStory);
          if (text.length >= MIN_PAGE) {
            result.push({ outlet: hostOf(link), kind: "official", title: item.headline, url: link, text });
            return result;
          }
        } catch {
          // Try the next link.
        }
      }
    }
  }
  return result;
}
