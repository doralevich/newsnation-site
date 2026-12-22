import type { Metadata } from "next";
import Link from "next/link";
import { CategoryLabel, Container, PageHeader } from "@/components/ui";
import { categoryBySlug, site } from "@/config/site";
import { getSnapshot } from "@/lib/content";

const category = categoryBySlug("resources");

export const metadata: Metadata = {
  title: category?.name,
  description: `${category?.description}.`,
  alternates: { canonical: "/resources" },
};

export default async function ResourcesPage() {
  const snapshot = await getSnapshot();
  const counts: Record<string, string> = {
    tools: `${snapshot.tools.length} tools`,
    prices: `${new Set(snapshot.prices.map((p) => `${p.vendor} ${p.plan}`)).size} prices tracked`,
    glossary: `${snapshot.glossary.length} terms`,
  };
  return (
    <>
      <PageHeader
        eyebrow={<CategoryLabel slug="resources" link={false} />}
        title={category?.name ?? "Resources"}
        intro="Reference pages we keep up to date, so you can check a price or a term without reading the news."
      />
      <Container className="py-10">
        <ul className="grid gap-6 md:grid-cols-3">
          {site.resources.map((resource) => (
            <li key={resource.slug} className="rounded-card border border-line p-6">
              <h2 className="font-display text-2xl font-bold tracking-tight">
                <Link href={`/resources/${resource.slug}`} className="hover:text-primary">
                  {resource.name}
                </Link>
              </h2>
              <p className="mt-2 text-base text-muted">{resource.description}</p>
              <p className="label mt-4 text-muted">{counts[resource.slug]}</p>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
