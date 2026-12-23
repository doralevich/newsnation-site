import { hash } from "@/lib/cover";
import type { StoryImage } from "@/lib/content/types";

// Our licensed stock photographs, with the topics each one suits. A headline
// from another outlet never uses that outlet's picture. It gets one of these.

type Stock = StoryImage & { topics: string[] };

const p = (n: string, alt: string, topics: string[]): Stock => ({ src: `/photos/s${n}.jpg`, alt, credit: "Pexels", topics });

export const LIBRARY: Stock[] = [
  p("15", "A robot hand and a human hand reach toward each other", ["agent", "assistant", "model", "claude", "gpt", "gemini", "ai"]),
  p("17", "A close view of a computer motherboard and its processor socket", ["chip", "nvidia", "gpu", "hardware", "processor", "export", "semiconductor", "data center"]),
  p("10", "Lines of code projected across a woman's face", ["security", "hack", "cyberattack", "privacy", "breach", "code"]),
  p("07", "A person counts dollar bills", ["price", "cost", "month", "billion", "million", "funding", "raise", "revenue", "pay"]),
  p("12", "A man studies a chess board across from a robot arm", ["robot", "reasoning", "benchmark", "math", "science", "research"]),
  p("08", "A person checks a phone next to a laptop and printed charts", ["phone", "app", "android", "iphone", "search", "click", "traffic"]),
  p("19", "A woman stands in front of projected code", ["developer", "coding", "software", "api", "open source"]),
  p("16", "A small white robot with large round eyes", ["pendant", "wearable", "device", "glasses", "gadget", "toy"]),
  p("09", "A hand points a pen at printed bar charts", ["report", "study", "survey", "growth", "jump", "market"]),
  p("11", "A dark monitor filled with rows of system text", ["server", "cloud", "outage", "aws", "azure", "infrastructure"]),
  p("04", "Colleagues shake hands across a meeting table", ["deal", "partner", "acquire", "merger", "contract", "senate", "congress", "law"]),
  p("13", "Two women look at a laptop screen together", ["student", "school", "team", "work", "office", "customer"]),
  p("18", "A desk with two monitors lit in blue light", ["video", "image", "music", "creative", "design"]),
  p("20", "A man repairs a small device at a lit workbench", ["build", "repair", "maker", "tool"]),
  p("05", "Hands type on a laptop in front of two monitors", []),
  p("02", "A person works on a laptop at a white desk, seen from above", []),
  p("06", "A team works on laptops and tablets around a wooden table, seen from above", []),
  p("14", "A team reviews printed charts around a table, seen from above", []),
  p("03", "A person at a round table uses a phone and a laptop", []),
  p("01", "A hand writes in a notebook beside printed charts and a laptop", []),
];

function has(text: string, topic: string): boolean {
  return new RegExp(`(^|[^a-z0-9])${topic.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i").test(text);
}

// The best unused photo for a headline. "used" is filled in as photos are
// handed out, so one page does not repeat a picture until it has shown them all.
export function photoFor(headline: string, used: Set<string>): StoryImage {
  const free = LIBRARY.filter((photo) => !used.has(photo.src));
  const pool = free.length > 0 ? free : LIBRARY;
  const scored = pool.map((photo) => ({ photo, hits: photo.topics.filter((topic) => has(headline, topic)).length }));
  const best = Math.max(...scored.map((s) => s.hits));
  const choices = scored.filter((s) => s.hits === best).map((s) => s.photo);
  // With no topic match, prefer the general office pictures.
  const general = best === 0 ? choices.filter((photo) => photo.topics.length === 0) : [];
  const from = general.length > 0 ? general : choices;
  const pick = from[hash(headline) % from.length] as Stock;
  used.add(pick.src);
  return { src: pick.src, alt: pick.alt, credit: pick.credit };
}
