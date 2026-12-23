import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HeadlineList } from "@/components/headlines";
import { Container, EmptyState, PageHeader } from "@/components/ui";
import { groupBySlug, sectionBySlug, sectionGroups, sectionPath, type SectionGroup } from "@/config/sections";
import { getHeadlinePool, headlinesFor } from "@/lib/headlines";

// Shared pages for the section groups. Each group folder under app/(site)
// passes its own slug in, so the addresses stay short and readable.

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-xs font-semibold uppercase tracking-widest text-primary">{children}</p>;
}

// Links to every section, grouped. Used on the home page.
export function SectionIndex() {
  return (
    <nav aria-label="Sections" className="grid gap-8 border-t-4 border-ink pt-5 md:grid-cols-3" data-testid="section-index">
      {sectionGroups.map((group) => (
        <div key={group.slug}>
          <h2 className="font-display text-2xl font-bold tracking-tight">
            <Link href={`/${group.slug}`} className="hover:text-primary">
              {group.name}
            </Link>
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {group.sections.map((section) => (
              <li key={section.slug}>
                <Link href={sectionPath(group, section)} className="inline-flex min-h-11 items-center border border-line px-3 text-sm font-semibold hover:border-ink">
                  {section.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function groupMetadata(groupSlug: string): Metadata {
  const group = groupBySlug(groupSlug);
  if (!group) return {};
  return { title: group.name, description: `${group.description}.`, alternates: { canonical: `/${group.slug}` } };
}

export function GroupPage({ groupSlug }: { groupSlug: string }) {
  const group = groupBySlug(groupSlug);
  if (!group) notFound();
  return (
    <>
      <PageHeader title={group.name} intro={`${group.description}.`} />
      <Container className="py-10">
        <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {group.sections.map((section) => (
            <li key={section.slug} className="border-t-[3px] border-ink py-4">
              <h2 className="font-display text-2xl font-bold tracking-tight">
                <Link href={sectionPath(group, section)} className="hover:text-primary">
                  {section.name}
                </Link>
              </h2>
              <p className="mt-1 text-base text-muted">{section.description}.</p>
            </li>
          ))}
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
      />
      <Siblings group={group} current={section.slug} />
      <Container className="py-10">
        <div className="mb-6 flex flex-wrap items-baseline gap-x-5 gap-y-1 border-t-4 border-ink pt-4">
          <h2 className="font-display text-3xl font-extrabold tracking-tight">Latest headlines</h2>
          <p className="text-sm text-muted">From around the web. Each headline opens the original article.</p>
        </div>
        {items.length > 0 ? (
          <HeadlineList items={items} />
        ) : (
          <EmptyState>Nothing on this in the past two weeks. Our own briefings for this section are on the way.</EmptyState>
        )}
      </Container>
    </>
  );
}
