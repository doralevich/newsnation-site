export type Source = { outlet: string; title: string; url: string };

export type Correction = { note: string; reason: string | null; correctedAt: string };

// A photograph for a story. The credit names the source of the picture.
export type StoryImage = { src: string; alt: string; credit: string };

export type Story = {
  slug: string;
  category: string;
  headline: string;
  shortVersion: string;
  whatChanged: string;
  doesItMatter: string;
  whatToDo: string;
  sources: Source[];
  image: StoryImage | null;
  isSample: boolean;
  noindex: boolean;
  reviewedBy: string | null;
  publishedAt: string;
  updatedAt: string;
  topics: string[];
  corrections: Correction[];
};

export type Topic = { slug: string; name: string; summary: string; noindex: boolean; isSample: boolean };

export type Edition = {
  date: string;
  title: string;
  intro: string;
  storySlugs: string[];
  isSample: boolean;
};

export type Tool = {
  slug: string;
  name: string;
  whatItDoes: string;
  whoItSuits: string;
  priceNote: string;
  url: string;
  lastCheckedAt: string;
  isSample: boolean;
};

export type Price = {
  vendor: string;
  plan: string;
  unit: string;
  amountUsd: number;
  sourceUrl: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  lastCheckedAt: string;
  isSample: boolean;
};

export type Term = { slug: string; term: string; definition: string };

export type Snapshot = {
  stories: Story[];
  topics: Topic[];
  editions: Edition[];
  tools: Tool[];
  prices: Price[];
  glossary: Term[];
};

export const EMPTY_SNAPSHOT: Snapshot = { stories: [], topics: [], editions: [], tools: [], prices: [], glossary: [] };
