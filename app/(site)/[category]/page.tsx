import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FilterList } from "@/components/filter-list";
import { pickSponsor, SponsorTile } from "@/components/sponsor";
import { StoryCard } from "@/components/story-card";
import { CategoryLabel, Container, EmptyState, PageHeader } from "@/components/ui";
import { categoryBySlug, storyCategories } from "@/config/site";
import { HeadlineList } from "@/components/headlines";
import { Photo } from "@/components/story-card";
import { getSnapshot, isStoryCategory, storiesIn } from "@/lib/content";
import { getCategoryHeadlines } from "@/lib/headlines";
import { photoFor } from "@/lib/photos";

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
  const news = (await getCategoryHeadlines())[slug] ?? [];
  const used = new Set<string>();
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
        ) : news.length === 0 ? (
          <EmptyState>No stories in this category yet.</EmptyState>
        ) : null}
        {news.length > 0 ? (
          <section aria-labelledby="in-the-news" data-testid="category-news">
            <div className="mb-6 flex flex-wrap items-baseline gap-x-5 gap-y-1 border-t-4 border-ink pt-4">
              <h2 id="in-the-news" className="font-display text-3xl font-extrabold tracking-tight">
                In the news
              </h2>
              <p className="text-sm text-muted">From around the web. Each headline opens the original article.</p>
            </div>
            <ul className="mb-8 grid gap-x-8 gap-y-8 sm:grid-cols-3">
              {news.slice(0, 3).map((item, index) => (
                <li key={item.url} className="group relative flex flex-col gap-3">
                  <Photo image={photoFor(item.headline, used)} sizes="(min-width: 640px) 33vw, 100vw" priority={!lead && index === 0} />
                  <p className="text-xs font-semibold uppercase tracking-widest text-primary">{item.source}</p>
                  <h3>
                    <a href={item.url} target="_blank" rel="noopener" className="font-display text-2xl font-bold leading-tight tracking-tight after:absolute after:inset-0 group-hover:text-primary">
                      {item.headline}
                    </a>
                  </h3>
                </li>
              ))}
            </ul>
            {news.length > 3 ? <HeadlineList items={news.slice(3)} /> : null}
          </section>
        ) : null}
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
