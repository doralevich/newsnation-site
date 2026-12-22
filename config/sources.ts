// The launch feeds from the brief. Each starts as a candidate and is switched
// to active only after it has been tested. See docs/SOURCES.md.

export type SourceKind = "official" | "press" | "commentary" | "research";

export type SourceSeed = { name: string; feedUrl: string; tier: 1 | 2 | 3; kind: SourceKind };

export const launchSources: SourceSeed[] = [
  { name: "OpenAI News", feedUrl: "https://openai.com/news/rss.xml", tier: 1, kind: "official" },
  { name: "Google DeepMind", feedUrl: "https://deepmind.google/blog/rss.xml", tier: 1, kind: "official" },
  { name: "Google Research", feedUrl: "https://research.google/blog/rss/", tier: 1, kind: "official" },
  { name: "Google AI, The Keyword", feedUrl: "https://blog.google/innovation-and-ai/technology/ai/rss/", tier: 1, kind: "official" },
  { name: "Hugging Face", feedUrl: "https://huggingface.co/blog/feed.xml", tier: 1, kind: "official" },
  { name: "Mistral AI", feedUrl: "https://mistral.ai/news/rss", tier: 1, kind: "official" },
  { name: "NVIDIA", feedUrl: "https://blogs.nvidia.com/feed/", tier: 1, kind: "official" },
  { name: "AWS Machine Learning", feedUrl: "https://aws.amazon.com/blogs/machine-learning/feed/", tier: 1, kind: "official" },
  { name: "TechCrunch AI", feedUrl: "https://techcrunch.com/category/artificial-intelligence/feed/", tier: 2, kind: "press" },
  { name: "The Verge AI", feedUrl: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", tier: 2, kind: "press" },
  { name: "Ars Technica AI", feedUrl: "https://arstechnica.com/ai/feed/", tier: 2, kind: "press" },
  { name: "Wired AI", feedUrl: "https://www.wired.com/feed/tag/ai/latest/rss", tier: 2, kind: "press" },
  { name: "MIT Technology Review AI", feedUrl: "https://www.technologyreview.com/topic/artificial-intelligence/feed", tier: 2, kind: "press" },
  { name: "MIT News AI", feedUrl: "https://news.mit.edu/rss/topic/artificial-intelligence2", tier: 2, kind: "press" },
  { name: "The Decoder", feedUrl: "https://the-decoder.com/feed/", tier: 2, kind: "press" },
  { name: "MarkTechPost", feedUrl: "https://www.marktechpost.com/feed/", tier: 3, kind: "commentary" },
  { name: "arXiv cs.AI", feedUrl: "https://rss.arxiv.org/rss/cs.AI", tier: 3, kind: "research" },
  { name: "Berkeley AI Research", feedUrl: "https://bair.berkeley.edu/blog/feed.xml", tier: 3, kind: "research" },
];
