import { randomUUID } from "node:crypto";
import { dbGroupStore } from "@/lib/group/db-store";
import { runGroup, summarizeGroup } from "@/lib/group/job";
import { runJob } from "@/lib/jobs/guard";
import { loadSettings } from "@/lib/load-settings";
import { serviceClient } from "@/lib/supabase/server";

// The timer calls this address. See vercel.json for the schedule.
export const maxDuration = 60;

export async function GET(request: Request) {
  // When a timer secret is set, only the timer may start the job. Either way
  // the job refuses to run twice within ten minutes.
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ status: "refused" }, { status: 401 });
  }
  const db = serviceClient();
  if (!db) return Response.json({ status: "not-configured" }, { status: 503 });

  try {
    const result = await runJob("group", loadSettings, () => runGroup(dbGroupStore(db), randomUUID));
    if (result.status === "skipped") return Response.json(result);
    return Response.json(summarizeGroup(result.value));
  } catch (error) {
    console.error(`[group] failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    return Response.json({ status: "failed" }, { status: 500 });
  }
}
