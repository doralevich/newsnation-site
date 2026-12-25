import Image from "next/image";
import Link from "next/link";
import { groupBySlug, sectionPath } from "@/config/sections";
import { site, storyCategories } from "@/config/site";
import { getHeadlinePool, getStoryLinks, type Headline } from "@/lib/headlines";
import { photoFor } from "@/lib/photos";
import { SponsorFeature, SponsorTile } from "./sponsor";
import { Photo } from "./story-card";

// The front page is a blog feed of the newest AI news, newest first. Every
// card belongs to the outlet named on it and opens the original article. The
// photographs are our own licensed stock pictures, never the outlet's.

const WRAP = "mx-auto w-full max-w-[1200px] px-[clamp(18px,4vw,40px)]";
// Cards with a photograph. The library has twenty pictures, so no card repeats one.
const CARDS = 18;
const OLDER = 12;
// Press and company news only. Research papers and early signals stay off the feed.
const MAX_TIER = 2;

function ago(iso: string, now: number): string {
  const hours = Math.max(0, Math.round((now - Date.parse(iso)) / 3600000));
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

function Meta({ item, now }: { item: Headline; now: number }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
      <span className="rounded-card bg-primary px-2 py-0.5 font-semibold uppercase tracking-wide text-white">{item.source}</span>
      <time dateTime={item.publishedAt}>{ago(item.publishedAt, now)}</time>
    </p>
  );
}

// The headline is the link. It covers the whole card, so a click anywhere opens
// it. A story we have written up opens our own page, which names and links the
// outlet. Anything else opens the original article.
function Title({ item, className }: { item: Headline; className: string }) {
  const style = `font-display tracking-tight after:absolute after:inset-0 group-hover:text-primary ${className}`;
  if (item.storyPath) {
    return (
      <Link href={item.storyPath} className={style}>
        {item.headline}
      </Link>
    );
  }
  return (
    <a href={item.url} target="_blank" rel="noopener" className={style}>
      {item.headline}
    </a>
  );
}

function ReadMore({ item }: { item: Headline }) {
  return (
    <p className="mt-auto pt-4 text-sm font-semibold text-primary" aria-hidden="true">
      {item.storyPath ? "Read our take" : `Read at ${item.source}`} &rarr;
    </p>
  );
}

function Card({ item, now, used }: { item: Headline; now: number; used: Set<string> }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-paper transition-shadow hover:shadow-md" data-testid="feed-card">
      <Photo image={photoFor(item.headline, used)} shape="wide" sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="rounded-none" />
      <div className="flex grow flex-col p-5">
        <Meta item={item} now={now} />
        <h3 className="mt-3">
          <Title item={item} className="text-[17px] font-medium leading-snug" />
        </h3>
        {item.summary ? <p className="mt-2 text-sm leading-relaxed text-muted">{item.summary}</p> : null}
        <ReadMore item={item} />
      </div>
    </article>
  );
}

function Widget({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-card border border-line p-5">
      <h2 className="mb-3 border-b-2 border-primary pb-2 font-display text-base font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

export async function FrontPage() {
  const [all, links] = await Promise.all([getHeadlinePool(), getStoryLinks()]);
  const pool = all.filter((item) => item.tier <= MAX_TIER).map((item) => (links[item.url] ? { ...item, storyPath: links[item.url] } : item));
  const [lead, ...rest] = pool;
  if (!lead) return null;
  // Read once here so every card on the page agrees on the time.
  const now = Date.parse(lead.publishedAt);
  const used = new Set<string>();
  const leadPhoto = photoFor(lead.headline, used);
  const cards = rest.slice(0, CARDS);
  const older = rest.slice(CARDS, CARDS + OLDER);
  const [adOne, adTwo] = site.sponsors;
  const professions = groupBySlug("ai-for");

  return (
    <div data-testid="front-page">
      <div className={`${WRAP} pb-14 pt-8`}>
        <section aria-labelledby="featured">
          <h2 id="featured" className="sr-only">
            Latest story
          </h2>
          <article className="group relative grid overflow-hidden rounded-card border border-line md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]" data-testid="lead-headline">
            <Photo image={leadPhoto} shape="wide" sizes="(min-width: 768px) 640px, 100vw" priority className="h-full rounded-none" />
            <div className="flex flex-col justify-center p-6 md:p-8">
              <Meta item={lead} now={now} />
              <h3 className="mt-3">
                <Title item={lead} className="text-[clamp(22px,2.4vw,30px)] font-medium leading-[1.2]" />
              </h3>
              {lead.summary ? <p className="mt-3 text-base leading-relaxed text-muted">{lead.summary}</p> : null}
              <ReadMore item={lead} />
            </div>
          </article>
        </section>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section aria-labelledby="latest" data-testid="feed">
            <h2 id="latest" className="mb-5 border-b-2 border-primary pb-2 font-display text-xl font-semibold tracking-tight">
              Latest articles
            </h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {cards.map((item) => (
                <Card key={item.url} item={item} now={now} used={used} />
              ))}
            </div>
            {older.length > 0 ? (
              <>
                <h2 className="mb-2 mt-12 border-b-2 border-primary pb-2 font-display text-xl font-semibold tracking-tight">More articles</h2>
                <ol className="grid gap-x-8 sm:grid-cols-2" data-testid="headline-list">
                  {older.map((item) => (
                    <li key={item.url} className="group relative border-b border-line py-3">
                      <h3>
                        <Title item={item} className="text-[15px] font-medium leading-snug" />
                      </h3>
                      <p className="mt-1 text-xs text-muted">
                        {item.source} &middot; <time dateTime={item.publishedAt}>{ago(item.publishedAt, now)}</time>
                      </p>
                    </li>
                  ))}
                </ol>
              </>
            ) : null}
          </section>

          <aside aria-label="More on this site" className="flex flex-col gap-6">
            {adOne ? <SponsorTile sponsor={adOne} placement="home" /> : null}
            {professions ? (
              <div data-testid="professions">
                <Widget title="AI for your profession">
                  <ul className="text-[15px]">
                    {professions.sections.map((section) => (
                      <li key={section.slug} className="border-b border-line last:border-b-0">
                        <Link href={sectionPath(professions, section)} className="flex min-h-11 items-center gap-3 py-2.5 hover:text-primary">
                          {section.image ? <Image src={section.image.src} alt="" width={64} height={44} className="h-11 w-16 shrink-0 rounded-card object-cover" /> : null}
                          <span className="grow">{section.name}</span> <span aria-hidden="true">&rarr;</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Widget>
              </div>
            ) : null}
            <Widget title="Topics">
              <ul className="flex flex-wrap gap-2 text-sm">
                {storyCategories().map((category) => (
                  <li key={category.slug}>
                    <Link href={`/${category.slug}`} className="inline-flex min-h-9 items-center rounded-card border border-line px-3 hover:border-primary hover:text-primary">
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </Widget>
            {adTwo ? <SponsorTile sponsor={adTwo} placement="home" /> : null}
          </aside>
        </div>
      </div>

      {adOne ? <SponsorFeature sponsor={adOne} placement="home" /> : null}
    </div>
  );
}

// The advertisements for a page that has no news to show, so they are never missing.
export async function FallbackAds() {
  if ((await getHeadlinePool()).some((item) => item.tier <= MAX_TIER)) return null;
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {site.sponsors.map((sponsor) => (
        <SponsorTile key={sponsor.id} sponsor={sponsor} placement="home" />
      ))}
    </div>
  );
}
