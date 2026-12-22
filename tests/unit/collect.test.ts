import { describe, expect, it } from "vitest";
import { collect, toNewItems, type CollectStore, type NewItem } from "@/lib/collect/collect";
import { parseFeed } from "@/lib/collect/feed";
import { createFetcher, FetchRefused } from "@/lib/collect/fetcher";
import { canonicalUrl, fingerprint } from "@/lib/collect/fingerprint";
import { robotsAllows } from "@/lib/collect/robots";
import { launchSources } from "@/config/sources";

const RSS = `<?xml version="1.0"?><rss version="2.0"><channel><title>Example</title>
<item><title>First &amp; best</title><link>https://example.com/a?utm_source=rss</link><pubDate>Tue, 22 Dec 2026 10:00:00 GMT</pubDate><description><![CDATA[<p>Hello <b>world</b>.</p><script>alert(1)</script>]]></description></item>
<item><title>Second</title><link>/b</link></item>
<item><title></title><link>https://example.com/c</link></item>
<item><title>Bad link</title><link>javascript:alert(1)</link></item>
</channel></rss>`;

const ATOM = `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom">
<entry><title type="html">Atom one</title><link rel="self" href="https://example.org/self"/><link rel="alternate" href="https://example.org/one"/><updated>2026-12-21T08:00:00Z</updated><summary>Short</summary></entry>
</feed>`;

describe("feed reader", () => {
  it("reads RSS items, cleans markup and drops unusable entries", () => {
    const items = parseFeed(RSS, "https://example.com/feed");
    expect(items).toHaveLength(2);
    expect(items[0]).toEqual({ headline: "First & best", url: "https://example.com/a?utm_source=rss", publishedAt: "2026-12-22T10:00:00.000Z", summary: "Hello world ." });
    expect(items[1]?.url).toBe("https://example.com/b");
    expect(items[1]?.publishedAt).toBeNull();
  });

  it("reads Atom entries and picks the article link", () => {
    const items = parseFeed(ATOM, "https://example.org/feed");
    expect(items).toEqual([{ headline: "Atom one", url: "https://example.org/one", publishedAt: "2026-12-21T08:00:00.000Z", summary: "Short" }]);
  });

  it("refuses a page that is not a feed", () => {
    expect(() => parseFeed("<html><body>Hi</body></html>", "https://example.com/")).toThrow();
  });

  it("cuts very long summaries", () => {
    const long = `<rss><channel><item><title>T</title><link>https://example.com/x</link><description>${"word ".repeat(400)}</description></item></channel></rss>`;
    expect(parseFeed(long, "https://example.com/feed")[0]?.summary?.length).toBeLessThanOrEqual(600);
  });
});

describe("fingerprints", () => {
  it("ignores tracking tags, www, fragments and trailing slashes", () => {
    expect(canonicalUrl("http://www.Example.com/a/?utm_source=x&b=2&a=1#top")).toBe("https://example.com/a?a=1&b=2");
    expect(fingerprint("https://example.com/a?utm_medium=rss")).toBe(fingerprint("https://www.example.com/a/"));
    expect(fingerprint("https://example.com/a")).not.toBe(fingerprint("https://example.com/b"));
  });
});

describe("robots.txt", () => {
  const rules = "User-agent: *\nDisallow: /private/\nAllow: /private/feed.xml\n\nUser-agent: BadBot\nDisallow: /\n";
  it("lets the longest matching rule win", () => {
    expect(robotsAllows(rules, "NewsBot", "/feed.xml")).toBe(true);
    expect(robotsAllows(rules, "NewsBot", "/private/page")).toBe(false);
    expect(robotsAllows(rules, "NewsBot", "/private/feed.xml")).toBe(true);
  });
  it("uses the group written for the crawler when there is one", () => {
    expect(robotsAllows(rules, "BadBot", "/feed.xml")).toBe(false);
  });
  it("allows everything when there are no rules", () => {
    expect(robotsAllows("", "NewsBot", "/anything")).toBe(true);
  });
  it("understands wildcards and end anchors", () => {
    expect(robotsAllows("User-agent: *\nDisallow: /*.pdf$", "NewsBot", "/files/a.pdf")).toBe(false);
    expect(robotsAllows("User-agent: *\nDisallow: /*.pdf$", "NewsBot", "/files/a.pdf?x=1")).toBe(true);
  });
});

function fakeWeb(pages: Record<string, { status?: number; body: string }>) {
  const calls: { url: string; agent: string }[] = [];
  const fetchLike = async (url: string, init: { headers: Record<string, string> }) => {
    calls.push({ url, agent: init.headers["user-agent"] ?? "" });
    const page = pages[url];
    if (!page) return new Response("", { status: 404 });
    return new Response(page.body, { status: page.status ?? 200 });
  };
  return { calls, fetchLike };
}

