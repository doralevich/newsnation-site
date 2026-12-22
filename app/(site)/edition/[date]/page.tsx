import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NewsletterBlock } from "@/components/newsletter-block";
import { CategoryLabel, Container, PageHeader, SampleNote } from "@/components/ui";
import { editionStories, getSnapshot, storyPath } from "@/lib/content";
import { longDay } from "@/lib/format";

type Props = { params: Promise<{ date: string }> };

const PLACEHOLDER = "0000-00-00";

export async function generateStaticParams() {
  const snapshot = await getSnapshot();
  const params = snapshot.editions.slice(0, 30).map((e) => ({ date: e.date }));
  return params.length > 0 ? params : [{ date: PLACEHOLDER }];
}

async function find(date: string) {
  const snapshot = await getSnapshot();
  const edition = snapshot.editions.find((e) => e.date === date);
  return edition ? { edition, stories: editionStories(snapshot, edition) } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date } = await params;
  const found = await find(date);
  if (!found) return {};
  return {
    title: `${found.edition.title} (${longDay(date)})`,
    description: found.edition.intro,
    alternates: { canonical: `/edition/${date}` },
    robots: found.edition.isSample ? { index: false, follow: true } : undefined,
  };
}

export default async function EditionPage({ params }: Props) {
  const { date } = await params;
  const found = await find(date);
  if (!found) notFound();
  const { edition, stories } = found;
  return (
    <>
      <PageHeader eyebrow={<p className="label uppercase text-muted">Daily edition · {longDay(edition.date)}</p>} title={edition.title} intro={edition.intro} />
      <Container className="max-w-3xl space-y-10 py-10">
        {edition.isSample ? <SampleNote>This edition is made up for design work.</SampleNote> : null}
        <ol className="space-y-8">
          {stories.map((story, index) => (
            <li key={story.slug} className="flex gap-5">
              <span className="font-display text-4xl font-bold leading-none text-muted" aria-hidden="true">
                {index + 1}
              </span>
              <article className="space-y-2">
                <CategoryLabel slug={story.category} />
                <h2 className="font-display text-2xl font-bold leading-snug tracking-tight">
                  <Link href={storyPath(story)} className="hover:text-primary">
                    {story.headline}
                  </Link>
                </h2>
                <p className="text-muted">{story.shortVersion}</p>
                <p className="text-base">
                  <strong className="font-semibold">What to do:</strong> {story.whatToDo}
                </p>
              </article>
            </li>
          ))}
        </ol>
        <NewsletterBlock source="edition" />
      </Container>
    </>
  );
}
