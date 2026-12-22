import type { Metadata } from "next";
import Link from "next/link";
import { Container, EmptyState, PageHeader } from "@/components/ui";
import { getSnapshot } from "@/lib/content";
import { longDay } from "@/lib/format";

export const metadata: Metadata = {
  title: "Daily edition",
  description: "One page each morning with the five stories that matter.",
  alternates: { canonical: "/edition" },
};

export default async function EditionIndex() {
  const snapshot = await getSnapshot();
  return (
    <>
      <PageHeader title="Daily edition" intro="One page each morning with the five stories that matter. It is also the email." />
      <Container className="py-10">
        {snapshot.editions.length > 0 ? (
          <ul className="divide-y divide-line rounded-card border border-line">
            {snapshot.editions.map((edition) => (
              <li key={edition.date} className="p-5">
                <p className="label text-muted">
                  {longDay(edition.date)}
                  {edition.isSample ? " · SAMPLE" : ""}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold tracking-tight">
                  <Link href={`/edition/${edition.date}`} className="hover:text-primary">
                    {edition.title}
                  </Link>
                </h2>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState>The first edition is on its way.</EmptyState>
        )}
      </Container>
    </>
  );
}
