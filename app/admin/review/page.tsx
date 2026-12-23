import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { categoryBySlug } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import { paragraphs, stampTime } from "@/lib/format";
import { loadReviewQueue, type ReviewStory } from "@/lib/newsroom/load-admin";
import { ReviewForm } from "./review-form";

export const metadata: Metadata = { title: "Review queue", robots: { index: false, follow: false } };

function Part({ title, text }: { title: string; text: string }) {
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">{title}</h3>
      {paragraphs(text).map((p) => (
        <p key={p} className="leading-relaxed">
          {p}
        </p>
      ))}
    </section>
  );
}

function Story({ story }: { story: ReviewStory }) {
  const failed = story.checks.filter((c) => !c.passed);
  return (
    <article className="space-y-5 border-t-4 border-ink pt-5" data-testid="review-story">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted">
        {categoryBySlug(story.category)?.name ?? story.category}, written {stampTime(story.createdAt)}, cost ${story.costUsd.toFixed(2)}
      </p>
      <h2 className="font-display text-3xl font-bold leading-tight">{story.headline}</h2>
      <p className={`border-l-4 px-4 py-3 text-sm ${failed.length ? "border-primary bg-paper-alt" : "border-ink bg-paper-alt"}`}>{story.holdReason ?? "Waiting for review."}</p>
      {story.image ? (
        <figure className="max-w-xl">
          <div className="relative aspect-[16/9] overflow-hidden bg-paper-alt">
            <Image src={story.image.src} alt={story.image.alt} fill sizes="(min-width: 640px) 576px, 100vw" className="object-cover" />
          </div>
          <figcaption className="mt-1 text-xs text-muted">Photo: {story.image.credit}</figcaption>
        </figure>
      ) : null}
      <p className="text-lg font-semibold leading-snug">{story.shortVersion}</p>
      <Part title="What changed" text={story.whatChanged} />
      <Part title="Does it matter to you" text={story.doesItMatter} />
      <Part title="What to do this week" text={story.whatToDo} />
      <section className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">Sources</h3>
        <ul className="space-y-1 text-sm">
          {story.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-link">
                {s.outlet}: {s.title}
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">Checks</h3>
        <ul className="space-y-1 text-sm">
          {story.checks.map((c) => (
            <li key={c.name} className="flex gap-3">
              <span className={`w-12 shrink-0 font-semibold uppercase ${c.passed ? "" : "text-primary"}`}>{c.passed ? "Pass" : "Fail"}</span>
              <span>
                <span className="font-semibold">{c.name}.</span> {c.reason}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <details className="text-sm">
        <summary className="cursor-pointer font-semibold">The {story.facts.length} facts behind this story</summary>
        <ol className="mt-3 list-decimal space-y-3 pl-5">
          {story.facts.map((f) => (
            <li key={f.statement}>
              {f.statement}
              <span className="block text-muted">
                Source says: &quot;{f.supportingWords}&quot; (
                <a href={f.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-link">
                  link
                </a>
                )
              </span>
            </li>
          ))}
        </ol>
      </details>
      <ReviewForm id={story.id} />
    </article>
  );
}

async function Queue() {
  await requireAdmin();
  const stories = await loadReviewQueue();
  if (!stories) return <p className="text-muted">The database is not connected here.</p>;
  return (
    <>
      <p className="text-lg" data-testid="review-summary">
        {stories.length === 0 ? "Nothing is waiting for review." : `${stories.length} ${stories.length === 1 ? "story is" : "stories are"} waiting for review.`}
      </p>
      {stories.map((story) => (
        <Story key={story.id} story={story} />
      ))}
    </>
  );
}

export default function ReviewPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-16">
      <p className="text-sm">
        <Link href="/admin" className="text-link">
          Admin
        </Link>
      </p>
      <h1 className="font-display text-4xl font-bold">Review queue</h1>
      <Suspense fallback={<p className="text-muted">Checking your sign-in.</p>}>
        <Queue />
      </Suspense>
    </main>
  );
}
