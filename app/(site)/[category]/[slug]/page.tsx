import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pickSponsor, SponsorCard, SponsorTile } from "@/components/sponsor";
import { Photo, StoryGrid } from "@/components/story-card";
import { Corrections, Prose, SourcesBox, Stamp } from "@/components/story-parts";
import { CategoryLabel, Container, SampleNote } from "@/components/ui";
import { getSnapshot, getStory, isStoryCategory, relatedStories, storyPath, termsIn, topicsOf } from "@/lib/content";
import { indexable, storyJsonLd } from "@/lib/seo";

type Props = { params: Promise<{ category: string; slug: string }> };

const PLACEHOLDER = "__none__";

// The newest stories are built ahead of time. Older ones render on first visit.
export async function generateStaticParams() {
  const snapshot = await getSnapshot();
  const params = snapshot.stories.slice(0, 60).map((s) => ({ category: s.category, slug: s.slug }));
  return params.length > 0 ? params : [{ category: PLACEHOLDER, slug: PLACEHOLDER }];
}

async function find(category: string, slug: string) {
  if (slug === PLACEHOLDER || !isStoryCategory(category)) return null;
  const story = await getStory(slug);
  return story && story.category === category ? story : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, slug } = await params;
  const story = await find(category, slug);
  if (!story) return {};
  return {
    title: story.headline,
    description: story.shortVersion,
    alternates: { canonical: storyPath(story) },
    robots: indexable(story) ? undefined : { index: false, follow: true },
    openGraph: {
      type: "article",
      title: story.headline,
      description: story.shortVersion,
      url: storyPath(story),
      publishedTime: story.publishedAt,
      modifiedTime: story.updatedAt,
    },
  };
}

export default async function StoryPage({ params }: Props) {
  const { category, slug } = await params;
  const story = await find(category, slug);
  if (!story) notFound();
  const snapshot = await getSnapshot();
  const related = relatedStories(snapshot, story);
  const topics = topicsOf(snapshot, story);
  const terms = termsIn(snapshot, story);

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(storyJsonLd(story)).replace(/</g, "\\u003c") }} />
      <Container className="grid gap-x-12 gap-y-10 py-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="max-w-3xl space-y-8">
        {story.isSample ? <SampleNote>This story is made up for design work. The companies, numbers and sources in it are not real.</SampleNote> : null}
        <header className="space-y-5">
          <CategoryLabel slug={story.category} />
          <h1 className="font-display text-[clamp(28px,3.4vw,40px)] font-semibold leading-[1.15] tracking-tight">{story.headline}</h1>
          <p className="text-lg leading-relaxed text-muted" aria-labelledby="short-version">
            <span id="short-version" className="sr-only">
              The short version
            </span>
            {story.shortVersion}
          </p>
          <div className="border-y border-line py-3">
            <Stamp story={story} />
          </div>
          {story.image ? (
            <figure>
              <Photo image={story.image} shape="wide" sizes="(min-width: 768px) 768px, 100vw" priority />
              <figcaption className="label mt-2 text-muted">Photo: {story.image.credit}</figcaption>
            </figure>
          ) : null}
        </header>

        <section aria-labelledby="what-changed">
          <h2 id="what-changed" className="mb-3 font-display text-xl font-semibold tracking-tight">
            What changed
          </h2>
          <Prose text={story.whatChanged} />
        </section>

        <section aria-labelledby="does-it-matter">
          <h2 id="does-it-matter" className="mb-3 font-display text-xl font-semibold tracking-tight">
            Does it matter to you
          </h2>
          <Prose text={story.doesItMatter} />
        </section>

        <section aria-labelledby="what-to-do" className="rounded-card border border-line border-l-4 border-l-primary p-6">
          <h2 id="what-to-do" className="mb-3 font-display text-xl font-semibold tracking-tight">
            What to do this week
          </h2>
          <Prose text={story.whatToDo} />
        </section>

        <Corrections story={story} />
        <SourcesBox story={story} />

        {topics.length + terms.length > 0 ? (
          <section aria-label="Topics and terms" className="space-y-3">
            {topics.length > 0 ? (
              <p className="flex flex-wrap items-center gap-2">
                <span className="label text-muted">Topics</span>
                {topics.map((t) => (
                  <Link key={t.slug} href={`/topic/${t.slug}`} className="chip label">
                    {t.name}
                  </Link>
                ))}
              </p>
            ) : null}
            {terms.length > 0 ? (
              <p className="flex flex-wrap items-center gap-2">
                <span className="label text-muted">Terms explained</span>
                {terms.map((t) => (
                  <Link key={t.slug} href={`/resources/glossary#${t.slug}`} className="chip label">
                    {t.term}
                  </Link>
                ))}
              </p>
            ) : null}
          </section>
        ) : null}
        </div>
        <div className="hidden lg:block">
          <div className="sticky top-6">
            <SponsorTile sponsor={pickSponsor(story.slug)} placement="story" />
          </div>
        </div>
      </Container>

      {related.length > 0 ? (
        <section aria-labelledby="related" className="border-t border-line bg-paper-alt py-12">
          <Container>
            <h2 id="related" className="mb-6 font-display text-xl font-semibold tracking-tight">
              Related stories
            </h2>
            <StoryGrid stories={related} />
          </Container>
        </section>
      ) : null}

      <Container className="py-10 lg:hidden">
        <SponsorCard sponsor={pickSponsor(story.slug)} placement="story" />
      </Container>
    </article>
  );
}
