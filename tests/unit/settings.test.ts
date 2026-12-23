import { describe, expect, it } from "vitest";
import { parseSettings, SAFE_SETTINGS } from "@/lib/settings";

describe("parseSettings", () => {
  it("reads the seeded values", () => {
    expect(parseSettings([
      { key: "publishing_enabled", value: true },
      { key: "publish_mode", value: "review" },
    ])).toEqual({ publishingEnabled: true, publishMode: "review" });
  });

  it("falls back to off and review when rows are missing or malformed", () => {
    expect(parseSettings([])).toEqual(SAFE_SETTINGS);
    expect(parseSettings([
      { key: "publishing_enabled", value: "yes" },
      { key: "publish_mode", value: "AUTO" },
    ])).toEqual(SAFE_SETTINGS);
  });

  it("turns on auto mode only for the exact value", () => {
    expect(parseSettings([{ key: "publish_mode", value: "auto" }]).publishMode).toBe("auto");
  });
});

describe("the secret key", () => {
  it("is refused when a publishable key was saved in its place", async () => {
    const { secretKey } = await import("@/lib/supabase/env");
    const before = { ...process.env };
    process.env.SUPABASE_SECRET_KEY = "sb_publishable_example";
    expect(secretKey()).toBeNull();
    process.env.SUPABASE_SECRET_KEY = "sb_secret_example";
    expect(secretKey()).toBe("sb_secret_example");
    delete process.env.SUPABASE_SECRET_KEY;
    expect(secretKey()).toBeNull();
    process.env = before;
  });
});
