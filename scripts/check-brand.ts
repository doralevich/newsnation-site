// Fails if the brand name, domain or a sponsor name appears outside the
// config file. Documentation is allowed to name the project.
import { site } from "../config/site";
import { textFiles } from "./files";

const ALLOWED = [/^config\/site\.ts$/, /^docs\//, /^CLAUDE\.md$/, /^README\.md$/, /^AGENTS\.md$/];
const terms = [site.name, site.domain, site.publisher.name, ...site.sponsors.map((s) => s.name)];
const brandWord = site.name.split(".")[0] ?? site.name;
const needles = [...new Set([...terms, brandWord])].map((t) => t.toLowerCase());

const hits: string[] = [];
for (const { path, text } of textFiles()) {
  if (ALLOWED.some((rule) => rule.test(path))) continue;
  text.split("\n").forEach((line, index) => {
    const lower = line.toLowerCase();
    for (const needle of needles) {
      if (lower.includes(needle)) hits.push(`${path}:${index + 1}  contains "${needle}"`);
    }
  });
}

if (hits.length > 0) {
  console.error("Brand text found outside config/site.ts:\n" + hits.join("\n"));
  process.exit(1);
}
console.log("Brand check passed: brand text lives only in config/site.ts.");
