import { site } from "@/config/site";

// Every call to an AI model goes through ask(). It checks the spending caps
// before the call and records the cost after it, even when the call fails.
// The models have no tools and no keys, so text they read cannot make them act.

export type Step = "score" | "facts" | "draft" | "check";

export type Call = {
  step: Step;
  model: string;
  system: string;
  user: string;
  // A JSON schema for the answer.
  schema: Record<string, unknown>;
  maxTokens: number;
  effort: "low" | "medium" | "high";
};

export type Usage = { inputTokens: number; outputTokens: number };

// What the provider sent back. data is null when the answer cannot be used.
export type Reply = { data: unknown; usage: Usage; stop: string };

export type Send = (call: Call) => Promise<Reply>;

export type CostRow = { runId: string | null; step: Step; model: string; inputTokens: number; outputTokens: number; usd: number };

export type Ledger = {
  spentSince: (sinceIso: string) => Promise<number>;
  // Returns the id of the saved row.
  record: (row: CostRow) => Promise<string>;
};

export class BudgetStop extends Error {}
export class ModelFailed extends Error {}

export function costUsd(model: string, usage: Usage): number {
  const price = site.modelPrices[model];
  if (!price) throw new Error(`No price is set for model ${model}`);
  return (usage.inputTokens * price.input + usage.outputTokens * price.output) / 1_000_000;
}

// The offset of a time zone from UTC at a given moment, in milliseconds.
function zoneOffset(at: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(new Date(at));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second")) - Math.floor(at / 1000) * 1000;
}

// The moment the current day, or month, began in the site's time zone.
export function periodStart(now: number, period: "day" | "month", timeZone: string = site.timeZone): string {
  const local = new Date(now + zoneOffset(now, timeZone));
  const midnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), period === "day" ? local.getUTCDate() : 1);
  return new Date(midnight - zoneOffset(midnight, timeZone)).toISOString();
}

export type Spend = { dayUsd: number; monthUsd: number };

export async function loadSpend(ledger: Ledger, now: number): Promise<Spend> {
  const [dayUsd, monthUsd] = await Promise.all([ledger.spentSince(periodStart(now, "day")), ledger.spentSince(periodStart(now, "month"))]);
  return { dayUsd, monthUsd };
}

export function capReached(spend: Spend): string | null {
  if (spend.dayUsd >= site.limits.dailyCostCapUsd) return "The daily spending cap is reached";
  if (spend.monthUsd >= site.limits.monthlyCostCapUsd) return "The monthly spending cap is reached";
  return null;
}

export type Ask = {
  (call: Call): Promise<unknown>;
  // Ids of the cost rows written so far, so they can be tied to a story.
  costIds: () => string[];
  spentUsd: () => number;
};

export function createAsk(send: Send, ledger: Ledger, runId: string | null, now: () => number = Date.now): Ask {
  const ids: string[] = [];
  let spent = 0;
  const ask = async (call: Call): Promise<unknown> => {
    const stop = capReached(await loadSpend(ledger, now()));
    if (stop) throw new BudgetStop(stop);
    const reply = await send(call);
    const usd = costUsd(call.model, reply.usage);
    spent += usd;
    ids.push(await ledger.record({ runId, step: call.step, model: call.model, inputTokens: reply.usage.inputTokens, outputTokens: reply.usage.outputTokens, usd }));
    if (reply.data === null || reply.stop !== "end_turn") throw new ModelFailed(`The ${call.step} step got no usable answer (${reply.stop})`);
    return reply.data;
  };
  return Object.assign(ask, { costIds: () => [...ids], spentUsd: () => spent });
}
