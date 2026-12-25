import { getHeadlines, type Headline } from "@/lib/headlines";
import { Container } from "./ui";

function day(iso: string): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(iso));
}

export function HeadlineList({ items }: { items: Headline[] }) {
  return (
    <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3" data-testid="headline-list">
      {items.map((item) => (
        <li key={item.url} className="border-t border-line py-4">
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-primary">
            {item.source} &middot; <time dateTime={item.publishedAt}>{day(item.publishedAt)}</time>
          </p>
          <a href={item.url} target="_blank" rel="noopener" className="font-display text-[17px] font-medium leading-snug tracking-tight hover:underline">
            {item.headline}
          </a>
        </li>
      ))}
    </ol>
  );
}

// Other outlets' headlines, each linking to the original article.
export async function Headlines() {
  const items = await getHeadlines();
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="headlines" className="py-10" data-testid="headlines">
      <Container>
        <div className="mb-6 flex flex-wrap items-baseline gap-x-5 gap-y-1 border-t-4 border-ink pt-4">
          <h2 id="headlines" className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Latest AI headlines
          </h2>
          <p className="text-sm text-muted">From around the web, updated through the day. Each headline opens the original article.</p>
        </div>
        <HeadlineList items={items} />
      </Container>
    </section>
  );
}
