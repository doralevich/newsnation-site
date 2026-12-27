import { photoFor } from "@/lib/photos";
import { Photo } from "./story-card";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HeadlineList } from "@/components/headlines";
import { Container, EmptyState, PageHeader } from "@/components/ui";
import { groupBySlug, sectionBySlug, sectionPath, type Section, type SectionGroup } from "@/config/sections";
import { site } from "@/config/site";
import { SponsorListing } from "./sponsor";
import { getHeadlinePool, headlinesFor, headlinesForAny, type Headline } from "@/lib/headlines";

// Shared pages for the section groups. Each group folder under app/(site)
// passes its own slug in, so the addresses stay short and readable.

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-xs font-semibold uppercase tracking-widest text-primary">{children}</p>;
}

export function groupMetadata(groupSlug: string): Metadata {
  const group = groupBySlug(groupSlug);
  if (!group) return {};
  return { title: group.name, description: `${group.description}.`, alternates: { canonical: `/${group.slug}` } };
}

// The picture at the top of a section's card: the company's mark, our photograph for the section, or a stock picture.
function SectionArt({ section, used }: { section: Section; used: Set<string> }) {
  if (section.logo) {
    return (
      <div className="flex aspect-[16/9] items-center justify-center border-b border-line bg-white" data-testid="section-logo">
        <Image src={section.logo} alt={`${section.name} logo`} width={72} height={72} unoptimized className="h-[72px] w-[72px]" />
      </div>
    );
  }
  const image = section.image ? { ...section.image, credit: "Pexels" } : photoFor(section.name, used);
  return <Photo image={image} shape="wide" sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="rounded-none" />;
}

// The newest headlines for a page: three with photographs, then a list.
function LatestHeadlines({ items }: { items: Headline[] }) {
  const used = new Set<string>();
  return (
    <Container className="py-8">
      <div className="mb-6 flex flex-wrap items-baseline gap-x-5 gap-y-1 border-t-4 border-ink pt-4">
        <h2 className="font-display text-2xl font-semibold tracking-tight">Latest headlines</h2>
        <p className="text-sm text-muted">From around the web. Each headline opens the original article.</p>
      </div>
      {items.length > 0 ? (
        <>
          <ul className="mb-8 grid gap-x-8 gap-y-8 sm:grid-cols-3" data-testid="section-top">
            {items.slice(0, 3).map((item, index) => (
              <li key={item.url} className="group relative flex flex-col gap-3">
                <Photo image={photoFor(item.headline, used)} sizes="(min-width: 640px) 33vw, 100vw" priority={index === 0} />
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">{item.source}</p>
                <h3>
                  <a href={item.url} target="_blank" rel="noopener" className="font-display text-lg font-medium leading-snug tracking-tight after:absolute after:inset-0 group-hover:text-primary">
                    {item.headline}
                  </a>
                </h3>
              </li>
            ))}
          </ul>
          {items.length > 3 ? <HeadlineList items={items.slice(3)} /> : null}
        </>
      ) : (
        <EmptyState>Nothing on this yet. Our own briefings for this section are on the way.</EmptyState>
      )}
    </Container>
  );
}

export async function GroupPage({ groupSlug }: { groupSlug: string }) {
  const group = groupBySlug(groupSlug);
  if (!group) notFound();
  const used = new Set<string>();
  // Our sister company is itself an AI company, so it is listed with the companies.
  const sponsor = group.slug === "companies" ? site.sponsors[0] : undefined;
  const items = group.feed ? headlinesForAny(await getHeadlinePool(), group.feed) : null;
  return (
    <>
      <PageHeader title={group.name} intro={`${group.description}.`} image={group.image} />
      {items ? <LatestHeadlines items={items} /> : null}
      <Container className={items ? "pb-10" : "py-10"}>
        {items ? <h2 className="mb-6 border-t-4 border-ink pt-4 font-display text-2xl font-semibold tracking-tight">More to explore</h2> : null}
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="section-cards">
          {group.sections.map((section) => (
            <li key={section.slug}>
              <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line transition-shadow hover:shadow-md">
                <SectionArt section={section} used={used} />
                <div className="flex grow flex-col p-5">
                  <h2 className="font-display text-xl font-semibold tracking-tight">
                    <Link href={sectionPath(group, section)} className="after:absolute after:inset-0 group-hover:text-primary">
                      {section.name}
                    </Link>
                  </h2>
                  <p className="mt-1 text-[15px] leading-snug text-muted">{section.description}.</p>
                  <p className="mt-auto pt-4 text-sm font-semibold text-primary" aria-hidden="true">
                    See the latest &rarr;
                  </p>
                </div>
              </article>
            </li>
          ))}
          {sponsor ? (
            <li>
              <SponsorListing sponsor={sponsor} placement="section" />
            </li>
          ) : null}
        </ul>
      </Container>
    </>
  );
}

export function sectionParams(groupSlug: string): { slug: string }[] {
  return (groupBySlug(groupSlug)?.sections ?? []).map((section) => ({ slug: section.slug }));
}

export function sectionMetadata(groupSlug: string, slug: string): Metadata {
  const section = sectionBySlug(groupSlug, slug);
  if (!section) return {};
  return { title: section.name, description: `${section.description}.`, alternates: { canonical: `/${groupSlug}/${slug}` } };
}

function Siblings({ group, current }: { group: SectionGroup; current: string }) {
  return (
    <nav aria-label={group.name} className="scroll-row border-b border-line">
      <Container>
        <ul className="flex gap-x-6 whitespace-nowrap py-3 text-sm font-semibold">
          {group.sections.map((section) => (
            <li key={section.slug}>
              <Link href={sectionPath(group, section)} aria-current={section.slug === current ? "page" : undefined} className="hover:text-primary aria-[current=page]:text-primary">
                {section.name}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </nav>
  );
}

export async function SectionPage({ groupSlug, slug }: { groupSlug: string; slug: string }) {
  const group = groupBySlug(groupSlug);
  const section = sectionBySlug(groupSlug, slug);
  if (!group || !section) notFound();
  const items = headlinesFor(await getHeadlinePool(), section);
  return (
    <>
      {section.image ? (
        <header className="relative isolate overflow-hidden bg-ink" data-testid="section-banner">
          <Image src={section.image.src} alt={section.image.alt} fill priority sizes="100vw" className="-z-20 object-cover" />
          <div className="absolute inset-0 -z-10 bg-black/60" aria-hidden="true" />
          <Container className="py-10 sm:py-14">
            <p className="text-xs font-semibold uppercase tracking-widest text-white/85">
              <Link href={`/${group.slug}`} className="hover:underline">
                {group.name}
              </Link>
            </p>
            <h1 className="mt-2 font-display text-[clamp(28px,4vw,44px)] font-semibold leading-tight tracking-tight text-white">{section.name}</h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/90">{section.description}.</p>
          </Container>
        </header>
      ) : (
        <PageHeader
          eyebrow={
            <Eyebrow>
              <Link href={`/${group.slug}`} className="hover:underline">
                {group.name}
              </Link>
            </Eyebrow>
          }
          title={section.name}
          intro={`${section.description}.`}
          image={group.image}
        />
      )}
      <Siblings group={group} current={section.slug} />
      <LatestHeadlines items={items} />
    </>
  );
}
