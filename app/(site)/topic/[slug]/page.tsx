import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoryGrid } from "@/components/story-card";
import { Container, EmptyState, PageHeader, SampleNote } from "@/components/ui";
import { getSnapshot, storiesAbout } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

const PLACEHOLDER = "__none__";
// A topic page with fewer stories than this is thin, so search engines skip it.
const THIN = 3;

export async function generateStaticParams() {
  const snapshot = await getSnapshot();
  const params = snapshot.topics.map((t) => ({ slug: t.slug }));
  return params.length > 0 ? params : [{ slug: PLACEHOLDER }];
}

async function find(slug: string) {
  const snapshot = await getSnapshot();
  const topic = snapshot.topics.find((t) => t.slug === slug);
  return topic ? { topic, stories: storiesAbout(snapshot, slug) } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const found = await find(slug);
  if (!found) return {};
  const thin = found.topic.noindex || found.topic.isSample || found.stories.length < THIN;
  return {
    title: found.topic.name,
    description: found.topic.summary,
    alternates: { canonical: `/topic/${slug}` },
    robots: thin ? { index: false, follow: true } : undefined,
  };
}

export default async function TopicPage({ params }: Props) {
  const { slug } = await params;
  const found = await find(slug);
  if (!found) notFound();
  const { topic, stories } = found;
  return (
    <>
      <PageHeader eyebrow={<p className="label uppercase text-muted">Topic</p>} title={topic.name} intro={topic.summary} />
      <Container className="space-y-8 py-10">
        {topic.isSample ? <SampleNote>This topic and its stories are made up for design work.</SampleNote> : null}
        {stories.length > 0 ? <StoryGrid stories={stories} level="h2" /> : <EmptyState>No stories on this topic yet.</EmptyState>}
      </Container>
    </>
  );
}
