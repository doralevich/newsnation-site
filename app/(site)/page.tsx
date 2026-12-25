import Link from "next/link";
import { FilterList } from "@/components/filter-list";
import { NewsletterBlock } from "@/components/newsletter-block";
import { FallbackAds, FrontPage } from "@/components/front-page";
import { SectionIndex } from "@/components/section-pages";
import {
  FeatureRow,
  Photo,
  SampleTag,
  StoryRow,
} from "@/components/story-card";
import {
  CategoryLabel,
  Container,
  EmptyState,
  SampleNote,
  SectionHeading,
} from "@/components/ui";
import { site, storyCategories } from "@/config/site";
import {
  editionStories,
  getSnapshot,
  hasSamples,
  latestEdition,
  leadStory,
  storiesIn,
  storyPath,
} from "@/lib/content";
import { dayOnly, shortDate } from "@/lib/format";

export default async function Home() {
  const snapshot = await getSnapshot();
  const lead = leadStory(snapshot);
  const edition = latestEdition(snapshot);
  const five = edition
    ? editionStories(snapshot, edition).slice(0, 5)
    : snapshot.stories.slice(0, 5);
  const latest = snapshot.stories
    .filter((s) => s.slug !== lead?.slug)
    .slice(0, 9);
  const rows = storyCategories();
  const empty = snapshot.stories.length === 0;

  return (
    <>
      <h1 className="sr-only">{site.name}</h1>
      {hasSamples(snapshot) ? (
        <Container className="pt-6">
          <SampleNote>
            The stories on this build are made up for design work. Companies,
            numbers and sources are not real.
          </SampleNote>
        </Container>
      ) : null}

      <FrontPage />

      <Container className="py-6">
        <SectionIndex />
      </Container>

      {empty ? null : (
        <>
          <Container className="grid gap-x-12 gap-y-10 py-8 lg:grid-cols-3 lg:py-12">
            <section aria-label="Lead story" className="lg:col-span-2">
              {lead ? (
                <article className="group relative flex h-full flex-col gap-5">
                  {lead.image ? (
                    <Photo
                      image={lead.image}
                      shape="wide"
                      sizes="(min-width: 1024px) 760px, 100vw"
                      priority
                    />
                  ) : null}
                  <p className="label flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
                    <span className="relative z-10">
                      <CategoryLabel slug={lead.category} />
                    </span>
                    <time dateTime={lead.publishedAt}>
                      {shortDate(lead.publishedAt)}
                    </time>
                    {lead.isSample ? <SampleTag /> : null}
                  </p>
                  <h2 className="font-display text-4xl font-bold leading-[1.02] tracking-tight sm:text-6xl">
                    <Link
                      href={storyPath(lead)}
                      className="after:absolute after:inset-0 group-hover:text-primary"
                    >
                      {lead.headline}
                    </Link>
                  </h2>
                  <p className="max-w-2xl text-xl leading-snug text-muted">
                    {lead.shortVersion}
                  </p>
                </article>
              ) : (
                <EmptyState>No stories are published yet.</EmptyState>
              )}
            </section>

            <section
              aria-labelledby="today-in-five"
              className="border-t-4 border-ink pt-5"
            >
              <div className="mb-5 flex items-baseline justify-between gap-3">
                <h2
                  id="today-in-five"
                  className="font-display text-2xl font-bold tracking-tight"
                >
                  Today in five
                </h2>
                {edition ? (
                  <span className="label text-primary">{dayOnly(edition.date)}</span>
                ) : null}
              </div>
              {five.length > 0 ? (
                <ol>
                  {five.map((story, index) => (
                    <li key={story.slug}>
                      <StoryRow story={story} number={index + 1} />
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-muted">The first edition is on its way.</p>
              )}
            </section>
          </Container>

          <section aria-labelledby="latest" className="py-12">
            <Container>
              <div className="mb-8 border-t-4 border-ink pt-3">
                <h2
                  id="latest"
                  className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
                >
                  Latest briefs
                </h2>
              </div>
              {latest.length > 0 ? (
                <FilterList
                  id="latest-filter"
                  legend="Filter the latest briefs by category"
                  options={storyCategories().map((c) => ({
                    key: c.slug,
                    label: c.name,
                  }))}
                  stories={latest}
                  keysOf={(story) => [story.category]}
                />
              ) : (
                <EmptyState>No stories are published yet.</EmptyState>
              )}
            </Container>
          </section>

          <Container className="space-y-16 py-14">
            {rows.map((category, index) => {
              const stories = storiesIn(snapshot, category.slug).slice(0, 3);
              if (stories.length === 0) return null;
              return (
                <section key={category.slug} aria-label={category.name}>
                  <SectionHeading
                    title={category.name}
                    href={`/${category.slug}`}
                    linkLabel="All stories"
                  />
                  <FeatureRow stories={stories} flip={index % 2 === 1} />
                </section>
              );
            })}
          </Container>

        </>
      )}

      <Container className="space-y-8 py-12">
        <NewsletterBlock source="home" id="subscribe" />
        <FallbackAds />
      </Container>
    </>
  );
}
