import { allHeldEntities, categoryBySlug, site } from "@/config/site";
import { compare, weigh, words } from "@/lib/group/similarity";
import type { Check, Draft, Fact, SourceText } from "./types";

// The checks that plain code can make. Each returns a pass or a fail with a
// reason a person can read. The model fact check is a separate step.

function plain(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019\u201b`]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

// True when the supporting words appear in the source text, word for word.
export function quoteFound(supportingWords: string, sourceText: string): boolean {
  const needle = plain(supportingWords).replace(/^["']+|["'.]+$/g, "");
  return needle.split(" ").length >= 4 && plain(sourceText).includes(needle);
}

// Keeps only facts whose supporting words are really in the named source.
export function verifiedFacts(facts: Fact[], sources: SourceText[]): Fact[] {
  const byUrl = new Map(sources.map((s) => [s.url, s.text]));
  return facts.filter((fact) => {
    const text = byUrl.get(fact.sourceUrl);
    return text !== undefined && fact.statement.trim().length > 0 && quoteFound(fact.supportingWords, text);
  });
}

function tokens(text: string): string[] {
  return plain(text).match(/[a-z0-9]+(?:['.-][a-z0-9]+)*/g) ?? [];
}

export function storyText(draft: Draft): string {
  return [draft.headline, draft.shortVersion, draft.whatChanged, draft.doesItMatter, draft.whatToDo].join("\n\n");
}

// The longest run of words the draft shares with any source, outside quotation marks.
export function sharedRun(draftText: string, sourceTexts: string[]): { length: number; words: string; all: string[] } {
  const unquoted = plain(draftText).replace(/"[^"]{0,400}"/g, " | ");
  const size = site.limits.maxMatchingWords;
  const grams = new Set<string>();
  for (const text of sourceTexts) {
    const list = tokens(text);
    for (let i = 0; i + size <= list.length; i++) grams.add(list.slice(i, i + size).join(" "));
  }
  // Every separate run, so the writer can fix them all in one pass.
  const runs: string[] = [];
  for (const part of unquoted.split("|")) {
    const list = tokens(part);
    let run = 0;
    for (let i = 0; i + size <= list.length; i++) {
      if (grams.has(list.slice(i, i + size).join(" "))) run = run === 0 ? size : run + 1;
      else {
        if (run > 0) runs.push(list.slice(i - 1 + size - run, i - 1 + size).join(" "));
        run = 0;
      }
    }
    if (run > 0) runs.push(list.slice(list.length - run).join(" "));
  }
  const count = (words: string) => words.split(" ").length;
  const all = [...runs].sort((x, y) => count(y) - count(x));
  const longest = all[0];
  return longest ? { length: count(longest), words: longest, all } : { length: 0, words: "", all };
}

export function longestSharedRun(draftText: string, sourceTexts: string[]): number {
  return sharedRun(draftText, sourceTexts).length;
}

const SENSITIVE: [string, RegExp][] = [
  ["a lawsuit or court case", /\b(lawsuit|sues?|sued|suing|court|judge|settle[sd]?|settlement|plaintiff|antitrust)\b/i],
  ["a crime", /\b(arrest(ed)?|indict(ed|ment)?|charged with|fraud|criminal|convicted|felony|theft)\b/i],
  ["a death", /\b(dies|died|death|dead|killed|suicide)\b/i],
  ["layoffs", /\b(layoffs?|laid off|job cuts|cutting jobs|fired)\b/i],
  ["an election", /\b(elections?|ballot|voters?|campaign ad)\b/i],
  ["a medical claim", /\b(diagnos\w+|treatment|cure[sd]?|patients?|clinical|FDA|medication|therapy)\b/i],
  ["an investment claim", /\b(stock price|shares (rose|fell|jumped|dropped)|invest(ors? should|ment advice)|buy the stock|IPO)\b/i],
  ["an unconfirmed report", /\b(reportedly|rumou?r(ed|s)?|leak(ed|s)?|unconfirmed|sources say|people familiar)\b/i],
  ["an accusation", /\b(accus(ed|es|ation)|alleg(ed|es|ation)|scandal|whistleblower|misconduct)\b/i],
];

// Topics that are flagged for a person. In auto mode they still publish.
export function sensitiveTopics(text: string): string[] {
  return SENSITIVE.filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
}

export function heldEntities(text: string): string[] {
  const lower = text.toLowerCase();
  return allHeldEntities().filter((name) => lower.includes(name.toLowerCase()));
}

export function styleProblems(draft: Draft, category: string): string[] {
  const problems: string[] = [];
  if (draft.headline.length > 70) problems.push(`The headline is ${draft.headline.length} characters. The limit is 70.`);
  if (draft.headline.trim().length < 15) problems.push("The headline is too short.");
  if (/[\u2013\u2014]/.test(storyText(draft))) problems.push("The text contains a long dash.");
  if (/[*_#`]{2,}|^\s*[-*] /m.test(storyText(draft))) problems.push("The text contains formatting marks.");
  for (const [name, value] of [["short version", draft.shortVersion], ["what changed", draft.whatChanged], ["does it matter", draft.doesItMatter], ["what to do", draft.whatToDo]] as const) {
    if (value.trim().length < 10) problems.push(`The "${name}" part is empty.`);
  }
  if (!categoryBySlug(category)) problems.push("The category is not one of ours.");
  return problems;
}

