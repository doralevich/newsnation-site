import { runJob } from "@/lib/jobs/guard";
import { loadSettings } from "@/lib/load-settings";
import { apiKey } from "@/lib/newsroom/anthropic";
import { scoreNow } from "@/lib/newsroom/run";
import { serviceClient } from "@/lib/supabase/server";

// The timer calls this address. See vercel.json for the schedule.
export const maxDuration = 120;

export async function GET(request: Request) {
  // When a timer secret is set, only the timer may start the job. Either way
  // the job refuses to run twice within ten minutes and stops at the spending caps.
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ status: "refused" }, { status: 401 });
  }
  const db = serviceClient();
  const key = apiKey();
  if (!db || !key) return Response.json({ status: "not-configured" }, { status: 503 });

  try {
    const result = await runJob("score", loadSettings, () => scoreNow(db, key));
    return Response.json(result.status === "skipped" ? result : result.value);
  } catch (error) {
    console.error(`[score] failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    return Response.json({ status: "failed" }, { status: 500 });
  }
}
