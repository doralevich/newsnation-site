// Latest headlines from the public feeds of AI companies and technology
// outlets. Only the headline, link, source and date are passed on, and every
// headline links to the original article. Answers are cached so the feeds are
// read at most once every 15 minutes however many people visit.

const AGENT = "NewsNation.ai/1.0 (+https://newsnation.ai)";

const FEEDS = [
  { source: "OpenAI", url: "https://openai.com/news/rss.xml" },
  { source: "Google DeepMind", url: "https://deepmind.google/blog/rss.xml" },
  { source: "Google", url: "https://blog.google/technology/ai/rss/" },
  { source: "Hugging Face", url: "https://huggingface.co/blog/feed.xml" },
  { source: "NVIDIA", url: "https://blogs.nvidia.com/feed/" },
  { source: "AWS", url: "https://aws.amazon.com/blogs/machine-learning/feed/" },
  { source: "TechCrunch", url: "https://techcrunch.com/category/artificial-intelligence/feed/" },
  { source: "The Verge", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml" },
  { source: "Ars Technica", url: "https://arstechnica.com/ai/feed/" },
  { source: "Wired", url: "https://www.wired.com/feed/tag/ai/latest/rss" },
  { source: "MIT Technology Review", url: "https://www.technologyreview.com/topic/artificial-intelligence/feed" },
  { source: "MIT News", url: "https://news.mit.edu/rss/topic/artificial-intelligence2" },
  { source: "The Decoder", url: "https://the-decoder.com/feed/" },
];

const PER_SOURCE = 3;
const TOTAL = 12;
const MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "\u2019", lsquo: "\u2018", rdquo: "\u201d", ldquo: "\u201c", hellip: "\u2026" };

function decode(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 31 && n < 0x10ffff ? String.fromCodePoint(n) : " ";
    }
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
}

function clean(raw) {
  const inner = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  return decode(decode(inner).replace(/<[^>]+>/g, " "))
    .replace(/\s*[\u2014\u2013]\s*/g, " - ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
}

function tag(block, name) {
  const match = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return match ? match[1] : "";
}

function link(block) {
  const links = block.match(/<link\b[^>]*>/gi) || [];
  for (const candidate of links) {
    const href = candidate.match(/href=["']([^"']+)["']/i);
    const rel = candidate.match(/rel=["']([^"']+)["']/i);
    if (href && (!rel || rel[1] === "alternate")) return decode(href[1]);
  }
  return clean(tag(block, "link")) || clean(tag(block, "guid"));
}

function parse(xml, feed) {
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) || [];
  const items = [];
  for (const block of blocks.slice(0, 15)) {
    const headline = clean(tag(block, "title"));
    let url;
    try {
      url = new URL(link(block), feed.url);
    } catch {
      continue;
    }
    if (!headline || url.protocol !== "https:") continue;
    const time = Date.parse(clean(tag(block, "pubDate") || tag(block, "published") || tag(block, "updated") || tag(block, "dc:date")));
    if (!Number.isFinite(time) || time > Date.now() + 3600000 || Date.now() - time > MAX_AGE_MS) continue;
    items.push({ headline, url: url.toString(), source: feed.source, publishedAt: new Date(time).toISOString() });
  }
  return items.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, PER_SOURCE);
}

async function read(feed) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(feed.url, { headers: { "user-agent": AGENT, accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" }, signal: controller.signal });
    if (!response.ok) return { feed, items: [], note: `answered ${response.status}` };
    const xml = (await response.text()).slice(0, 2000000);
    const items = parse(xml, feed);
    return { feed, items, note: items.length ? "ok" : "no recent items" };
  } catch (error) {
    return { feed, items: [], note: error && error.name === "AbortError" ? "timed out" : "could not be read" };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async function handler(req, res) {
  const results = await Promise.all(FEEDS.map(read));
  const seen = new Set();
  const items = results
    .flatMap((r) => r.items)
    .filter((item) => (seen.has(item.url) ? false : seen.add(item.url)))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, TOTAL);
  for (const r of results) if (r.note !== "ok") console.warn(`feed ${r.feed.source}: ${r.note}`);
  res.setHeader("cache-control", items.length ? "public, s-maxage=900, stale-while-revalidate=3600" : "no-store");
  const body = { items };
  if (req.query && req.query.check === "1") body.feeds = results.map((r) => ({ source: r.feed.source, note: r.note, items: r.items.length }));
  res.status(200).json(body);
};