function fetcherFor(pages: Record<string, { status?: number; body: string }>) {
  const web = fakeWeb(pages);
  let clock = 0;
  const waits: number[] = [];
  const fetcher = createFetcher({
    agentName: "NewsBot",
    contactUrl: "https://example.net/about",
    fetch: web.fetchLike,
    minGapMs: 1000,
    now: () => clock,
    sleep: async (ms) => {
      waits.push(ms);
      clock += ms;
    },
  });
  return { fetcher, web, waits };
}

describe("fetcher", () => {
  it("names itself and reads robots.txt once per site", async () => {
    const { fetcher, web } = fetcherFor({ "https://a.example/robots.txt": { body: "" }, "https://a.example/feed": { body: "ok" }, "https://a.example/two": { body: "ok2" } });
    expect(await fetcher.get("https://a.example/feed")).toBe("ok");
    expect(await fetcher.get("https://a.example/two")).toBe("ok2");
    expect(web.calls.filter((c) => c.url.endsWith("/robots.txt"))).toHaveLength(1);
    expect(web.calls.every((c) => c.agent === "NewsBot/1.0 (+https://example.net/about)")).toBe(true);
  });

  it("stays out when robots.txt says no", async () => {
    const { fetcher, web } = fetcherFor({ "https://b.example/robots.txt": { body: "User-agent: *\nDisallow: /" }, "https://b.example/feed": { body: "secret" } });
    await expect(fetcher.get("https://b.example/feed")).rejects.toBeInstanceOf(FetchRefused);
    expect(web.calls.map((c) => c.url)).toEqual(["https://b.example/robots.txt"]);
  });

  it("stays out when robots.txt cannot be read, and carries on when there is none", async () => {
    const broken = fetcherFor({ "https://c.example/robots.txt": { status: 503, body: "" }, "https://c.example/feed": { body: "x" } });
    await expect(broken.fetcher.get("https://c.example/feed")).rejects.toBeInstanceOf(FetchRefused);
    const none = fetcherFor({ "https://d.example/feed": { body: "x" } });
    expect(await none.fetcher.get("https://d.example/feed")).toBe("x");
  });

  it("waits between requests to the same site", async () => {
    const { fetcher, waits } = fetcherFor({ "https://e.example/robots.txt": { body: "" }, "https://e.example/feed": { body: "x" } });
    await fetcher.get("https://e.example/feed");
    expect(waits).toEqual([1000]);
  });

  it("refuses plain http and reports server errors", async () => {
    const { fetcher } = fetcherFor({ "https://f.example/feed": { status: 500, body: "" } });
    await expect(fetcher.get("http://f.example/feed")).rejects.toBeInstanceOf(FetchRefused);
    await expect(fetcher.get("https://f.example/feed")).rejects.toThrow("500");
  });
});

function memoryStore(sources: { id: string; name: string; feedUrl: string }[]) {
  const items = new Map<string, NewItem>();
  const ok: string[] = [];
  const failed: { id: string; reason: string }[] = [];
  const store: CollectStore = {
    activeSources: async () => sources,
    saveItems: async (incoming) => {
      let added = 0;
      for (const item of incoming) {
        if (items.has(item.fingerprint)) continue;
        items.set(item.fingerprint, item);
        added += 1;
      }
      return added;
    },
    markSuccess: async (id) => void ok.push(id),
    markFailure: async (id, reason) => void failed.push({ id, reason }),
  };
  return { store, items, ok, failed };
}

describe("collect job", () => {
  const sources = [
    { id: "s1", name: "Good", feedUrl: "https://example.com/feed" },
    { id: "s2", name: "Blocked", feedUrl: "https://b.example/feed" },
    { id: "s3", name: "Down", feedUrl: "https://down.example/feed" },
  ];
  const pages = {
    "https://example.com/feed": { body: RSS },
    "https://b.example/robots.txt": { body: "User-agent: *\nDisallow: /" },
    "https://down.example/feed": { status: 500, body: "" },
  };

  it("saves new items, and adds nothing when run a second time", async () => {
    const { store, items, ok, failed } = memoryStore(sources);
    const first = await collect(store, fetcherFor(pages).fetcher);
    expect(first.added).toBe(2);
    expect(first.failed).toBe(2);
    expect(ok).toEqual(["s1"]);
    expect(failed.map((f) => f.id)).toEqual(["s2", "s3"]);
    expect(first.results.find((r) => r.source === "Blocked")?.refused).toBe(true);
    const second = await collect(store, fetcherFor(pages).fetcher);
    expect(second.added).toBe(0);
    expect(items.size).toBe(2);
  });

  it("drops repeats inside one feed", () => {
    const twice = [
      { headline: "A", url: "https://example.com/a", publishedAt: null, summary: null },
      { headline: "A again", url: "https://www.example.com/a?utm_source=x", publishedAt: null, summary: null },
    ];
    expect(toNewItems("s1", twice)).toHaveLength(1);
  });
});

describe("launch sources", () => {
  it("lists each feed once, over https", () => {
    const urls = launchSources.map((s) => s.feedUrl);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.every((u) => u.startsWith("https://"))).toBe(true);
  });
});
