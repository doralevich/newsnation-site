// The single source of truth for brand, sponsors, models and limits.
// CLAUDE.md hard rule: nothing in this file may be hardcoded anywhere else.
// A rename of the publication is an edit to this file and nothing more.

export type Category = {
  slug: string;
  name: string;
  description: string;
  color: string;
  colorDark: string;
  // Our licensed photograph behind the category's title.
  image: { src: string; alt: string };
};

type Art = { src: string; width: number; height: number; alt: string };

export type Sponsor = {
  id: string;
  name: string;
  url: string;
  cta: { label: string; href: string };
  // The button under the logo on the front page, when it should read differently.
  homeCtaLabel?: string;
  // A light version of the logo for dark photo ads, or null to show the name as text.
  logo: { src: string; width: number; height: number; showHeight: number } | null;
  // A dark version of the logo for a white background.
  logoOnLight?: { src: string; width: number; height: number };
  photo: { src: string; alt: string };
  ad: { headline: string; body: string };
  // The sponsor's own finished ads: one for a side column, one wide. Used in place of our layout when present.
  artwork?: { tile: Art; banner: Art };
  // The company's own page on this site, and its place in the menu.
  page?: { path: string; intro: string; ownership: string };
  // A full section on the front page.
  feature?: { headline: string; body: string; points: { title: string; text: string }[] };
};

