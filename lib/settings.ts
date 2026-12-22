// Runtime settings stored in the settings table: the off switch and the publish mode.

export type PublishMode = "review" | "auto";

export type Settings = {
  publishingEnabled: boolean;
  publishMode: PublishMode;
};

// The safe defaults. Used when a row is missing, so a broken table can never
// turn automatic publishing on.
export const SAFE_SETTINGS: Settings = {
  publishingEnabled: false,
  publishMode: "review",
};

export type SettingsRow = { key: string; value: unknown };

export function parseSettings(rows: SettingsRow[]): Settings {
  const map = new Map(rows.map((r) => [r.key, r.value]));
  const enabled = map.get("publishing_enabled");
  const mode = map.get("publish_mode");
  return {
    publishingEnabled: enabled === true,
    publishMode: mode === "auto" ? "auto" : "review",
  };
}

export type SettingsLoader = () => Promise<Settings>;
