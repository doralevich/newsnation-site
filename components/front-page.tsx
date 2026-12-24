import Link from "next/link";
import { groupBySlug, sectionGroups, sectionPath } from "@/config/sections";
import { site, storyCategories } from "@/config/site";
import { getCategoryHeadlines, getHeadlinePool, getHeadlines, getTopHeadlines, headlinesFor, type Headline } from "@/lib/headlines";
import { photoFor } from "@/lib/photos";
import { HeadlineList } from "./headlines";
import { SponsorFeature, SponsorTile } from "./sponsor";
import { Photo } from "./story-card";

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
    <p className="text-xs font-semibold uppercase leading-normal tracking-[0.09em] text-primary">
      {item.source} <span className="text-ink">&middot; <time dateTime={item.publishedAt}>{ago(item.publishedAt, now)}</time></span>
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

// The page is white with black type and one red accent. The top block is three
// columns: the lead story in the middle, more top stories and an
// advertisement on each side.
const WRAP = "mx-auto w-full max-w-[1360px] px-[clamp(18px,4vw,48px)]";

function SideItem({ item, now, photo }: { item: Headline; now: number; photo?: ReturnType<typeof photoFor> }) {
  return (
    <article className="group relative border-t border-line py-5 first:border-t-0 first:pt-0">
      {photo ? <Photo image={photo} sizes="(min-width: 1024px) 280px, 50vw" className="mb-3" /> : null}
      <Byline item={item} now={now} />
      <h3 className="mt-2">
        <Title item={item} className="text-[22px] font-bold leading-[1.2]" />
      </h3>
    </article>
  );
}

