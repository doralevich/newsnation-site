import type { SupabaseClient } from "@supabase/supabase-js";

// Publishes stories that were held only because a person had to look. Stories
// that failed a check keep their "Failed:" reason and stay held.
const WAITING = ["Passed every check.%", "Needs a person:%"];

export async function releaseHeld(db: SupabaseClient): Promise<number> {
  let released = 0;
  for (const reason of WAITING) {
    const now = new Date().toISOString();
    const { data, error } = await db
      .from("stories")
      .update({ status: "published", published_at: now, updated_at: now, hold_reason: null })
      .eq("status", "held")
      .eq("is_sample", false)
      .like("hold_reason", reason)
      .select("id");
    if (error) throw new Error(`release failed: ${error.message}`);
    released += data?.length ?? 0;
  }
  return released;
}
