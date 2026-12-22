// Fails if an em dash appears in any copy, comment, prompt or document.
// AGENTS.md is written by the framework and is rewritten on every dev run.
import { textFiles } from "./files";

const EM_DASH = String.fromCharCode(0x2014);
const SKIP = [/^AGENTS\.md$/];

const hits: string[] = [];
for (const { path, text } of textFiles()) {
  if (SKIP.some((rule) => rule.test(path))) continue;
  text.split("\n").forEach((line, index) => {
    if (line.includes(EM_DASH)) hits.push(`${path}:${index + 1}`);
  });
}

if (hits.length > 0) {
  console.error("Em dash found:\n" + hits.join("\n"));
  process.exit(1);
}
console.log("Dash check passed.");