export async function FrontPage() {
  const [top, latest, pool, byCategory] = await Promise.all([getTopHeadlines(11), getHeadlines(), getHeadlinePool(), getCategoryHeadlines()]);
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
  const [lead, ...rest] = take(top, 10);
  if (!lead) return null;
  const leadPhoto = photoFor(lead.headline, used);
  const left = rest.slice(0, 3);
  const right = rest.slice(3, 6);
  const under = rest.slice(6, 9);
  const [adLeft, adRight] = site.sponsors;
  // A band for every story category that has news, then the company and topic sections.
  const categoryBands = storyCategories()
    .map((category) => ({ key: category.slug, name: category.name, href: `/${category.slug}`, items: take(byCategory[category.slug] ?? [], 4) }))
    .filter((band) => band.items.length >= 2);
  // The professions get their own block high on the page, each with its newest headline.
  const professions = groupBySlug("ai-for");
  const professionCards = (professions?.sections ?? []).map((section) => ({ section, latest: headlinesFor(pool, section, 1)[0], photo: photoFor(section.name, used) }));
  const sectionBands = sectionGroups
    .filter((group) => group.slug !== "ai-for")
    .flatMap((group) => group.sections.map((section) => ({ key: section.slug, name: section.name, href: sectionPath(group, section), items: take(headlinesFor(pool, section, 12), 4) })))
    .filter((band) => band.items.length >= 3)
    .slice(0, 6);
  const bands = [...categoryBands, ...sectionBands];
  const more = take(latest, 9);

  return (
    <div data-testid="front-page">
      <div className={`${WRAP} grid grid-cols-1 gap-y-9 pb-16 pt-9 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.5fr)_minmax(0,1fr)]`}>
        <section aria-labelledby="top-stories" className="md:col-span-2 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:border-x lg:border-line lg:px-8">
          <h2 id="top-stories" className="sr-only">
            Top story
          </h2>
          <article className="group relative" data-testid="lead-headline">
            <Photo image={leadPhoto} shape="card" sizes="(min-width: 1024px) 760px, 100vw" priority className="mb-6" />
            <Byline item={lead} now={now} />
            <h3 className="mt-2">
              <Title item={lead} className="text-[clamp(32px,4.2vw,56px)] font-extrabold leading-[1.02]" />
            </h3>
          </article>
          {under.length > 0 ? (
            <ol className="mt-9 grid gap-x-[22px] gap-y-6 sm:grid-cols-3">
              {under.map((item) => (
                <li key={item.url} className="group relative border-t-[3px] border-ink pt-3">
                  <Byline item={item} now={now} />
                  <h3 className="mt-1.5">
                    <Title item={item} className="text-lg font-bold leading-tight" />
                  </h3>
                </li>
              ))}
            </ol>
          ) : null}
        </section>

        <section aria-labelledby="also-today" className="border-t-[3px] border-ink pt-5 md:pr-5 lg:col-start-1 lg:row-start-1 lg:border-t-0 lg:pr-7 lg:pt-0">
          <h2 id="also-today" className="sr-only">
            Also today
          </h2>
          {left.map((item) => (
            <SideItem key={item.url} item={item} now={now} />
          ))}
          {adLeft ? (
            <div className="mt-6">
              <SponsorTile sponsor={adLeft} placement="home" />
            </div>
          ) : null}
        </section>

        <section aria-label="More top stories" className="border-t-[3px] border-ink pt-5 md:border-l md:border-l-line md:pl-5 lg:col-start-3 lg:row-start-1 lg:border-l-0 lg:border-t-0 lg:pl-7 lg:pt-0">
          {right.map((item, index) => (
            <SideItem key={item.url} item={item} now={now} photo={index === 0 ? photoFor(item.headline, used) : undefined} />
          ))}
          {adRight ? (
            <div className="mt-6">
              <SponsorTile sponsor={adRight} placement="home" />
            </div>
          ) : null}
        </section>
      </div>

      {professions ? (
        <div className={WRAP}>
          <section aria-labelledby="professions" className="border-t-[3px] border-ink pb-16 pt-9" data-testid="professions">
            <div className="mb-7 flex flex-wrap items-baseline gap-x-5 gap-y-1">
              <h2 id="professions" className="font-display text-[clamp(26px,3vw,38px)] font-extrabold leading-[1.1] tracking-tight">
                <Link href={`/${professions.slug}`} className="hover:text-primary">
                  {professions.name}
                </Link>
              </h2>
              <p className="text-[15px]">{professions.description}.</p>
            </div>
            <ul className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
              {professionCards.map(({ section, latest, photo }) => (
                <li key={section.slug} className="group relative">
                  <Photo image={photo} sizes="(min-width: 1024px) 300px, 50vw" className="mb-3" />
                  <h3>
                    <Link href={sectionPath(professions, section)} className="font-display text-[22px] font-bold leading-[1.2] tracking-tight after:absolute after:inset-0 group-hover:text-primary">
                      {section.name}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-[15px] leading-snug">{section.description}.</p>
                  {latest ? (
                    <p className="mt-3 border-t border-line pt-3 text-[15px] font-semibold leading-snug">
                      <span className="block text-xs font-semibold uppercase tracking-[0.09em] text-primary">Latest, {latest.source}</span>
                      {latest.headline}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}

      {adLeft ? <SponsorFeature sponsor={adLeft} placement="home" /> : null}

      {bands.map(({ key, name, href, items }) => (
        <div key={key} className={`${WRAP}`}>
          <section
            aria-labelledby={`band-${key}`}
            className={`grid gap-x-8 gap-y-[22px] border-b border-line py-14 lg:grid-cols-[220px_minmax(0,1fr)]`}
            data-testid="news-band"
          >
            <div className="self-start border-t-4 border-primary pt-3">
              <h2 id={`band-${key}`} className="font-display text-2xl font-extrabold leading-[1.1] tracking-tight">
                {name}
              </h2>
              <Link href={href} className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">
                More {name.replace(/\?$/, "")}
              </Link>
            </div>
            <ul className="grid gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((item, at) => (
                <li key={item.url} className="group relative border-t-[3px] border-ink pt-3">
                  {at === 0 ? <Photo image={photoFor(item.headline, used)} sizes="(min-width: 1024px) 250px, 50vw" className="mb-3" /> : null}
                  <Byline item={item} now={now} />
                  <h3 className="mt-1.5">
                    <Title item={item} className={at === 0 ? "text-[22px] font-bold leading-[1.2]" : "text-xl font-semibold leading-tight"} />
                  </h3>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ))}

      {more.length > 0 ? (
        <div className={`${WRAP} pb-11 pt-9`}>
          <section aria-labelledby="headlines" data-testid="headlines">
            <div className="mb-6 flex flex-wrap items-baseline gap-x-5 gap-y-1">
              <h2 id="headlines" className="font-display text-[clamp(26px,3vw,38px)] font-extrabold leading-[1.1] tracking-tight">
                More headlines
              </h2>
              <p className="text-[15px]">From around the web, updated through the day. Each headline opens the original article.</p>
            </div>
            <HeadlineList items={more} />
          </section>
        </div>
      ) : null}
    </div>
  );
}

// The advertisements for a page that has no news to show, so they are never missing.
export async function FallbackAds() {
  if ((await getTopHeadlines(11)).length > 0) return null;
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {site.sponsors.map((sponsor) => (
        <SponsorTile key={sponsor.id} sponsor={sponsor} placement="home" />
      ))}
    </div>
  );
}
