// The single source of truth for brand, sponsors, models and limits.
// CLAUDE.md hard rule: nothing in this file may be hardcoded anywhere else.
// A rename of the publication is an edit to this file and nothing more.

export type Category = {
  slug: string;
  name: string;
  description: string;
  color: string;
};

export type Sponsor = {
  id: string;
  name: string;
  url: string;
  cta: { label: string; href: string };
  logo: string;
};

export const site = {
  name: "NewsNation.ai",
  domain: "newsnation.ai",
  url: "https://newsnation.ai",
  tagline: "AI and technology news that tells you what changed, whether it matters, and what to do.",
  logo: { mark: "N/", file: "/logo.svg" },
  publisher: {
    name: "Designs By Dave O",
    url: "https://www.designsbydaveo.com",
  },
  statements: {
    ownership:
      "NewsNation.ai is published by Designs By Dave O. Apollo Claw and Designs By Dave O share an owner.",
    independence:
      "NewsNation.ai is an independent publication. It is not affiliated with, endorsed by, or connected to NewsNation, Nexstar Media Group, Inc., or any television or cable news network.",
    aiDisclosure: "Written with AI from the sources listed below.",
  },
  colors: {
    primary: "#1A3FB0",
    text: "#0F172A",
    textMuted: "#475569",
    background: "#FFFFFF",
    backgroundAlt: "#F5F7FA",
    border: "#E2E8F0",
    dark: {
      primary: "#8FA8FF",
      text: "#E6EAF2",
      textMuted: "#A3ADBF",
      background: "#0B1020",
      backgroundAlt: "#121A2E",
      border: "#243049",
    },
  },
  sponsors: [
    {
      id: "apollo-claw",
      name: "Apollo Claw",
      url: "https://apolloclaw.ai",
      cta: { label: "Book a Discovery Call", href: "https://cal.com/therealdaveo/apollo-claw" },
      logo: "/sponsors/apollo-claw.svg",
    },
    {
      id: "dbdo",
      name: "Designs By Dave O",
      url: "https://www.designsbydaveo.com",
      cta: { label: "Schedule a Consultation", href: "https://www.designsbydaveo.com/schedule" },
      logo: "/sponsors/dbdo.svg",
    },
  ] satisfies Sponsor[],
  categories: [
    { slug: "models-tools", name: "Models and Tools", description: "New AI models, apps and features, and what they newly make possible", color: "#1A3FB0" },
    { slug: "agents", name: "Agents at Work", description: "AI agents doing real jobs: intake, follow-up, reporting, support", color: "#0F766E" },
    { slug: "costs", name: "Costs and Pricing", description: "Plan changes, usage prices, when to switch", color: "#A16207" },
    { slug: "privacy-risk", name: "Privacy and Risk", description: "Data policies, security incidents, regulation", color: "#B91C1C" },
    { slug: "search-marketing", name: "Search and Marketing", description: "How AI answers change the way customers find a business", color: "#7C3AED" },
    { slug: "worth-ignoring", name: "Worth Ignoring", description: "Loud stories that change nothing for most readers, and why", color: "#475569" },
    { slug: "tech", name: "Big Tech and Devices", description: "Phones, computers, chips, software and platform news", color: "#0369A1" },
    { slug: "everyday", name: "For Everyday Users", description: "Tips, scams to avoid, settings to change, features to try", color: "#15803D" },
    { slug: "resources", name: "Resources", description: "Guides, tool directory, glossary, price tracker", color: "#BE185D" },
  ] satisfies Category[],
  models: {
    filter: "claude-haiku-5-5",
    write: "claude-sonnet-5-6",
    check: "claude-opus-5-6",
  },
  limits: {
    maxBriefsPerDay: 15,
    draftScoreThreshold: 65,
    scoreWeights: { readerEffect: 35, sourceQuality: 25, novelty: 20, usefulness: 20 },
    monthlyCostAlertUsd: 150,
    monthlyCostCapUsd: 300,
    dailyCostCapUsd: 10,
    duplicateWindowDays: 14,
    maxMatchingWords: 8,
    heldStoryExpiryHours: 48,
  },
  // Stories that mention any of these always wait for a person.
  // The sponsors are added automatically. David supplies the competitor list.
  heldEntities: [] as string[],
  timeZone: "America/New_York",
} as const;

export type Site = typeof site;

export function allHeldEntities(): string[] {
  return [...site.sponsors.map((s) => s.name), ...site.heldEntities];
}

export function categoryBySlug(slug: string): Category | undefined {
  return site.categories.find((c) => c.slug === slug);
}
