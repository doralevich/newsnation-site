import Image from "next/image";
import Link from "next/link";
import { storyPath } from "@/lib/content";
import type { Story, StoryImage } from "@/lib/content/types";
import { shortDate } from "@/lib/format";
import { CategoryLabel } from "./ui";

export function SampleTag() {
  return <span className="label border border-line px-1.5 py-0.5 text-muted">SAMPLE</span>;
}

function Meta({ story }: { story: Story }) {
  return (
    <p className="label flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
      <time dateTime={story.publishedAt}>{shortDate(story.publishedAt)}</time>
      {story.isSample ? <SampleTag /> : null}
    </p>
  );
}

const SHAPES = { wide: "aspect-[16/9]", card: "aspect-[3/2]", square: "aspect-square" } as const;

// A story photograph, cropped to a fixed shape so the page never jumps.
export function Photo({
  image,
  shape = "card",
  sizes,
  priority = false,
  className = "",
}: {
  image: StoryImage;
  shape?: keyof typeof SHAPES;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-card bg-paper-alt ${SHAPES[shape]} ${className}`} data-testid="photo">
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition-transform duration-200 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
    </div>
  );
}

// A story in a grid: a photograph, a label, a headline and one line of context.
// "first" marks the main photo of a page, so the browser loads it early.
export function StoryCard({ story, level = "h3", size = "md", first = false }: { story: Story; level?: "h2" | "h3"; size?: "md" | "lg"; first?: boolean }) {
  const Heading = level;
  return (
    <article className={`group relative flex h-full flex-col gap-3 ${story.image ? "" : "border-t border-ink pt-4"}`}>
      {story.image ? (
        <Photo
          image={story.image}
          shape={size === "lg" ? "wide" : "card"}
          sizes={size === "lg" ? "(min-width: 1024px) 760px, 100vw" : "(min-width: 1024px) 370px, (min-width: 640px) 50vw, 100vw"}
          className="mb-1"
          priority={first}
        />
      ) : null}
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

// A headline beside a small photograph, for the side of a feature row.
export function StoryBrief({ story, level = "h3" }: { story: Story; level?: "h2" | "h3" }) {
  const Heading = level;
  return (
    <article className="group relative flex gap-4">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="relative z-10 w-fit">
          <CategoryLabel slug={story.category} />
        </div>
        <Heading className="font-display text-xl font-bold leading-[1.15] tracking-tight">
          <Link href={storyPath(story)} className="after:absolute after:inset-0 group-hover:text-primary">
            {story.headline}
          </Link>
        </Heading>
        <Meta story={story} />
      </div>
      {story.image ? <Photo image={story.image} shape="square" sizes="112px" className="w-24 shrink-0 self-start sm:w-28" /> : null}
    </article>
  );
}

// One large story with two smaller ones beside it.
export function FeatureRow({ stories, flip = false }: { stories: Story[]; flip?: boolean }) {
  const [first, ...others] = stories;
  if (!first) return null;
  return (
    <div className="grid gap-x-10 gap-y-8 lg:grid-cols-3">
      <div className={`lg:col-span-2 ${flip ? "lg:order-2" : ""}`}>
        <StoryCard story={first} size="lg" />
      </div>
      {others.length > 0 ? (
        <ul className="flex flex-col divide-y divide-line">
          {others.map((story) => (
            <li key={story.slug} className="py-6 first:pt-0 last:pb-0">
              <StoryBrief story={story} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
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
