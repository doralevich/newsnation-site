// Compares two headlines by the words they share. Rare words count for more
// than common ones, so "pendant" says more than "model". No AI model is used.

const STOP = new Set(
  (
    "a an the and or but of to in on at for from by with without into onto over under about after before as is are was were be been being it its this that these those " +
    "you your we our they their he she his her i me my us them who what when where why how which will would can could should may might must do does did done has have had " +
    "not no yes just now new more most less than then so too very also still even only up out off all any some each every other another own same such via per vs amid " +
    "ai says say said get gets got make makes made take takes use uses used using here there one two first next back way lot ton"
  ).split(" "),
);

function stem(word: string): string {
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 3 && word.endsWith("s") && !/(ss|us|is)$/.test(word)) return word.slice(0, -1);
  return word;
}

// The meaningful words of a headline, each once.
export function words(headline: string): string[] {
  const plain = headline
    .toLowerCase()
    .replace(/[\u2018\u2019']s\b/g, "")
    .replace(/[\u2018\u2019'\u201c\u201d"]/g, "");
  const found = plain.match(/[a-z0-9]+(?:[.-][a-z0-9]+)*/g) ?? [];
  const kept = found.flatMap((raw) => raw.split("-")).filter((word) => (word.length > 1 || /\d/.test(word)) && !STOP.has(word));
  return [...new Set(kept.map(stem))];
}

export type Weights = (word: string) => number;

// How much each word counts, from how many headlines in the set carry it.
export function weigh(headlines: string[][]): Weights {
  const seen = new Map<string, number>();
  for (const list of headlines) for (const word of list) seen.set(word, (seen.get(word) ?? 0) + 1);
  const total = headlines.length;
  return (word) => Math.log((total + 1) / ((seen.get(word) ?? 0) + 1)) + 0.2;
}

export type Match = { shared: number; score: number };

// score runs from 0 (nothing shared) to 1 (the same words).
export function compare(a: string[], b: string[], weight: Weights): Match {
  const other = new Set(b);
  const shared = a.filter((word) => other.has(word));
  if (shared.length === 0) return { shared: 0, score: 0 };
  const sum = (list: string[]) => list.reduce((total, word) => total + weight(word), 0);
  const both = sum(shared);
  const all = sum(a) + sum(b) - both;
  return { shared: shared.length, score: all > 0 ? both / all : 0 };
}
