import { createHash } from "node:crypto";

// One story link should always give the same fingerprint, so the same item is
// never saved twice, even when a feed adds tracking tags to its links.

const TRACKING = /^(utm_|fbclid$|gclid$|mc_cid$|mc_eid$|ref$|ref_src$|cmpid$|source$)/i;

export function canonicalUrl(value: string): string {
  const url = new URL(value);
  url.hash = "";
  url.protocol = "https:";
  url.hostname = url.hostname.toLowerCase().replace(/^www\./, "");
  const kept = [...url.searchParams.entries()].filter(([key]) => !TRACKING.test(key)).sort(([a], [b]) => a.localeCompare(b));
  url.search = "";
  for (const [key, val] of kept) url.searchParams.append(key, val);
  if (url.pathname.length > 1) url.pathname = url.pathname.replace(/\/+$/, "");
  return url.toString();
}

export function fingerprint(url: string): string {
  return createHash("sha256").update(canonicalUrl(url)).digest("hex");
}
