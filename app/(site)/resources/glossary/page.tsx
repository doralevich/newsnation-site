import type { Metadata } from "next";
import { Container, EmptyState, PageHeader } from "@/components/ui";
import { getSnapshot } from "@/lib/content";

export const metadata: Metadata = {
  title: "Glossary",
  description: "Plain-English definitions for the AI and technology terms used in our stories.",
  alternates: { canonical: "/resources/glossary" },
};

export default async function GlossaryPage() {
  const { glossary } = await getSnapshot();
  return (
    <>
      <PageHeader title="Glossary" intro="Plain-English definitions for the terms in our stories. If a story uses one of these words, it links here." />
      <Container className="max-w-3xl py-10">
        {glossary.length > 0 ? (
          <dl className="divide-y divide-line">
            {glossary.map((term) => (
              <div key={term.slug} id={term.slug} className="scroll-mt-6 py-5">
                <dt className="font-display text-xl font-bold tracking-tight">{term.term}</dt>
                <dd className="mt-1 text-muted">{term.definition}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <EmptyState>The glossary is being put together.</EmptyState>
        )}
      </Container>
    </>
  );
}
