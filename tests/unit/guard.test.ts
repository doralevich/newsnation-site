import { describe, expect, it, vi } from "vitest";
import { runJob } from "@/lib/jobs/guard";

const quiet = () => {};

describe("runJob", () => {
  it("does no work when the off switch is on", async () => {
    const work = vi.fn(async () => "ran");
    const result = await runJob("t", async () => ({ publishingEnabled: false, publishMode: "review" }), work, quiet);
    expect(result).toEqual({ status: "skipped", reason: "off-switch" });
    expect(work).not.toHaveBeenCalled();
  });

  it("does no work when settings cannot be read", async () => {
    const work = vi.fn(async () => "ran");
    const result = await runJob("t", async () => { throw new Error("down"); }, work, quiet);
    expect(result).toEqual({ status: "skipped", reason: "settings-unavailable" });
    expect(work).not.toHaveBeenCalled();
  });

  it("runs the work when publishing is enabled", async () => {
    const result = await runJob("t", async () => ({ publishingEnabled: true, publishMode: "review" }), async () => 7, quiet);
    expect(result).toEqual({ status: "done", value: 7 });
  });
});
