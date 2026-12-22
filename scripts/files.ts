import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const BINARY = /\.(png|jpe?g|gif|webp|ico|woff2?|ttf|pdf)$/i;

// Tracked and new files, as text. Binary files and the lock file are skipped.
export function textFiles(): { path: string; text: string }[] {
  const list = execSync("git ls-files --cached --others --exclude-standard", { encoding: "utf8" })
    .split("\n")
    .filter((p) => p && !BINARY.test(p) && p !== "package-lock.json");
  const out: { path: string; text: string }[] = [];
  for (const path of list) {
    try {
      out.push({ path, text: readFileSync(path, "utf8") });
    } catch {
      // Deleted in the working tree but still in the index.
    }
  }
  return out;
}
