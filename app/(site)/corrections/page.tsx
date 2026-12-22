import type { Metadata } from "next";
import Link from "next/link";
import { Part, TrustPage } from "@/components/trust";
import { EmptyState } from "@/components/ui";
import { getSnapshot, storyPath } from "@/lib/content";
import { stampTime } from "@/lib/format";

export const metadata: Metadata = {
  title: "Corrections",
  description: "Every correction we have made, with the date and what changed.",
  alternates: { canonical: "/corrections" },
};

export default async function CorrectionsPage() {
  const snapshot = await getSnapshot();
  const items = snapshot.stories
    .flatMap((story) => story.corrections.map((correction) => ({ story, correction })))
    .sort((a, b) => b.correction.correctedAt.localeCompare(a.correction.correctedAt));
  return (
    <TrustPage title="Corrections" intro="When we get something wrong, we fix it and say so. Corrections stay on the story and are listed here.">
      <Part title="How corrections work">
        <p>
          A corrected story keeps a dated note that says what was wrong. We do not remove mistakes quietly. If a story cannot be fixed, it is retracted and the page says so.
        </p>
        <p>
          Seen an error? Tell us through the <Link href="/contact">Contact</Link> page.
        </p>
      </Part>
      <section aria-labelledby="log" className="space-y-4">
        <h2 id="log" className="font-display text-2xl font-bold tracking-tight">
          Correction log
        </h2>
        {items.length > 0 ? (
          <ul className="divide-y divide-line rounded-card border border-line">
            {items.map(({ story, correction }) => (
              <li key={`${story.slug}-${correction.correctedAt}`} className="space-y-1 p-5">
                <p className="label text-muted">
                  {stampTime(correction.correctedAt)}
                  {story.isSample ? " · SAMPLE" : ""}
                </p>
                <p>
                  <Link href={storyPath(story)} className="text-link">
                    {story.headline}
                  </Link>
                </p>
                <p className="text-base text-muted">{correction.note}</p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState>No corrections so far.</EmptyState>
        )}
      </section>
    </TrustPage>
  );
}
