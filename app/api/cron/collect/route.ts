import { revalidateTag } from "next/cache";
import { site } from "@/config/site";
import { launchSources } from "@/config/sources";
import { dbCollectStore } from "@/lib/collect/db-store";
import { createFetcher } from "@/lib/collect/fetcher";
import { runCollect, summarize } from "@/lib/collect/job";
import { HEADLINES_TAG } from "@/lib/headlines";
import { runJob } from "@/lib/jobs/guard";
import { loadSettings } from "@/lib/load-settings";
import { serviceClient } from "@/lib/supabase/server";

// The timer calls this address. See vercel.json for the schedule.
export const maxDuration = 120;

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
    const result = await runJob("collect", loadSettings, () => {
      const fetcher = createFetcher({
        agentName: site.crawler.name,
        contactUrl: `${site.url}${site.crawler.contactPath}`,
        timeoutMs: 5000,
      });
      return runCollect(dbCollectStore(db), fetcher, launchSources);
    });
    if (result.status === "skipped") return Response.json(result);
    if (result.value.status === "done" && result.value.report.added > 0)
      revalidateTag(HEADLINES_TAG, "max");
    return Response.json(summarize(result.value));
  } catch (error) {
    console.error(
      `[collect] failed: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
    return Response.json({ status: "failed" }, { status: 500 });
  }
}
