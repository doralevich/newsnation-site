import type { Snapshot, Story, Term, Tool } from "./types";

export type SearchResults = { stories: Story[]; tools: Tool[]; terms: Term[] };

function words(query: string): string[] {
  return query.toLowerCase().split(/[^a-z0-9$.]+/).filter((w) => w.length > 1);
}

function matchesAll(text: string, needles: string[]): boolean {
  const hay = text.toLowerCase();
  return needles.every((n) => hay.includes(n));
}

// Plain matching, used when there is no database and for resources.
export function searchStoriesInMemory(stories: Story[], query: string): Story[] {
  const needles = words(query);
  if (needles.length === 0) return [];
  return stories.filter((s) =>
    matchesAll([s.headline, s.shortVersion, s.whatChanged, s.doesItMatter, s.whatToDo].join(" "), needles),
  );
}

export function searchResources(snapshot: Snapshot, query: string): Pick<SearchResults, "tools" | "terms"> {
  const needles = words(query);
  if (needles.length === 0) return { tools: [], terms: [] };
  return {
    tools: snapshot.tools.filter((t) => matchesAll(`${t.name} ${t.whatItDoes} ${t.whoItSuits}`, needles)),
    terms: snapshot.glossary.filter((t) => matchesAll(`${t.term} ${t.definition}`, needles)),
  };
}
