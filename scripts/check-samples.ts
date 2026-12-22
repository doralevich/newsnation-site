// Fails if any sample story could be indexed or mistaken for real news.
// Runs before every build.
import { sampleEditions, samplePrices, sampleStories, sampleTools, sampleTopics } from "../lib/content/samples";
import { indexable } from "../lib/seo";

const problems: string[] = [];
const slugs = new Set<string>();

for (const story of sampleStories) {
  if (!story.isSample) problems.push(`${story.slug}: not marked as a sample`);
  if (!story.noindex) problems.push(`${story.slug}: not marked noindex`);
  if (indexable(story)) problems.push(`${story.slug}: would be indexable`);
  if (!/-s\d\d$/.test(story.slug)) problems.push(`${story.slug}: slug does not end in a sample number`);
  if (slugs.has(story.slug)) problems.push(`${story.slug}: slug is used twice`);
  slugs.add(story.slug);
  for (const source of story.sources) {
    if (new URL(source.url).hostname !== "example.com") problems.push(`${story.slug}: source ${source.url} is not on example.com`);
  }
}
for (const [name, rows] of Object.entries({ topics: sampleTopics, editions: sampleEditions, tools: sampleTools, prices: samplePrices })) {
  const unmarked = rows.filter((row) => !row.isSample).length;
  if (unmarked > 0) problems.push(`${unmarked} sample ${name} not marked as samples`);
}
for (const edition of sampleEditions) {
  for (const slug of edition.storySlugs) if (!slugs.has(slug)) problems.push(`edition ${edition.date}: unknown story ${slug}`);
}

if (problems.length > 0) {
  console.error(`Sample check failed:\n${problems.map((p) => `  ${p}`).join("\n")}`);
  process.exit(1);
}
console.log(`Sample check passed: ${sampleStories.length} sample stories, none indexable.`);
