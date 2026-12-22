import Link from "next/link";
import { storyPath } from "@/lib/content";
import type { Story } from "@/lib/content/types";
import { shortDate } from "@/lib/format";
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

// A story in a grid: a rule, a label, a headline and one line of context.
export function StoryCard({ story, level = "h3", size = "md" }: { story: Story; level?: "h2" | "h3"; size?: "md" | "lg" }) {
  const Heading = level;
  return (
    <article className="group relative flex h-full flex-col gap-3 border-t border-ink pt-4">
      <div className="relative z-10 w-fit">
        <CategoryLabel slug={story.category} />
      </div>
      <Heading className={`font-display font-bold tracking-tight ${size === "lg" ? "text-3xl leading-[1.08] sm:text-4xl" : "text-2xl leading-[1.15]"}`}>
        <Link href={storyPath(story)} className="after:absolute after:inset-0 group-hover:text-primary">
          {story.headline}
        </Link>
      </Heading>
      <p className={`text-muted ${size === "lg" ? "text-lg" : "text-base"}`}>{story.shortVersion}</p>
      <div className="mt-auto pt-1">
        <Meta story={story} />
      </div>
    </article>
  );
}

// A compact row for lists and sidebars.
export function StoryRow({ story, number, level = "h3" }: { story: Story; number?: number; level?: "h2" | "h3" }) {
  const Heading = level;
  return (
    <article className="flex gap-4 border-t border-line py-4 first:border-t-0 first:pt-0">
      {number ? (
        <span className="w-8 shrink-0 font-display text-3xl font-bold leading-none text-primary" aria-hidden="true">
          {number}
        </span>
      ) : null}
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
    <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {stories.map((story) => (
        <li key={story.slug}>
          <StoryCard story={story} level={level} />
        </li>
      ))}
    </ul>
  );
}
