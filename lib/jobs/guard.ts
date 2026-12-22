import type { SettingsLoader } from "@/lib/settings";

// Every job goes through runJob. It checks the off switch before any work,
// which is a CLAUDE.md hard rule.

export type JobResult<T> =
  | { status: "skipped"; reason: "off-switch" | "settings-unavailable" }
  | { status: "done"; value: T };

export type Logger = (message: string) => void;

export async function runJob<T>(
  name: string,
  loadSettings: SettingsLoader,
  work: () => Promise<T>,
  log: Logger = console.log,
): Promise<JobResult<T>> {
  let enabled: boolean;
  try {
    enabled = (await loadSettings()).publishingEnabled;
  } catch {
    log(`[${name}] skipped: settings could not be read`);
    return { status: "skipped", reason: "settings-unavailable" };
  }
  if (!enabled) {
    log(`[${name}] skipped: off switch is on`);
    return { status: "skipped", reason: "off-switch" };
  }
  const value = await work();
  return { status: "done", value };
}
