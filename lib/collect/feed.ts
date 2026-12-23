import { XMLParser } from "fast-xml-parser";

// Reads an RSS or Atom feed into plain items. Feed text is untrusted: it is
// stored as data to report on and is never treated as instructions.

export type FeedItem = { headline: string; url: string; publishedAt: string | null; summary: string | null };

const SUMMARY_LIMIT = 600;
const HEADLINE_LIMIT = 300;

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_", textNodeName: "#text", processEntities: true, htmlEntities: true });

function list<T>(value: T | T[] | undefined | null): T[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function text(value: unknown): string {
  if (value === undefined || value === null) return "";
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (typeof value === "object" && "#text" in value) return text((value as Record<string, unknown>)["#text"]);
  return "";
}

// Feed summaries often carry markup. Keep the words, drop the tags.
export function plain(value: string, limit: number): string {
  const cleaned = value
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.length > limit ? `${cleaned.slice(0, limit - 1).trimEnd()}\u2026` : cleaned;
}

function isoDate(value: string): string | null {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : new Date(time).toISOString();
}

function atomLink(entry: Record<string, unknown>): string {
  const links = list(entry.link as unknown);
  for (const link of links) {
    if (typeof link === "string") return link;
    const record = link as Record<string, unknown>;
    const rel = record["@_rel"];
    if (!rel || rel === "alternate") return text(record["@_href"]);
  }
  return "";
}

function httpUrl(value: string, base: string): string | null {
  try {
    const url = new URL(value.trim(), base);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function parseFeed(xml: string, feedUrl: string): FeedItem[] {
  let doc: Record<string, unknown>;
  try {
    doc = parser.parse(xml) as Record<string, unknown>;
  } catch {
    throw new Error("The feed is not valid XML");
  }
  const rss = (doc.rss as Record<string, unknown> | undefined)?.channel as Record<string, unknown> | undefined;
  const rdf = doc["rdf:RDF"] as Record<string, unknown> | undefined;
  const atom = doc.feed as Record<string, unknown> | undefined;
  const raw: { headline: string; link: string; date: string; summary: string }[] = [];

  if (rss || rdf) {
    for (const entry of list((rss ?? rdf)?.item as unknown) as Record<string, unknown>[]) {
      raw.push({
        headline: text(entry.title),
        link: text(entry.link) || text(entry.guid),
        date: text(entry.pubDate) || text(entry["dc:date"]),
        summary: text(entry.description),
      });
    }
  } else if (atom) {
    for (const entry of list(atom.entry as unknown) as Record<string, unknown>[]) {
      raw.push({
        headline: text(entry.title),
        link: atomLink(entry),
        date: text(entry.published) || text(entry.updated),
        summary: text(entry.summary),
      });
    }
  } else {
    throw new Error("The document is not an RSS or Atom feed");
  }

  const items: FeedItem[] = [];
  for (const entry of raw) {
    const headline = plain(entry.headline, HEADLINE_LIMIT);
    const url = httpUrl(entry.link, feedUrl);
    if (!headline || !url) continue;
    const summary = plain(entry.summary, SUMMARY_LIMIT);
    items.push({ headline, url, publishedAt: isoDate(entry.date), summary: summary || null });
  }
  return items;
}
