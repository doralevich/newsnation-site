import type { Metadata } from "next";
import { Suspense } from "react";
import { StoryGrid } from "@/components/story-card";
import { Container, EmptyState, PageHeader } from "@/components/ui";
import { search } from "@/lib/content";

export const metadata: Metadata = {
  title: "Search",
  description: "Search stories.",
  robots: { index: false, follow: true },
};

type Props = { searchParams: Promise<{ q?: string | string[] }> };

async function Results({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  if (!query) return <EmptyState>Type a word or two above, such as a company name or a tool.</EmptyState>;
  const results = await search(query);
  const total = results.stories.length;
  if (total === 0) {
    return (
      <div data-testid="search-empty">
        <EmptyState>Nothing matched &ldquo;{query}&rdquo;. Try fewer words or a different spelling.</EmptyState>
      </div>
    );
  }
  return (
    <div className="space-y-10" data-testid="search-results">
      <p className="label text-muted" role="status">
        {total} {total === 1 ? "result" : "results"} for &ldquo;{query}&rdquo;
      </p>
      {results.stories.length > 0 ? (
        <section aria-labelledby="found-stories">
          <h2 id="found-stories" className="mb-4 font-display text-2xl font-bold tracking-tight">
            Stories
          </h2>
          <StoryGrid stories={results.stories} />
        </section>
      ) : null}
    </div>
  );
}

export default function SearchPage({ searchParams }: Props) {
  return (
    <>
      <PageHeader title="Search" />
      <Container className="space-y-8 py-10">
        <form action="/search" method="get" role="search" className="flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="page-search">
            Search stories
          </label>
          <input id="page-search" name="q" type="search" required placeholder="Search stories" className="h-12 w-full rounded-card border border-line bg-paper px-4 text-base placeholder:text-muted sm:max-w-lg" />
          <button type="submit" className="h-12 rounded-card bg-primary px-6 font-semibold text-paper hover:opacity-90">
            Search
          </button>
        </form>
        <Suspense fallback={<p className="label text-muted">Searching</p>}>
          <Results searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}
