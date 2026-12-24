import Link from "next/link";
import { sectionGroups, sectionPath } from "@/config/sections";
import { storyCategories } from "@/config/site";
import { getCategoryHeadlines, getHeadlinePool, getHeadlines, getTopHeadlines, headlinesFor, type Headline } from "@/lib/headlines";
import { photoFor } from "@/lib/photos";
import { HeadlineList } from "./headlines";
import { Photo } from "./story-card";
import { Container } from "./ui";

// The front page, built from the day's real news. Every headline belongs to
// the outlet named beside it and opens the original article. The photographs
// are our own licensed stock pictures, never the outlet's.

function ago(iso: string, now: number): string {
  const hours = Math.max(0, Math.round((now - Date.parse(iso)) / 3600000));
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

function Byline({ item, now }: { item: Headline; now: number }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-widest text-primary">
      {item.source} <span className="text-muted">&middot; <time dateTime={item.publishedAt}>{ago(item.publishedAt, now)}</time></span>
    </p>
  );
}

function Title({ item, className }: { item: Headline; className: string }) {
  return (
    <a href={item.url} target="_blank" rel="noopener" className={`font-display tracking-tight after:absolute after:inset-0 group-hover:text-primary ${className}`}>
      {item.headline}
    </a>
  );
}

export async function FrontPage() {
  const [top, latest, pool, byCategory] = await Promise.all([getTopHeadlines(9), getHeadlines(), getHeadlinePool(), getCategoryHeadlines()]);
  if (top.length === 0) return null;
  // Read once here so every card on the page agrees on the time.
  const now = Math.max(...pool.map((item) => Date.parse(item.publishedAt)), ...top.map((item) => Date.parse(item.publishedAt)));
  const used = new Set<string>();
  const shown = new Set<string>();
  const take = (items: Headline[], count: number) => {
    const picked = items.filter((item) => !shown.has(item.url)).slice(0, count);
    picked.forEach((item) => shown.add(item.url));
    return picked;
  };
  const [lead, ...rest] = take(top, 9);
  if (!lead) return null;
  const side = rest.slice(0, 4);
  const grid = rest.slice(4, 8);
  // A band for every story category that has news, then the company and topic sections.
  const categoryBands = storyCategories()
    .map((category) => ({ key: category.slug, name: category.name, href: `/${category.slug}`, items: take(byCategory[category.slug] ?? [], 4) }))
    .filter((band) => band.items.length >= 2);
  const sectionBands = sectionGroups
    .flatMap((group) => group.sections.map((section) => ({ key: section.slug, name: section.name, href: sectionPath(group, section), items: take(headlinesFor(pool, section, 12), 4) })))
    .filter((band) => band.items.length >= 3)
    .slice(0, 6);
  const bands = [...categoryBands, ...sectionBands];
  const more = take(latest, 9);

  return (
    <div data-testid="front-page">
      <Container className="grid gap-x-10 gap-y-10 py-8 lg:grid-cols-3 lg:py-10">
        <section aria-labelledby="top-stories" className="lg:col-span-2">
          <h2 id="top-stories" className="mb-4 border-t-4 border-ink pt-3 text-sm font-bold uppercase tracking-widest">
            Top story
          </h2>
          <article className="group relative flex flex-col gap-4" data-testid="lead-headline">
            <Photo image={photoFor(lead.headline, used)} shape="wide" sizes="(min-width: 1024px) 800px, 100vw" priority />
            <Byline item={lead} now={now} />
            <h3>
              <Title item={lead} className="text-4xl font-extrabold leading-[1.03] sm:text-5xl lg:text-6xl" />
            </h3>
          </article>
        </section>
        <section aria-labelledby="also-today">
          <h2 id="also-today" className="mb-1 border-t-4 border-ink pt-3 text-sm font-bold uppercase tracking-widest">
            Also today
          </h2>
          <ol>
            {side.map((item) => (
              <li key={item.url} className="group relative grid grid-cols-[1fr_6.5rem] items-start gap-4 border-b border-line py-4 last:border-b-0">
                <div className="space-y-1.5">
                  <Byline item={item} now={now} />
                  <h3>
                    <Title item={item} className="text-xl font-bold leading-tight" />
                  </h3>
                </div>
                <Photo image={photoFor(item.headline, used)} shape="square" sizes="104px" />
              </li>
            ))}
          </ol>
        </section>
      </Container>

      {grid.length > 0 ? (
        <Container className="pb-10">
          <ul className="grid gap-x-8 gap-y-8 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {grid.map((item) => (
              <li key={item.url} className="group relative flex flex-col gap-3">
                <Photo image={photoFor(item.headline, used)} sizes="(min-width: 1024px) 290px, (min-width: 640px) 50vw, 100vw" />
                <Byline item={item} now={now} />
                <h3>
                  <Title item={item} className="text-xl font-bold leading-tight" />
                </h3>
              </li>
            ))}
          </ul>
        </Container>
      ) : null}

      {bands.map(({ key, name, href, items }, index) => {
        const [first, ...others] = items;
        if (!first) return null;
        return (
          <section key={key} aria-labelledby={`band-${key}`} className={index % 2 === 0 ? "bg-paper-alt py-10" : "py-10"} data-testid="news-band">
            <Container>
              <div className="mb-6 flex items-baseline justify-between gap-4 border-t-4 border-ink pt-3">
                <h2 id={`band-${key}`} className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {name}
                </h2>
                <Link href={href} className="text-sm font-semibold text-primary hover:underline">
                  More {name.replace(/\?$/, "")}
                </Link>
              </div>
              <div className="grid gap-x-10 gap-y-6 lg:grid-cols-2">
                <article className={`group relative grid gap-4 sm:grid-cols-2 ${index % 2 === 1 ? "lg:order-2" : ""}`}>
                  <Photo image={photoFor(first.headline, used)} sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw" />
                  <div className="space-y-2">
                    <Byline item={first} now={now} />
                    <h3>
                      <Title item={first} className="text-2xl font-bold leading-tight" />
                    </h3>
                  </div>
                </article>
                <ol>
                  {others.map((item) => (
                    <li key={item.url} className="group relative space-y-1.5 border-b border-line py-3 first:pt-0 last:border-b-0">
                      <Byline item={item} now={now} />
                      <h3>
                        <Title item={item} className="text-lg font-bold leading-snug" />
                      </h3>
                    </li>
                  ))}
                </ol>
              </div>
            </Container>
          </section>
        );
      })}

      {more.length > 0 ? (
        <section aria-labelledby="headlines" className="py-10" data-testid="headlines">
          <Container>
            <div className="mb-6 flex flex-wrap items-baseline gap-x-5 gap-y-1 border-t-4 border-ink pt-4">
              <h2 id="headlines" className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                More headlines
              </h2>
              <p className="text-sm text-muted">From around the web, updated through the day. Each headline opens the original article.</p>
            </div>
            <HeadlineList items={more} />
          </Container>
        </section>
      ) : null}
    </div>
  );
}
