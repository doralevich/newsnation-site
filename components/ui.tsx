import Image from "next/image";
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
    <div className="mb-8 flex items-baseline justify-between gap-4 border-t-4 border-ink pt-3">
      <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      {href && linkLabel ? (
        <Link href={href} className="label text-primary hover:underline">
          {linkLabel}
        </Link>
      ) : null}
    </div>
  );
}

export function PageHeader({ eyebrow, title, intro, image }: { eyebrow?: React.ReactNode; title: string; intro?: string; image?: { src: string; alt: string } }) {
  // With a photograph, the title sits on it in white over a dark wash.
  if (image) {
    return (
      <header className="relative isolate overflow-hidden bg-ink" data-testid="page-banner">
        <Image src={image.src} alt={image.alt} fill priority sizes="100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-black/65" aria-hidden="true" />
        <Container className="py-12 sm:py-16">
          {eyebrow ? <div className="mb-3 [&_*]:text-white/85">{eyebrow}</div> : null}
          <h1 className="max-w-4xl font-display text-[clamp(32px,5vw,56px)] font-bold leading-[1.02] tracking-tight text-white">{title}</h1>
          {intro ? <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/90">{intro}</p> : null}
        </Container>
      </header>
    );
  }
  return (
    <header className="border-b border-line">
      <Container className="py-10 sm:py-16">
        {eyebrow ? <div className="mb-4">{eyebrow}</div> : null}
        <h1 className="max-w-4xl font-display text-5xl font-bold leading-[0.98] tracking-tight sm:text-7xl">{title}</h1>
        {intro ? <p className="mt-5 max-w-2xl text-xl text-muted">{intro}</p> : null}
      </Container>
    </header>
  );
}

export function SampleNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="label border-l-4 border-ink bg-paper-alt px-4 py-3 text-muted" data-testid="sample-note">
      <strong className="font-medium text-ink">SAMPLE.</strong> {children}
    </p>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <p className="border-l-4 border-primary bg-paper-alt px-5 py-6 text-muted">{children}</p>;
}