// A feed's name without the label we give it, so "The Verge AI" reads "The Verge".
export function outletName(outlet: string): string {
  return outlet.replace(/\s+AI$/, "").trim();
}

// One official source, or two independent press outlets, or one press outlet
// from our source list that the story names in its first paragraph.
export function sourceRule(facts: Fact[], sources: SourceText[], draft?: Draft): Check {
  const used = sources.filter((s) => facts.some((f) => f.sourceUrl === s.url));
  const official = used.filter((s) => s.kind === "official" || s.kind === "research");
  const press = new Set(used.filter((s) => s.kind === "press").map((s) => s.outlet));
  if (official.length > 0) return { name: "sources", passed: true, reason: `Official source: ${official[0]?.outlet}.` };
  if (press.size >= 2) return { name: "sources", passed: true, reason: `${press.size} independent press outlets.` };
  if (used.length === 0) return { name: "sources", passed: false, reason: "No source backed any fact." };
  const [only] = [...press];
  if (!only) return { name: "sources", passed: false, reason: `No official or press source: ${used.map((s) => s.outlet).join(", ")}.` };
  const name = outletName(only);
  const opening = (draft?.whatChanged ?? "").split(/\n\s*\n/)[0] ?? "";
  if (opening.toLowerCase().includes(name.toLowerCase())) return { name: "sources", passed: true, reason: `One press outlet, named in the first paragraph: ${name}.` };
  return { name: "sources", passed: false, reason: `Only one press source: ${used.map((s) => s.outlet).join(", ")}. The first paragraph must name ${name} as the source of the report.` };
}

// A headline already covered in the duplicate window, or null.
export function duplicateOf(headline: string, recent: string[]): string | null {
  const mine = words(headline);
  const lists = recent.map(words);
  const weight = weigh([mine, ...lists]);
  let best: { headline: string; score: number } | null = null;
  recent.forEach((other, index) => {
    const match = compare(mine, lists[index] ?? [], weight);
    if (match.shared >= 3 && match.score >= 0.55 && (!best || match.score > best.score)) best = { headline: other, score: match.score };
  });
  return (best as { headline: string } | null)?.headline ?? null;
}

export function codeChecks(input: { draft: Draft; category: string; facts: Fact[]; sources: SourceText[]; recentHeadlines: string[] }): Check[] {
  const { draft, category, facts, sources, recentHeadlines } = input;
  const text = storyText(draft);
  const style = styleProblems(draft, category);
  const run = sharedRun(text, sources.map((s) => s.text));
  const duplicate = duplicateOf(draft.headline, recentHeadlines);
  const topics = sensitiveTopics(`${text}\n${facts.map((f) => f.statement).join("\n")}`);
  const held = heldEntities(text);
  return [
    sourceRule(facts, sources, draft),
    { name: "style", passed: style.length === 0, reason: style.join(" ") || "Format and voice rules met." },
    { name: "copying", passed: run.length === 0, reason: run.length === 0 ? "No long run of words matches a source." : `A run of ${run.length} words matches a source. Say this part in your own words: ${run.words}${run.all.length > 1 ? `. Also say these parts in your own words: ${run.all.slice(1, 6).join(" | ")}` : ""}` },
    { name: "duplicate", passed: duplicate === null, reason: duplicate ? `Close to a recent story: ${duplicate}` : `No similar story in the past ${site.limits.duplicateWindowDays} days.` },
    { name: "sensitive", passed: topics.length === 0, reason: topics.length ? `Touches on ${topics.join(", ")}. A person must review it.` : "No sensitive topic found." },
    { name: "held-names", passed: held.length === 0, reason: held.length ? `Mentions ${held.join(", ")}. A person must review it.` : "No held name mentioned." },
  ];
}
