import type { Metadata } from "next";
import { Container, EmptyState, PageHeader, SampleNote } from "@/components/ui";
import { getSnapshot } from "@/lib/content";
import { dayOnly } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  const snapshot = await getSnapshot();
  return {
    title: "Tool directory",
    description: "What each AI tool does, who it suits, what it costs, and when we last checked.",
    alternates: { canonical: "/resources/tools" },
    robots: snapshot.tools.some((t) => t.isSample) ? { index: false, follow: true } : undefined,
  };
}

export default async function ToolsPage() {
  const { tools } = await getSnapshot();
  return (
    <>
      <PageHeader title="Tool directory" intro="What each tool does, who it suits and what it costs. Every row shows the date we last checked it." />
      <Container className="space-y-6 py-10">
        {tools.some((t) => t.isSample) ? <SampleNote>These tools and prices are made up for design work.</SampleNote> : null}
        {tools.length > 0 ? (
          <ul className="grid gap-6 md:grid-cols-2">
            {tools.map((tool) => (
              <li key={tool.slug} id={tool.slug} className="flex flex-col gap-3 rounded-card border border-line p-6">
                <h2 className="font-display text-xl font-bold tracking-tight">
                  <a href={tool.url} rel="noopener" className="hover:text-primary">
                    {tool.name}
                  </a>
                </h2>
                <p className="text-base">{tool.whatItDoes}</p>
                <dl className="grid gap-2 text-base">
                  <div>
                    <dt className="label text-muted">Who it suits</dt>
                    <dd>{tool.whoItSuits}</dd>
                  </div>
                  <div>
                    <dt className="label text-muted">Price</dt>
                    <dd>{tool.priceNote}</dd>
                  </div>
                </dl>
                <p className="label mt-auto text-muted" data-testid="last-checked">
                  Last checked {dayOnly(tool.lastCheckedAt)}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState>The directory is being put together.</EmptyState>
        )}
      </Container>
    </>
  );
}
