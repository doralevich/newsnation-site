import Link from "next/link";
import { site } from "@/config/site";
import { Container, PageHeader } from "./ui";

export function TrustPage({ title, intro, draft = false, children }: { title: string; intro: string; draft?: boolean; children: React.ReactNode }) {
  return (
    <>
      <PageHeader title={title} intro={intro} />
      <nav aria-label="About this site" className="scroll-row border-b border-line">
        <Container>
          <ul className="flex gap-x-6 whitespace-nowrap py-3 text-sm font-semibold">
            {site.trustPages.map((page) => (
              <li key={page.slug}>
                <Link href={`/${page.slug}`} className="hover:text-primary">
                  {page.name}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </nav>
      <Container className="py-10">
        <div className="max-w-3xl space-y-8">
        {draft ? (
          <p className="label border-l-4 border-ink bg-paper-alt px-4 py-3 text-muted" data-testid="draft-note">
            <strong className="font-medium text-ink">DRAFT.</strong> This page has not been reviewed by an attorney yet. It will be reviewed before launch.
          </p>
        ) : null}
          {children}
        </div>
      </Container>
    </>
  );
}

export function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="prose-story space-y-3">
      <h2 className="font-display text-2xl font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

export function Bullets({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="list-disc space-y-2 pl-6">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}
