import "server-only";
import { must } from "@/lib/jobs/runs";
import { serviceClient } from "@/lib/supabase/server";
import { periodStart } from "./model";

// Reads for the review queue and the cost page. Call only after requireAdmin.

export type ReviewStory = {
  id: string;
  slug: string;
  category: string;
  headline: string;
  shortVersion: string;
  whatChanged: string;
  doesItMatter: string;
  whatToDo: string;
  sources: { outlet: string; title: string; url: string }[];
  image: { src: string; alt: string; credit: string } | null;
  holdReason: string | null;
  createdAt: string;
  checks: { name: string; passed: boolean; reason: string }[];
  facts: { statement: string; sourceUrl: string; supportingWords: string }[];
  costUsd: number;
};

type Row = {
  id: string;
  slug: string;
  category: string;
  headline: string;
  short_version: string;
  what_changed: string;
  does_it_matter: string;
  what_to_do: string;
  sources: ReviewStory["sources"] | null;
  image_url: string | null;
  image_alt: string | null;
  image_credit: string | null;
  hold_reason: string | null;
  created_at: string;
  story_checks: { check_name: string; passed: boolean; reason: string | null }[] | null;
  facts: { statement: string; source_url: string; supporting_words: string }[] | null;
  costs: { usd: number }[] | null;
};

export async function loadReviewQueue(): Promise<ReviewStory[] | null> {
  const db = serviceClient();
  if (!db) return null;
  const rows = must(
    "review read",
    await db
      .from("stories")
      .select("id, slug, category, headline, short_version, what_changed, does_it_matter, what_to_do, sources, image_url, image_alt, image_credit, hold_reason, created_at, story_checks(check_name, passed, reason), facts(statement, source_url, supporting_words), costs(usd)")
      .eq("status", "held")
      .eq("is_sample", false)
      .order("created_at", { ascending: false })
      .limit(40),
  ) as Row[];
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    category: row.category,
    headline: row.headline,
    shortVersion: row.short_version,
    whatChanged: row.what_changed,
    doesItMatter: row.does_it_matter,
    whatToDo: row.what_to_do,
    sources: row.sources ?? [],
    image: row.image_url ? { src: row.image_url, alt: row.image_alt ?? "", credit: row.image_credit ?? "" } : null,
    holdReason: row.hold_reason,
    createdAt: row.created_at,
    checks: (row.story_checks ?? []).map((c) => ({ name: c.check_name, passed: c.passed, reason: c.reason ?? "" })),
    facts: (row.facts ?? []).map((f) => ({ statement: f.statement, sourceUrl: f.source_url, supportingWords: f.supporting_words })),
    costUsd: (row.costs ?? []).reduce((sum, c) => sum + Number(c.usd), 0),
  }));
}

export type StepCost = { step: string; model: string; calls: number; inputTokens: number; outputTokens: number; usd: number };
export type CostCall = { at: string; step: string; model: string; inputTokens: number; outputTokens: number; usd: number };
export type CostReport = { dayUsd: number; monthUsd: number; monthBySteps: StepCost[]; storiesThisMonth: number; recent: CostCall[] };

export async function loadCosts(now: number): Promise<CostReport | null> {
  const db = serviceClient();
  if (!db) return null;
  const day = periodStart(now, "day");
  const month = periodStart(now, "month");
  const [dayUsd, steps, recent, stories] = await Promise.all([
    db.rpc("cost_since", { since: day }),
    db.rpc("cost_by_step", { since: month }),
    db.from("costs").select("created_at, step, model, input_tokens, output_tokens, usd").order("created_at", { ascending: false }).limit(30),
    db.from("stories").select("id", { count: "exact", head: true }).eq("is_sample", false).gte("created_at", month),
  ]);
  const stepRows = must("cost read", steps) as { step: string; model: string; calls: number; input_tokens: number; output_tokens: number; usd: number }[];
  const monthBySteps = stepRows.map((r) => ({ step: r.step, model: r.model, calls: Number(r.calls), inputTokens: Number(r.input_tokens), outputTokens: Number(r.output_tokens), usd: Number(r.usd) }));
  const recentRows = must("cost read", recent) as { created_at: string; step: string; model: string; input_tokens: number; output_tokens: number; usd: number }[];
  return {
    dayUsd: Number(must("cost read", dayUsd) ?? 0),
    monthUsd: monthBySteps.reduce((sum, r) => sum + r.usd, 0),
    monthBySteps,
    storiesThisMonth: stories.count ?? 0,
    recent: recentRows.map((r) => ({ at: r.created_at, step: r.step, model: r.model, inputTokens: r.input_tokens, outputTokens: r.output_tokens, usd: Number(r.usd) })),
  };
}
