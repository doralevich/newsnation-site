import type { SupabaseClient } from "@supabase/supabase-js";
import { site } from "@/config/site";
import { createFetcher } from "@/lib/collect/fetcher";
import type { Settings } from "@/lib/settings";
import { anthropicSend } from "./anthropic";
import { dbLedger, dbScoreStore, dbWriteStore } from "./db-store";
import { runScore, runWrite, summarizeNewsroom } from "./jobs";
import { createAsk } from "./model";
import { pickPhoto } from "./photo";
import { releaseHeld } from "./release";
import { readSources } from "./sources";

// Builds the score and write jobs from their real parts. Used by the timer
// addresses and by the command line.

export async function scoreNow(db: SupabaseClient, key: string): Promise<Record<string, unknown>> {
  const send = anthropicSend(key);
  return summarizeNewsroom(await runScore(dbScoreStore(db), (runId) => createAsk(send, dbLedger(db), runId)));
}

export async function writeNow(db: SupabaseClient, key: string, settings: Settings, budgetMs?: number): Promise<Record<string, unknown>> {
  const send = anthropicSend(key);
  const fetcher = createFetcher({ agentName: site.crawler.name, contactUrl: `${site.url}${site.crawler.contactPath}`, timeoutMs: 8000 });
  const photoKey = process.env.PEXELS_API_KEY || null;
  const mode = site.autoPublish ? "auto" : settings.publishMode;
  const released = mode === "auto" ? await releaseHeld(db) : 0;
  const summary = summarizeNewsroom(
    await runWrite(dbWriteStore(db), {
      makeAsk: (runId) => createAsk(send, dbLedger(db), runId),
      readSources: (cluster) => readSources(cluster, fetcher),
      pickPhoto: (search, seed) => pickPhoto(search, seed, photoKey),
      mode,
      budgetMs,
    }),
  );
  return { ...summary, released };
}
