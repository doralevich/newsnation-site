import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FilterList } from "@/components/filter-list";
import { pickSponsor, SponsorTile } from "@/components/sponsor";
import { StoryCard } from "@/components/story-card";
import { CategoryLabel, Container, EmptyState, PageHeader } from "@/components/ui";
import { categoryBySlug, storyCategories } from "@/config/site";
import { getSnapshot, isStoryCategory, storiesIn } from "@/lib/content";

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
          <div className="grid gap-x-10 gap-y-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <StoryCard story={lead} level="h2" size="lg" first />
            </div>
            <SponsorTile sponsor={pickSponsor(slug)} placement="category" />
          </div>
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
