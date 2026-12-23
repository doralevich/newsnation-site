import type { SupabaseClient } from "@supabase/supabase-js";

// Every job records each run: when it started, how it ended and what it cost.

export type RunStatus = "done" | "failed";

export type RunLog = {
  lastRunStartedAt: () => Promise<string | null>;
  startRun: () => Promise<string>;
  finishRun: (runId: string, status: RunStatus, detail: Record<string, unknown>) => Promise<void>;
};

export function must<T>(label: string, result: { data: T | null; error: { message: string } | null }): T {
  if (result.error) throw new Error(`${label} failed: ${result.error.message}`);
  return result.data as T;
}

export function runLog(db: SupabaseClient, job: string): RunLog {
  return {
    async lastRunStartedAt() {
      const rows = must(
        "run read",
        await db.from("runs").select("started_at").eq("job_name", job).in("status", ["started", "done"]).order("started_at", { ascending: false }).limit(1),
      ) as { started_at: string }[];
      return rows[0]?.started_at ?? null;
    },

    async startRun() {
      const rows = must("run start", await db.from("runs").insert({ job_name: job, status: "started" }).select("id")) as { id: string }[];
      const id = rows[0]?.id;
      if (!id) throw new Error("run start failed: no row returned");
      return id;
    },

    async finishRun(runId, status, detail) {
      must("run finish", await db.from("runs").update({ status, detail, finished_at: new Date().toISOString() }).eq("id", runId).select("id"));
    },
  };
}
