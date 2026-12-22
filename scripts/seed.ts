// Loads the sample set into the database named in the environment.
// Safe to run twice. Use "npm run seed -- remove" to take the samples out.
import { createClient } from "@supabase/supabase-js";
import { loadSamples, removeSamples } from "../lib/content/seed";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY first.");
    process.exit(2);
  }
  const db = createClient(url, key, { auth: { persistSession: false } });
  if (process.argv[2] === "remove") {
    await removeSamples(db);
    console.log("Sample content removed.");
  } else {
    const { stories } = await loadSamples(db);
    console.log(`Loaded ${stories} sample stories.`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
