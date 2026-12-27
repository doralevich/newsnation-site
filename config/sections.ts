// The reader-facing sections that sit beside the story categories. Each one
// gathers headlines by matching words, or by the kind of source they come from.

// "exact" keywords match only as written, capitals included. A tier match can
// also require a keyword, to keep off-subject stories from broad feeds out.
// A "sources" match takes everything from the named feeds, plus any headline
// elsewhere that has one of the keywords. "exclude" words keep a headline out.
export type SectionMatch =
  | { keywords: string[]; exact?: boolean }
  | { tier: 1 | 2; keywords?: string[] }
  | { sources: string[]; keywords: string[]; exact?: boolean; exclude?: string[] };

// The feeds of Israeli technology outlets. The names match config/sources.ts.
export const israelFeeds = ["CTech", "NoCamels", "Geektime", "The Times of Israel Tech", "ISRAEL21c"];

// Words that mark a headline as being about AI.
const aiWords = [
  "ai",
  "a.i.",
  "artificial intelligence",
  "machine learning",
  "model",
  "models",
  "llm",
  "llms",
  "chatbot",
  "chatbots",
  "agent",
  "agents",
  "agentic",
  "robot",
  "robots",
  "robotics",
  "neural",
  "gpu",
  "gpus",
  "chip",
  "chips",
  "data center",
  "data centers",
  "openai",
  "chatgpt",
  "gpt",
  "anthropic",
  "claude",
  "gemini",
  "deepmind",
  "copilot",
  "nvidia",
  "mistral",
  "perplexity",
  "llama",
  "grok",
  "xai",
  "deepseek",
  "hugging face",
];

export type Section = {
  slug: string;
  name: string;
  description: string;
  match: SectionMatch;
  // A company's own mark, shown on its card. It stays that company's trademark.
  logo?: string;
  // Our licensed stock photograph for the section.
  image?: { src: string; alt: string };
};

export type SectionGroup = {
  slug: string;
  name: string;
  description: string;
  sections: Section[];
};

