// The feeds the collector reads. Company and press feeds start active. The
// rest wait as candidates until someone switches them on. A feed that is
// already saved is never changed from here, so pausing one sticks.

export type SourceKind = "official" | "press" | "commentary" | "research";

// general: the outlet covers more than AI, so the front page takes only its AI headlines.
export type SourceSeed = { name: string; feedUrl: string; tier: 1 | 2 | 3; kind: SourceKind; general?: boolean };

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
  // Added by David on 2026-12-27. These addresses could not be tested before
  // they were added. The collector reports any that fail on its first run.
  { name: "Microsoft AI Blog", feedUrl: "https://blogs.microsoft.com/ai/feed/", tier: 1, kind: "official" },
  { name: "Microsoft Research", feedUrl: "https://www.microsoft.com/en-us/research/feed/", tier: 1, kind: "official" },
  { name: "Apple Machine Learning Research", feedUrl: "https://machinelearning.apple.com/rss.xml", tier: 1, kind: "official" },
  { name: "GitHub Blog AI", feedUrl: "https://github.blog/ai-and-ml/feed/", tier: 1, kind: "official" },
  { name: "Amazon Science", feedUrl: "https://www.amazon.science/index.rss", tier: 1, kind: "official" },
  { name: "Databricks Blog", feedUrl: "https://www.databricks.com/feed", tier: 1, kind: "official" },
  { name: "Cloudflare Blog AI", feedUrl: "https://blog.cloudflare.com/tag/ai/rss/", tier: 1, kind: "official" },
  { name: "VentureBeat AI", feedUrl: "https://venturebeat.com/category/ai/feed/", tier: 2, kind: "press" },
  { name: "The Register AI", feedUrl: "https://www.theregister.com/software/ai_ml/headlines.atom", tier: 2, kind: "press" },
  { name: "ZDNet AI", feedUrl: "https://www.zdnet.com/topic/artificial-intelligence/rss.xml", tier: 2, kind: "press" },
  { name: "The Guardian AI", feedUrl: "https://www.theguardian.com/technology/artificialintelligenceai/rss", tier: 2, kind: "press" },
  { name: "404 Media", feedUrl: "https://www.404media.co/rss/", tier: 2, kind: "press", general: true },
  { name: "IEEE Spectrum AI", feedUrl: "https://spectrum.ieee.org/feeds/topic/artificial-intelligence.rss", tier: 2, kind: "press" },
  { name: "SiliconANGLE AI", feedUrl: "https://siliconangle.com/category/ai/feed/", tier: 2, kind: "press" },
  { name: "Engadget AI", feedUrl: "https://www.engadget.com/tag/ai/rss.xml", tier: 2, kind: "press" },
  { name: "Search Engine Land", feedUrl: "https://searchengineland.com/feed", tier: 2, kind: "press", general: true },
  { name: "Search Engine Journal", feedUrl: "https://www.searchenginejournal.com/feed/", tier: 2, kind: "press", general: true },
  { name: "Artificial Lawyer", feedUrl: "https://www.artificiallawyer.com/feed/", tier: 2, kind: "press" },
  { name: "LawSites", feedUrl: "https://www.lawnext.com/feed", tier: 2, kind: "press", general: true },
  { name: "Accounting Today", feedUrl: "https://www.accountingtoday.com/feed", tier: 2, kind: "press", general: true },
  { name: "Insurance Journal", feedUrl: "https://www.insurancejournal.com/rss/news/", tier: 2, kind: "press", general: true },
  { name: "Healthcare IT News", feedUrl: "https://www.healthcareitnews.com/home/feed", tier: 2, kind: "press", general: true },
  { name: "EdSurge", feedUrl: "https://www.edsurge.com/articles_rss", tier: 2, kind: "press", general: true },
  { name: "HR Dive", feedUrl: "https://www.hrdive.com/feeds/news/", tier: 2, kind: "press", general: true },
  // Israeli outlets for the Israel Innovation section. Tested on 2026-12-28.
  { name: "The Jerusalem Post Tech", feedUrl: "https://www.jpost.com/rss/rsstechandstartups", tier: 2, kind: "press", general: true },
  { name: "The Jerusalem Post Business", feedUrl: "https://www.jpost.com/rss/rssbusinessandinnovation", tier: 2, kind: "press", general: true },
  { name: "Globes", feedUrl: "https://en.globes.co.il/webservice/rss/rssfeeder.asmx/FeederNode?iID=1725", tier: 2, kind: "press", general: true },
];

export const generalFeeds: ReadonlySet<string> = new Set(launchSources.filter((source) => source.general).map((source) => source.name));
