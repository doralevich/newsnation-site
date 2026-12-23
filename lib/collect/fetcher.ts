import { robotsAllows } from "./robots";

// A polite fetcher: it says who it is, obeys robots.txt, waits between
// requests to the same host, and gives up on slow or oversized answers.

export type FetchLike = (url: string, init: { headers: Record<string, string>; signal: AbortSignal; redirect: "follow" }) => Promise<Response>;

export type FetcherOptions = {
  agentName: string;
  contactUrl: string;
  fetch?: FetchLike;
  timeoutMs?: number;
  maxBytes?: number;
  minGapMs?: number;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
};

export class FetchRefused extends Error {}

export type Fetcher = { get: (url: string) => Promise<string>; userAgent: string };

export function createFetcher(options: FetcherOptions): Fetcher {
  const doFetch = options.fetch ?? ((url, init) => fetch(url, init));
  const timeoutMs = options.timeoutMs ?? 10_000;
  const maxBytes = options.maxBytes ?? 2_000_000;
  const minGapMs = options.minGapMs ?? 1_000;
  const now = options.now ?? Date.now;
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  const userAgent = `${options.agentName}/1.0 (+${options.contactUrl})`;
  const robots = new Map<string, string | null>();
  const lastHit = new Map<string, number>();

  async function raw(url: string): Promise<Response> {
    const host = new URL(url).host;
    const wait = (lastHit.get(host) ?? -Infinity) + minGapMs - now();
    if (wait > 0) await sleep(wait);
    lastHit.set(host, now());
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await doFetch(url, { headers: { "user-agent": userAgent, accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, text/html;q=0.9, text/plain;q=0.8" }, signal: controller.signal, redirect: "follow" });
    } finally {
      clearTimeout(timer);
    }
  }

  async function body(response: Response): Promise<string> {
    const length = Number(response.headers.get("content-length") ?? 0);
    if (length > maxBytes) throw new Error("The answer is too large");
    const text = await response.text();
    if (text.length > maxBytes) throw new Error("The answer is too large");
    return text;
  }

  async function robotsFor(origin: string): Promise<string | null> {
    if (robots.has(origin)) return robots.get(origin) ?? null;
    let text: string | null = null;
    const response = await raw(`${origin}/robots.txt`);
    if (response.ok) text = await body(response);
    // A server error on robots.txt means we cannot tell, so we stay out.
    else if (response.status >= 500) throw new FetchRefused(`robots.txt could not be read (${response.status})`);
    robots.set(origin, text);
    return text;
  }

  return {
    userAgent,
    async get(url: string): Promise<string> {
      const target = new URL(url);
      if (target.protocol !== "https:") throw new FetchRefused("Only https addresses are fetched");
      const rules = await robotsFor(target.origin);
      if (rules !== null && !robotsAllows(rules, options.agentName, `${target.pathname}${target.search}`)) {
        throw new FetchRefused("robots.txt does not allow this address");
      }
      const response = await raw(url);
      if (!response.ok) throw new Error(`The server answered ${response.status}`);
      return body(response);
    },
  };
}