export const sectionGroups: SectionGroup[] = [
  {
    slug: "companies",
    name: "AI companies",
    description:
      "What each of the big AI companies is shipping, and what it changes for a business",
    sections: [
      {
        slug: "anthropic",
        logo: "/logos/anthropic.svg",
        name: "Anthropic",
        description:
          "Claude models and tools, and what each release changes for a business",
        match: { keywords: ["anthropic", "claude"] },
      },
      {
        slug: "openai",
        logo: "/logos/openai.svg",
        name: "OpenAI",
        description: "ChatGPT and the models behind it, in plain English",
        match: { keywords: ["openai", "chatgpt", "gpt", "sora"] },
      },
      {
        slug: "gemini",
        logo: "/logos/googlegemini.svg",
        name: "Gemini",
        description: "Google's AI across Search, Workspace and Android",
        match: { keywords: ["gemini", "deepmind", "google"] },
      },
      {
        slug: "perplexity",
        logo: "/logos/perplexity.svg",
        name: "Perplexity",
        description:
          "AI search and answers, and what they mean for being found",
        match: { keywords: ["Perplexity"], exact: true },
      },
    ],
  },
  {
    slug: "trending",
    name: "New and hot",
    description: "What just came out, and what everyone is talking about",
    sections: [
      {
        slug: "whats-new",
        name: "What's new?",
        description: "The latest announcements, straight from the AI companies",
        match: { tier: 1 },
      },
      {
        slug: "whats-hot",
        name: "What's hot?",
        description: "What the technology press is covering right now",
        match: { tier: 2, keywords: aiWords },
      },
      {
        slug: "israel-innovation",
        image: { src: "/photos/s06.jpg", alt: "A team works on laptops and tablets around a wooden table, seen from above" },
        name: "Israel Innovation",
        description: "Startups, AI and new technology from Israel",
        match: {
          sources: israelFeeds,
          keywords: ["Israel", "Israeli", "Tel Aviv"],
          exact: true,
          // This section is about technology and business, not the conflict or politics.
          exclude: ["war", "wars", "military", "army", "idf", "gaza", "hamas", "hezbollah", "iran", "iranian", "strike", "strikes", "missile", "missiles", "hostage", "hostages", "attack", "attacks", "terror", "terrorist", "killed", "netanyahu", "knesset", "election", "elections", "protest", "protests", "ceasefire", "troops", "soldiers", "weapon", "weapons"],
        },
      },
      {
        slug: "wearables",
        name: "Wearables",
        description:
          "AI glasses, pendants and watches, and which are worth buying",
        match: {
          keywords: [
            "wearable",
            "wearables",
            "glasses",
            "pendant",
            "smartwatch",
            "watch",
            "earbuds",
            "headset",
          ],
        },
      },
      {
        slug: "vps",
        name: "VPS",
        description:
          "Running AI on your own private server: what it costs and when it makes sense",
        match: {
          keywords: [
            "vps",
            "private server",
            "private servers",
            "own server",
            "own servers",
            "own hardware",
            "self-hosted",
            "self-hosting",
            "self-host",
            "on-premises",
            "on-prem",
            "local model",
            "local models",
            "locally",
            "open-weight",
            "open-weights",
          ],
        },
      },
    ],
  },
  {
    slug: "ai-for",
    name: "AI for your profession",
    description: "What AI changes for the work you do every day",
    sections: [
      {
        slug: "law-firms",
        image: { src: "/photos/p-law-firms.jpg", alt: "A bronze statue of Lady Justice holding her scales" },
        name: "AI for law firms",
        description:
          "Intake, research and drafting, with client confidentiality first",
        match: {
          keywords: [
            "law firm",
            "law firms",
            "legal",
            "lawyer",
            "lawyers",
            "attorney",
            "attorneys",
            "paralegal",
            "paralegals",
          ],
        },
      },
      {
        slug: "accounting-firms",
        image: { src: "/photos/p-accounting-firms.jpg", alt: "Tax forms and a calculator on a white desk" },
        name: "AI for accounting firms",
        description: "Bookkeeping, tax season and client questions",
        match: {
          keywords: [
            "accounting",
            "accountant",
            "accountants",
            "tax",
            "taxes",
            "bookkeeping",
            "audit",
            "finance",
            "financial",
          ],
        },
      },
      {
        slug: "insurance-agents",
        image: { src: "/photos/p-insurance-agents.jpg", alt: "A person hands a printed form across a desk" },
        name: "AI for insurance agents",
        description: "Quotes, renewals and follow-up",
        match: {
          keywords: [
            "insurance",
            "insurer",
            "insurers",
            "claims",
            "underwriting",
          ],
        },
      },
      {
        slug: "real-estate-agents",
        image: { src: "/photos/p-real-estate-agents.jpg", alt: "Two people shake hands as one holds a set of keys" },
        name: "AI for real estate agents",
        description: "Listings, leads and showing schedules",
        match: {
          keywords: [
            "real estate",
            "realtor",
            "realtors",
            "housing",
            "mortgage",
            "property",
          ],
        },
      },
      {
        slug: "medical-practices",
        image: { src: "/photos/p-medical-practices.jpg", alt: "A doctor in a white coat with a stethoscope" },
        name: "AI for medical practices",
        description:
          "Scheduling, notes and patient messages, with privacy rules in mind",
        match: {
          keywords: [
            "medical",
            "health",
            "healthcare",
            "doctor",
            "doctors",
            "patient",
            "patients",
            "clinical",
            "hospital",
            "hospitals",
          ],
        },
      },
      {
        slug: "students",
        image: { src: "/photos/p-students.jpg", alt: "A student takes notes during a video lesson on a laptop" },
        name: "AI for students",
        description: "Studying and writing with AI, without cutting corners",
        match: {
          keywords: [
            "student",
            "students",
            "school",
            "schools",
            "education",
            "homework",
            "college",
            "university",
            "teacher",
            "teachers",
          ],
        },
      },
      {
        slug: "recruiters",
        image: { src: "/photos/p-recruiters.jpg", alt: "Two people shake hands across a table at an interview" },
        name: "AI for recruiters",
        description: "Sourcing, screening and outreach",
        match: {
          keywords: [
            "hiring",
            "recruiter",
            "recruiters",
            "recruiting",
            "recruitment",
            "resume",
            "resumes",
            "job market",
            "job seekers",
            "job applicants",
            "job interviews",
            "workforce",
            "layoffs",
          ],
        },
      },
    ],
  },
];

export function groupBySlug(slug: string): SectionGroup | undefined {
  return sectionGroups.find((group) => group.slug === slug);
}

export function sectionBySlug(
  group: string,
  slug: string,
): Section | undefined {
  return groupBySlug(group)?.sections.find((section) => section.slug === slug);
}

// Sections that also get their own item in the menu.
export const menuSections: { group: string; slug: string }[] = [{ group: "trending", slug: "israel-innovation" }];

export function sectionPath(group: SectionGroup, section: Section): string {
  return `/${group.slug}/${section.slug}`;
}
