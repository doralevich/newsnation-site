import { Container, PageHeader } from "./ui";

export function TrustPage({ title, intro, draft = false, children }: { title: string; intro: string; draft?: boolean; children: React.ReactNode }) {
  return (
    <>
      <PageHeader title={title} intro={intro} />
      <Container className="max-w-3xl space-y-8 py-10">
        {draft ? (
          <p className="label rounded-card border border-dashed border-line bg-paper-alt px-4 py-3 text-muted" data-testid="draft-note">
            <strong className="font-medium text-ink">DRAFT.</strong> This page has not been reviewed by an attorney yet. It will be reviewed before launch.
          </p>
        ) : null}
        {children}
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
