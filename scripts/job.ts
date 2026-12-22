// Entry point for the job commands. Each job checks the off switch first.
// The job bodies arrive in phases 3 to 5.
import { createClient } from "@supabase/supabase-js";
import { runJob } from "../lib/jobs/guard";
import { parseSettings, type Settings, type SettingsRow } from "../lib/settings";

const PHASE: Record<string, number> = { collect: 3, score: 3, write: 4, edition: 5 };

async function loadSettings(): Promise<Settings> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("database is not configured");
  const { data, error } = await createClient(url, key).from("settings").select("key, value");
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
    throw new Error(`job "${name}" is not built yet. It arrives in phase ${PHASE[name]}.`);
  });
  console.log(JSON.stringify(result));
}

main().catch((error) => {
  console.error(String(error instanceof Error ? error.message : error));
  process.exit(1);
});
