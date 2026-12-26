import { revalidateTag } from "next/cache";
import { CONTENT_TAG } from "@/lib/content";
import { runJob } from "@/lib/jobs/guard";
import { loadSettings } from "@/lib/load-settings";
import { apiKey } from "@/lib/newsroom/anthropic";
import { writeNow } from "@/lib/newsroom/run";
import { serviceClient } from "@/lib/supabase/server";

// The timer calls this address. See vercel.json for the schedule.
export const maxDuration = 300;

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
    const settings = await loadSettings();
    const result = await runJob("write", async () => settings, () => writeNow(db, key, settings));
    if (result.status === "skipped") return Response.json(result);
    if (Number(result.value.published ?? 0) + Number(result.value.released ?? 0) > 0) revalidateTag(CONTENT_TAG, "max");
    return Response.json(result.value);
  } catch (error) {
    console.error(`[write] failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    return Response.json({ status: "failed" }, { status: 500 });
  }
}
