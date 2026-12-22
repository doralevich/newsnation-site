import Link from "next/link";
import { storyPath } from "@/lib/content";
import type { Story } from "@/lib/content/types";
import { shortDate } from "@/lib/format";
import { CoverBand } from "./cover";
import { CategoryLabel } from "./ui";

export function SampleTag() {
  return <span className="label rounded border border-line px-1.5 py-0.5 text-muted">SAMPLE</span>;
}

function Meta({ story }: { story: Story }) {
  return (
    <p className="label flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
      <time dateTime={story.publishedAt}>{shortDate(story.publishedAt)}</time>
      {story.isSample ? <SampleTag /> : null}
    </p>
  );
}

export function StoryCard({ story, level = "h3", cover = true }: { story: Story; level?: "h2" | "h3"; cover?: boolean }) {
  const Heading = level;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-paper transition-colors duration-200 hover:border-primary">
      {cover ? <CoverBand seed={story.slug} category={story.category} /> : null}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="relative z-10 w-fit"><CategoryLabel slug={story.category} /></div>
        <Heading className="font-display text-xl font-bold leading-snug tracking-tight">
          <Link href={storyPath(story)} className="after:absolute after:inset-0 group-hover:text-primary">
            {story.headline}
          </Link>
        </Heading>
        <p className="text-base text-muted">{story.shortVersion}</p>
        <div className="mt-auto pt-1">
          <Meta story={story} />
        </div>
      </div>
    </article>
  );
}

// A compact row for lists and sidebars.
export function StoryRow({ story, number, level = "h3" }: { story: Story; number?: number; level?: "h2" | "h3" }) {
  const Heading = level;
  return (
    <article className="flex gap-4 border-t border-line py-4 first:border-t-0 first:pt-0">
      {number ? <span className="label w-6 shrink-0 pt-1 text-muted">{String(number).padStart(2, "0")}</span> : null}
      <div className="flex min-w-0 flex-col gap-1.5">
        <CategoryLabel slug={story.category} />
        <Heading className="font-display text-lg font-bold leading-snug tracking-tight">
          <Link href={storyPath(story)} className="hover:text-primary">
            {story.headline}
          </Link>
        </Heading>
        <Meta story={story} />
      </div>
    </article>
  );
}

export function StoryGrid({ stories, level = "h3" }: { stories: Story[]; level?: "h2" | "h3" }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {stories.map((story) => (
        <li key={story.slug}>
          <StoryCard story={story} level={level} />
        </li>
      ))}
    </ul>
  );
}
