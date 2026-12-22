import Link from "next/link";
import { categoryBySlug } from "@/config/site";

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  // A page can pass its own max width, such as a narrow reading column.
  const width = className.includes("max-w-") ? "" : "max-w-6xl";
  return <div className={`mx-auto w-full px-4 sm:px-6 ${width} ${className}`}>{children}</div>;
}

// One small colored label per category. Color never fills a whole card.
export function CategoryLabel({ slug, link = true }: { slug: string; link?: boolean }) {
  const category = categoryBySlug(slug);
  if (!category) return null;
  const body = (
    <>
      <span aria-hidden="true" className="inline-block h-2 w-2 rounded-[2px]" style={{ background: `var(--cat-${slug})` }} />
      {category.name}
    </>
  );
  const className = "label inline-flex items-center gap-2 font-medium uppercase";
  const style = { color: `var(--cat-${slug})` };
  return link ? (
    <Link href={`/${slug}`} className={`${className} hover:underline`} style={style}>
      {body}
    </Link>
  ) : (
    <span className={className} style={style}>
      {body}
    </span>
  );
}

export function SectionHeading({ title, href, linkLabel }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-6 flex items-baseline justify-between gap-4 border-t-2 border-ink pt-4">
      <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
      {href && linkLabel ? (
        <Link href={href} className="label text-primary hover:underline">
          {linkLabel}
        </Link>
      ) : null}
    </div>
  );
}

export function PageHeader({ eyebrow, title, intro }: { eyebrow?: React.ReactNode; title: string; intro?: string }) {
  return (
    <header className="border-b border-line bg-paper-alt">
      <Container className="py-10 sm:py-14">
        {eyebrow ? <div className="mb-3">{eyebrow}</div> : null}
        <h1 className="max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">{title}</h1>
        {intro ? <p className="mt-4 max-w-2xl text-muted">{intro}</p> : null}
      </Container>
    </header>
  );
}

export function SampleNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="label rounded-card border border-dashed border-line bg-paper-alt px-4 py-3 text-muted" data-testid="sample-note">
      <strong className="font-medium text-ink">SAMPLE.</strong> {children}
    </p>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <p className="rounded-card border border-line bg-paper-alt px-5 py-8 text-center text-muted">{children}</p>;
}
