import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FilterList } from "@/components/filter-list";
import { pickSponsor, SponsorCard } from "@/components/sponsor";
import { StoryCard } from "@/components/story-card";
import { Container, EmptyState, PageHeader } from "@/components/ui";
import { categoryBySlug, storyCategories } from "@/config/site";
import { HeadlineList } from "@/components/headlines";
import { Photo } from "@/components/story-card";
import { getSnapshot, isStoryCategory, storiesIn, storyPath } from "@/lib/content";
import { shortDate } from "@/lib/format";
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
  const [lead, ...others] = stories;
  const allNews = (await getCategoryHeadlines())[slug] ?? [];
  const used = new Set<string>();
  // Beside the lead story: our newest stories, then headlines from other outlets to fill the column.
  const RECENT = 4;
  const recentStories = lead ? others.slice(0, RECENT) : [];
  const rest = others.slice(recentStories.length);
  const recentNews = lead ? allNews.slice(0, RECENT - recentStories.length) : [];
  const news = allNews.slice(recentNews.length);
  const recent = [
    ...recentStories.map((story) => ({ key: story.slug, href: storyPath(story), title: story.headline, date: story.publishedAt, image: story.image ?? photoFor(story.headline, used), source: null as string | null })),
    ...recentNews.map((item) => ({ key: item.url, href: item.url, title: item.headline, date: item.publishedAt, image: photoFor(item.headline, used), source: item.source as string | null })),
  ];
  const topicOptions = snapshot.topics.map((t) => ({ key: t.slug, label: t.name }));

  return (
    <>
      <PageHeader title={category.name} intro={`${category.description}.`} image={category.image} />
      <Container className="space-y-12 py-10">
        {lead ? (
          <div className="grid gap-x-10 gap-y-8 lg:grid-cols-2" data-testid="category-top">
            <StoryCard story={lead} level="h2" size="lg" first />
            {recent.length > 0 ? (
              <section aria-labelledby="recent">
                <h2 id="recent" className="mb-4 border-t-4 border-ink pt-3 font-display text-xl font-semibold tracking-tight">
                  Recent
                </h2>
                <ul className="divide-y divide-line" data-testid="category-recent">
                  {recent.map((item) => (
                    <li key={item.key} className="group relative flex gap-4 py-4 first:pt-0 last:pb-0">
                      <Photo image={item.image} sizes="144px" className="w-28 shrink-0 self-start sm:w-36" />
                      <div className="flex min-w-0 flex-col gap-1.5">
                        <h3 className="font-display text-lg font-semibold leading-snug tracking-tight">
                          {item.source ? (
                            <a href={item.href} target="_blank" rel="noopener" className="after:absolute after:inset-0 group-hover:text-primary">
                              {item.title}
                            </a>
                          ) : (
                            <Link href={item.href} className="after:absolute after:inset-0 group-hover:text-primary">
                              {item.title}
                            </Link>
                          )}
                        </h3>
                        <p className="label text-muted">
                          <time dateTime={item.date}>{shortDate(item.date)}</time>
                          {item.source ? ` · ${item.source}` : ""}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        ) : allNews.length === 0 ? (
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
        <SponsorCard sponsor={pickSponsor(slug)} placement="category" />
      </Container>
    </>
  );
}
