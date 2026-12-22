import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cover } from "@/components/cover";
import { FilterList } from "@/components/filter-list";
import { SampleTag } from "@/components/story-card";
import { CategoryLabel, Container, EmptyState, PageHeader } from "@/components/ui";
import { categoryBySlug, storyCategories } from "@/config/site";
import { getSnapshot, isStoryCategory, storiesIn, storyPath } from "@/lib/content";
import { shortDate } from "@/lib/format";

type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return storyCategories().map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  const category = categoryBySlug(slug);
  if (!category || !isStoryCategory(slug)) return {};
  return { title: category.name, description: `${category.description}.`, alternates: { canonical: `/${slug}` } };
}

export default async function CategoryPage({ params }: Props) {
  const { category: slug } = await params;
  const category = categoryBySlug(slug);
  if (!category || !isStoryCategory(slug)) notFound();
  const snapshot = await getSnapshot();
  const stories = storiesIn(snapshot, slug);
  const [lead, ...rest] = stories;
  const topicOptions = snapshot.topics.map((t) => ({ key: t.slug, label: t.name }));

  return (
    <>
      <PageHeader eyebrow={<CategoryLabel slug={slug} link={false} />} title={category.name} intro={`${category.description}.`} />
      <Container className="space-y-12 py-10">
        {lead ? (
          <article className="grid items-center gap-8 lg:grid-cols-2">
            <Link href={storyPath(lead)} tabIndex={-1} aria-hidden="true">
              <Cover seed={lead.slug} category={lead.category} />
            </Link>
            <div className="flex flex-col gap-4">
              <h2 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                <Link href={storyPath(lead)} className="hover:text-primary">
                  {lead.headline}
                </Link>
              </h2>
              <p className="text-xl text-muted">{lead.shortVersion}</p>
              <p className="label flex items-center gap-3 text-muted">
                <time dateTime={lead.publishedAt}>{shortDate(lead.publishedAt)}</time>
                {lead.isSample ? <SampleTag /> : null}
              </p>
            </div>
          </article>
        ) : (
          <EmptyState>No stories in this category yet.</EmptyState>
        )}
        {rest.length > 0 ? (
          <section aria-label={`More in ${category.name}`}>
            <FilterList
              id="topic-filter"
              legend="Filter by topic"
              options={topicOptions}
              stories={rest}
              keysOf={(story) => story.topics}
              level="h2"
            />
          </section>
        ) : null}
      </Container>
    </>
  );
}