export const site = {
  name: "NewsNation.ai",
  domain: "newsnation.ai",
  url: "https://newsnation.ai",
  tagline: "AI and technology news that tells you what changed, whether it matters, and what to do.",
  // Shown under the logo at the top of every page.
  masthead: "The AI briefing for people who run businesses",
  logo: { mark: "N/", file: "/logo.svg", word: "NewsNation", suffix: ".ai" },
  // How our feed reader names itself to the sites it reads.
  crawler: { name: "NewsNationBot", contactPath: "/sources" },
  // Company newsrooms. A press report that links to one of these gives the story an official source.
  officialHosts: ["anthropic.com", "openai.com", "blog.google", "deepmind.google", "about.fb.com", "ai.meta.com", "aws.amazon.com", "blogs.microsoft.com", "news.microsoft.com", "nvidia.com", "mistral.ai", "huggingface.co", "newsroom.apple.com", "x.ai", "perplexity.ai"],
  // The one address readers write to.
  contactEmail: "hello@newsnation.ai",
  // Each opens an email to the address above with its name as the subject.
  contactTopics: [
    { name: "Press", text: "Questions from reporters and requests for comment." },
    { name: "Partners", text: "Ideas for working together." },
    { name: "Advertising", text: "Placing your company in front of our readers." },
    { name: "Corrections", text: "Report an error in a story. Send the link, what is wrong, and a source that shows the right fact." },
    { name: "Removal requests", text: "For outlets that want their content taken out of our sources. We act within one business day." },
    { name: "Privacy", text: "See or delete what we hold about a subscriber. Tell us the email address you subscribed with." },
    { name: "News tips", text: "A story we should cover, or something we missed." },
  ],
  publisher: {
    name: "Designs By Dave O",
    url: "https://www.designsbydaveo.com",
  },
  statements: {
    ownership:
      "Published by Designs By Dave O, which shares an owner with Apollo Claw.",
    independence:
      "NewsNation.ai is an independent publication. It is not affiliated with, endorsed by, or connected to NewsNation, Nexstar Media Group, Inc., or any television or cable news network.",
    aiDisclosure: "Written with AI from the sources listed below.",
  },
  colors: {
    primary: "#C7350B",
    text: "#0B0B0C",
    textMuted: "#55575D",
    background: "#FFFFFF",
    backgroundAlt: "#FFFFFF",
    border: "#DEDFE2",
    dark: {
      primary: "#FF8A5C",
      text: "#F2F2F3",
      textMuted: "#A9ABB1",
      background: "#0B0B0C",
      backgroundAlt: "#17171A",
      border: "#2C2D31",
    },
  },
  sponsors: [
    {
      id: "apollo-claw",
      name: "Apollo Claw",
      url: "https://apolloclaw.ai",
      cta: { label: "Book a Discovery Call", href: "https://cal.com/therealdaveo/apollo-claw" },
      homeCtaLabel: "Schedule a Consultation",
      logo: { src: "/sponsors/apollo-claw.svg", width: 2091, height: 264, showHeight: 24 },
      logoOnLight: { src: "/sponsors/apollo-claw-dark.svg", width: 2091, height: 264 },
      photo: { src: "/sponsors/apollo-claw.jpg", alt: "A small team working together at a laptop" },
      artwork: {
        tile: { src: "/sponsors/apollo-claw-tile.webp", width: 1402, height: 1122, alt: "Apollo Claw. Your personal agent, powered by intelligence. Personal, intelligent, secure, efficient and powerful." },
        banner: { src: "/sponsors/apollo-claw-banner.webp", width: 1983, height: 793, alt: "Apollo Claw. Your personal agent, powered by intelligence. Your AI agent, your advantage." },
      },
      page: {
        path: "/apollo-claw",
        intro: "AI agents set up inside your business, and a team trained to run them.",
        ownership: "Apollo Claw shares an owner with Designs By Dave O, the publisher of this site. It does not choose, see or approve our stories.",
      },
      ad: {
        headline: "Put AI agents to work in your business",
        body: "Apollo Claw sets up AI agents for intake, follow-up and reporting, and trains your team to run them.",
      },
      feature: {
        headline: "AI agents that do the follow-up your team never has time for",
        body: "Apollo Claw sets up AI agents inside your business and trains your team to run them.",
        points: [
          { title: "Intake", text: "Every new lead gets an answer and the right questions, day or night." },
          { title: "Follow-up", text: "Reminders, check-ins and next steps go out on time." },
          { title: "Reporting", text: "The numbers you ask for each week, ready without the spreadsheet work." },
          { title: "Training", text: "Your team learns to run the agents, so you are not locked in." },
        ],
      },
    },
    {
      id: "dbdo",
      name: "Designs By Dave O",
      url: "https://www.designsbydaveo.com",
      cta: { label: "Schedule a Consultation", href: "https://www.designsbydaveo.com/schedule" },
      logo: { src: "/sponsors/dbdo.png", width: 800, height: 236, showHeight: 64 },
      photo: { src: "/sponsors/dbdo.jpg", alt: "A designer's desk with a laptop and sketches" },
      ad: {
        headline: "A website and marketing that bring in customers",
        body: "Designs By Dave O builds websites, brands and marketing for small and mid-sized businesses.",
      },
    },
  ] satisfies Sponsor[],
  categories: [
    { slug: "models-tools", name: "Models and Tools", description: "New AI models, apps and features, and what they newly make possible", color: "#C7350B", colorDark: "#FF8A5C", image: { src: "/photos/s15.jpg", alt: "A robot hand and a human hand reach toward each other" } },
    { slug: "agents", name: "Agents at Work", description: "AI agents doing real jobs: intake, follow-up, reporting, support", color: "#C7350B", colorDark: "#FF8A5C", image: { src: "/photos/s12.jpg", alt: "A man studies a chess board across from a robot arm" } },
    { slug: "costs", name: "Costs and Pricing", description: "Plan changes, usage prices, when to switch", color: "#C7350B", colorDark: "#FF8A5C", image: { src: "/photos/s07.jpg", alt: "A person counts dollar bills" } },
    { slug: "privacy-risk", name: "Privacy and Risk", description: "Data policies, security incidents, regulation", color: "#C7350B", colorDark: "#FF8A5C", image: { src: "/photos/s10.jpg", alt: "Lines of code projected across a woman's face" } },
    { slug: "search-marketing", name: "Search and Marketing", description: "How AI answers change the way customers find a business", color: "#C7350B", colorDark: "#FF8A5C", image: { src: "/photos/s08.jpg", alt: "A person checks a phone next to a laptop and printed charts" } },
    { slug: "tech", name: "Big Tech and Devices", description: "Phones, computers, chips, software and platform news", color: "#C7350B", colorDark: "#FF8A5C", image: { src: "/photos/s17.jpg", alt: "A close view of a computer motherboard and its processor socket" } },
    { slug: "everyday", name: "For Everyday Users", description: "Tips, scams to avoid, settings to change, features to try", color: "#C7350B", colorDark: "#FF8A5C", image: { src: "/photos/s13.jpg", alt: "Two women look at a laptop screen together" } },
  ] satisfies Category[],
  trustPages: [
    { slug: "about", name: "About" },
    { slug: "how-we-use-ai", name: "How We Use AI" },
    { slug: "sources", name: "Sources" },
    { slug: "corrections", name: "Corrections" },
    { slug: "ownership", name: "Ownership" },
    { slug: "privacy", name: "Privacy" },
    { slug: "terms", name: "Terms" },
    { slug: "contact", name: "Contact" },
  ],
  newsletter: {
    heading: "The five stories that matter, each morning",
    pitch: "One short email on weekdays. What changed, whether it matters, and what to do. No hype.",
    confirm: "Thanks. You are on the list.",
  },
  // Added to every sponsor link so leads can be counted.
  sponsorTracking: { utm_source: "newsnation.ai", utm_medium: "sponsor" },
  models: {
    filter: "claude-haiku-5-5",
    write: "claude-sonnet-5-6",
    check: "claude-opus-5-6",
  },
  // What each model costs, in US dollars per million tokens. Check these
  // against the provider's price page whenever a model name above changes.
  modelPrices: {
    "claude-haiku-5-5": { input: 0.1, output: 0.5 },
    "claude-sonnet-5-6": { input: 2, output: 10 },
    "claude-opus-5-6": { input: 4, output: 20 },
  } as Record<string, { input: number; output: number }>,
  // How every story of ours should sound. The writer is given these lines.
  voice: [
    "Write the way a sharp, friendly business owner explains the news to a client across the table.",
    "Talk to the reader as \"you\". Use contractions. Say \"we\" only for our own opinion.",
    "Lead with the point. Short sentences, with a longer one now and then so it does not sound clipped.",
    "Use plain, everyday words. If a ten-year-old word does the job, use it.",
    "Be warm and direct. Have a point of view in the judgment parts, and say it plainly.",
    "No buzzwords, no hype, no cute jokes, no filler openers, no summing-up line at the end.",
    "Never use these: delve, landscape, game-changer, cutting-edge, leverage, robust, seamless, unlock, revolutionize, in today's world, it's worth noting, moreover, furthermore.",
  ],
  limits: {
    maxBriefsPerDay: 20,
    draftScoreThreshold: 30,
    // A category with no story yet today may take its best group down to this score.
    categoryFloorScore: 25,
    scoreWeights: { readerEffect: 35, sourceQuality: 25, novelty: 20, usefulness: 20 },
    monthlyCostAlertUsd: 150,
    monthlyCostCapUsd: 300,
    dailyCostCapUsd: 10,
    duplicateWindowDays: 14,
    maxMatchingWords: 8,
    heldStoryExpiryHours: 48,
    // Only events this recent are scored or written.
    freshHours: 120,
    // News this recent is written before anything older, whatever the scores.
    recentHours: 48,
    // How many groups one scoring call judges, and how many calls one run makes.
    scoreBatchSize: 20,
    scoreBatchesPerRun: 3,
    // How many stories one run may write. The job runs every four hours.
    storiesPerRun: 2,
    // A story needs at least this many facts that were found in its sources.
    minFacts: 4,
    // How many times the writer may correct a draft that failed a check.
    maxRewritePasses: 3,
    // How many sources one story reads, and how much of each.
    sourcesPerStory: 4,
    sourceCharsPerStory: 12000,
  },
  // Stories publish on their own (David, 2026-12-26). A story that fails a fact,
  // copying or style check is still held. Set to false to go back to the
  // publish_mode setting. The publishing_enabled setting is the off switch.
  autoPublish: true,
  // Sensitive topics and these names are flagged. They wait for a person only
  // when autoPublish is off and the publish mode is review.
  // The sponsors are added automatically. David supplies the competitor list.
  heldEntities: [] as string[],
  timeZone: "America/New_York",
} as const;

export type Site = typeof site;

export function allHeldEntities(): string[] {
  return [...site.sponsors.map((s) => s.name), ...site.heldEntities];
}

export type Placement = "header" | "home" | "story" | "category" | "section" | "footer" | "sponsors-page";

// A sponsor link with tracking tags for one placement.
export function sponsorHref(href: string, placement: Placement): string {
  const url = new URL(href);
  for (const [key, value] of Object.entries(site.sponsorTracking)) url.searchParams.set(key, value);
  url.searchParams.set("utm_campaign", placement);
  return url.toString();
}

// Categories that hold stories.
export function storyCategories(): Category[] {
  return site.categories;
}

export function categoryBySlug(slug: string): Category | undefined {
  return site.categories.find((c) => c.slug === slug);
}
