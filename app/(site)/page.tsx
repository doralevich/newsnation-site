import Link from "next/link";
import { FilterList } from "@/components/filter-list";
import { NewsletterBlock } from "@/components/newsletter-block";
import { SponsorCard } from "@/components/sponsor";
import { SampleTag, StoryGrid, StoryRow } from "@/components/story-card";
import { CategoryLabel, Container, EmptyState, SampleNote, SectionHeading } from "@/components/ui";
import { categoryBySlug, site, storyCategories } from "@/config/site";
import { editionStories, getSnapshot, hasSamples, latestEdition, leadStory, storiesIn, storyPath } from "@/lib/content";
import { dayOnly, shortDate } from "@/lib/format";

export default async function Home() {
  const snapshot = await getSnapshot();
  const lead = leadStory(snapshot);
  const edition = latestEdition(snapshot);
  const five = edition ? editionStories(snapshot, edition).slice(0, 5) : snapshot.stories.slice(0, 5);
  const signature = categoryBySlug(site.signatureCategory);
  const ignoring = storiesIn(snapshot, site.signatureCategory).slice(0, 2);
  const latest = snapshot.stories.filter((s) => s.slug !== lead?.slug).slice(0, 9);
  const rows = storyCategories().filter((c) => c.slug !== site.signatureCategory);
  const [homeSponsor] = site.sponsors;

  return (
    <>
      <h1 className="sr-only">{site.name}</h1>
      {hasSamples(snapshot) ? (
        <Container className="pt-6">
          <SampleNote>The stories on this build are made up for design work. Companies, numbers and sources are not real.</SampleNote>
        </Container>
      ) : null}

      <Container className="grid gap-x-12 gap-y-10 py-8 lg:grid-cols-3 lg:py-12">
        <section aria-label="Lead story" className="lg:col-span-2">
          {lead ? (
            <article className="relative flex h-full flex-col gap-5 border-t-4 border-ink pt-5">
              <p className="label flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
                <span className="relative z-10">
                  <CategoryLabel slug={lead.category} />
                </span>
                <time dateTime={lead.publishedAt}>{shortDate(lead.publishedAt)}</time>
                {lead.isSample ? <SampleTag /> : null}
              </p>
              <h2 className="font-display text-5xl font-bold leading-[0.98] tracking-tight sm:text-7xl">
                <Link href={storyPath(lead)} className="after:absolute after:inset-0 hover:text-primary">
                  {lead.headline}
                </Link>
              </h2>
              <p className="max-w-2xl text-xl leading-snug text-muted sm:text-2xl">{lead.shortVersion}</p>
              <p className="max-w-2xl border-l-4 border-primary pl-4 text-lg">
                <span className="label mb-1 block font-medium uppercase text-muted">What to do this week</span>
                {lead.whatToDo}
              </p>
            </article>
          ) : (
            <EmptyState>No stories are published yet.</EmptyState>
          )}
        </section>

        <section aria-labelledby="today-in-five" className="border-t-4 border-ink pt-5">
          <div className="mb-5 flex items-baseline justify-between gap-3">
            <h2 id="today-in-five" className="font-display text-2xl font-bold tracking-tight">
              Today in five
            </h2>
            {edition ? (
              <Link href={`/edition/${edition.date}`} className="label text-primary hover:underline">
                {dayOnly(edition.date)}
              </Link>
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
            <h2 id="latest" className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Latest briefs
            </h2>
          </div>
          {latest.length > 0 ? (
            <FilterList
              id="latest-filter"
              legend="Filter the latest briefs by category"
              options={storyCategories().map((c) => ({ key: c.slug, label: c.name }))}
              stories={latest}
              keysOf={(story) => [story.category]}
            />
          ) : (
            <EmptyState>No stories are published yet.</EmptyState>
          )}
        </Container>
      </section>

      {signature && ignoring.length > 0 ? (
        <section aria-labelledby="signature" className="bg-ink py-16 text-paper" data-testid="signature-band">
          <Container className="grid gap-8 lg:grid-cols-3">
            <div>
              <p className="label mb-3 font-medium uppercase opacity-80">Our signature section</p>
              <h2 id="signature" className="font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl">
                {signature.name}
              </h2>
              <p className="mt-4 opacity-90">{signature.description}.</p>
              <Link href={`/${signature.slug}`} className="label mt-5 inline-block underline underline-offset-4 hover:opacity-80">
                See everything you can skip
              </Link>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 lg:col-span-2">
              {ignoring.map((story) => (
                <li key={story.slug} className="border-t border-paper/50 pt-4">
                  <h3 className="font-display text-2xl font-bold leading-[1.15] tracking-tight">
                    <Link href={storyPath(story)} className="hover:underline">
                      {story.headline}
                    </Link>
                  </h3>
                  <p className="mt-3 text-base opacity-90">{story.shortVersion}</p>
                  <p className="label mt-4 flex items-center gap-3 opacity-80">
                    <time dateTime={story.publishedAt}>{shortDate(story.publishedAt)}</time>
                    {story.isSample ? <span>SAMPLE</span> : null}
                  </p>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      <Container className="space-y-14 py-12">
        {rows.map((category) => {
          const stories = storiesIn(snapshot, category.slug).slice(0, 3);
          if (stories.length === 0) return null;
          return (
            <section key={category.slug} aria-label={category.name}>
              <SectionHeading title={category.name} href={`/${category.slug}`} linkLabel="All stories" />
              <StoryGrid stories={stories} />
            </section>
          );
        })}
      </Container>

      <section aria-labelledby="resources" className="border-y border-line bg-paper-alt py-12">
        <Container>
          <SectionHeading title="Resources" href="/resources" linkLabel="All resources" />
          <span id="resources" className="sr-only">Resources</span>
          <ul className="grid gap-6 md:grid-cols-3">
            {site.resources.map((resource) => (
              <li key={resource.slug} className="rounded-card border border-line bg-paper p-6">
                <h3 className="font-display text-xl font-bold tracking-tight">
                  <Link href={`/resources/${resource.slug}`} className="hover:text-primary">
                    {resource.name}
                  </Link>
                </h3>
                <p className="mt-2 text-base text-muted">{resource.description}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Container className="space-y-8 py-12">
        <NewsletterBlock source="home" id="subscribe" />
        {homeSponsor ? <SponsorCard sponsor={homeSponsor} placement="home" /> : null}
      </Container>
    </>
  );
}
