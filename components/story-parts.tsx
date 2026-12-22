import Link from "next/link";
import { site } from "@/config/site";
import type { Story } from "@/lib/content/types";
import { paragraphs, stampTime } from "@/lib/format";

export function Prose({ text }: { text: string }) {
  return (
    <div className="prose-story">
      {paragraphs(text).map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

// Sources sit in a visible box, with outlet names.
export function SourcesBox({ story }: { story: Story }) {
  return (
    <section aria-labelledby="sources" className="rounded-card border border-line bg-paper-alt p-6" data-testid="sources">
      <h2 id="sources" className="font-display text-xl font-bold tracking-tight">
        Sources
      </h2>
      <ul className="mt-4 space-y-3 text-base">
        {story.sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} rel="noopener" className="text-link">
              {source.title}
            </a>
            <span className="label ml-2 text-muted">{source.outlet}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Published time, last updated time and how the story was made.
export function Stamp({ story }: { story: Story }) {
  const updated = story.updatedAt !== story.publishedAt;
  return (
    <div className="label space-y-1 text-muted" data-testid="stamp">
      <p>
        Published <time dateTime={story.publishedAt}>{stampTime(story.publishedAt)}</time>
        {updated ? (
          <>
            {" · "}Updated <time dateTime={story.updatedAt}>{stampTime(story.updatedAt)}</time>
          </>
        ) : null}
      </p>
      <p>
        {site.statements.aiDisclosure}{" "}
        <Link href="/how-we-use-ai" className="text-primary underline underline-offset-2">
          How we work
        </Link>
        .{story.reviewedBy ? ` Reviewed by ${story.reviewedBy}.` : ""}
      </p>
    </div>
  );
}

export function Corrections({ story }: { story: Story }) {
  if (story.corrections.length === 0) return null;
  return (
    <section aria-labelledby="corrections" className="rounded-card border border-line p-6" data-testid="corrections">
      <h2 id="corrections" className="font-display text-xl font-bold tracking-tight">
        Corrections
      </h2>
      <ul className="mt-3 space-y-3 text-base">
        {story.corrections.map((c) => (
          <li key={c.correctedAt}>
            <span className="label mr-2 text-muted">{stampTime(c.correctedAt)}</span>
            {c.note}
          </li>
        ))}
      </ul>
    </section>
  );
}
