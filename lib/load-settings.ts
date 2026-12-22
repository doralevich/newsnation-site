import "server-only";
import { parseSettings, SAFE_SETTINGS, type Settings, type SettingsRow } from "@/lib/settings";
import { serviceClient } from "@/lib/supabase/server";

export async function loadSettings(): Promise<Settings> {
  const supabase = serviceClient();
  if (!supabase) return SAFE_SETTINGS;
  const { data, error } = await supabase.from("settings").select("key, value");
  if (error) throw new Error(`settings read failed: ${error.message}`);
  return parseSettings((data ?? []) as SettingsRow[]);
}
