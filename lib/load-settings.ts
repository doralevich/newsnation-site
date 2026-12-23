import "server-only";
import { parseSettings, SAFE_SETTINGS, type Settings, type SettingsRow } from "@/lib/settings";
import { serviceClient } from "@/lib/supabase/server";

export async function loadSettings(): Promise<Settings> {
  const supabase = serviceClient();
  if (!supabase) return SAFE_SETTINGS;
  const { data, error } = await supabase.from("settings").select("key, value");
  if (error) throw new Error(`settings read failed: ${error.message}`);
  // The table always holds its two rows. None means the key cannot see them.
  if (!data || data.length === 0) throw new Error("settings read returned no rows");
  return parseSettings((data ?? []) as SettingsRow[]);
}
