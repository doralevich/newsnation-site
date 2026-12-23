// Entry point for the job commands. Each job checks the off switch first.
// Collect, group, score and write are built. The daily edition arrives in phase 5.
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { site } from "../config/site";
import { launchSources } from "../config/sources";
import { dbCollectStore } from "../lib/collect/db-store";
import { createFetcher } from "../lib/collect/fetcher";
import { runCollect, summarize } from "../lib/collect/job";
import { dbGroupStore } from "../lib/group/db-store";
import { runGroup, summarizeGroup } from "../lib/group/job";
import { runJob } from "../lib/jobs/guard";
import { scoreNow, writeNow } from "../lib/newsroom/run";
import { parseSettings, type Settings, type SettingsRow } from "../lib/settings";

const PHASE: Record<string, number> = { collect: 3, group: 3, score: 3, write: 4, edition: 5 };

function database() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key || key.startsWith("sb_publishable_")) throw new Error("database is not configured: the secret key is missing or is not a secret key");
  return createClient(url, key, { auth: { persistSession: false } });
}

async function loadSettings(): Promise<Settings> {
  const { data, error } = await database().from("settings").select("key, value");
  if (error) throw new Error(error.message);
  return parseSettings((data ?? []) as SettingsRow[]);
}

async function main() {
  const name = process.argv[2] ?? "";
  if (!(name in PHASE)) {
    console.error(`Unknown job "${name}". Known jobs: ${Object.keys(PHASE).join(", ")}`);
    process.exit(2);
  }
  const result = await runJob(name, loadSettings, async () => {
    if (name === "collect") {
      const fetcher = createFetcher({ agentName: site.crawler.name, contactUrl: `${site.url}${site.crawler.contactPath}`, timeoutMs: 5000 });
      return summarize(await runCollect(dbCollectStore(database()), fetcher, launchSources));
    }
    if (name === "group") return summarizeGroup(await runGroup(dbGroupStore(database()), randomUUID));
    if (name === "score" || name === "write") {
      const key = process.env.ANTHROPIC_API_KEY;
      if (!key) throw new Error("the AI key is not set");
      return name === "score" ? scoreNow(database(), key) : writeNow(database(), key, await loadSettings(), 10 * 60 * 1000);
    }
    throw new Error(`job "${name}" is not built yet. It arrives in phase ${PHASE[name]}.`);
  });
  console.log(JSON.stringify(result));
}

main().catch((error) => {
  console.error(String(error instanceof Error ? error.message : error));
  process.exit(1);
});
