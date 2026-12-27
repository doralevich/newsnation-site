import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, PageHeader } from "@/components/ui";
import { site, sponsorHref } from "@/config/site";

// The business page for our sister company. Every word about it comes from the config file.
const company = site.sponsors.find((s) => s.page);

export const metadata: Metadata = company?.page
  ? { title: company.name, description: company.page.intro, alternates: { canonical: company.page.path } }
  : {};

export default function CompanyPage() {
  if (!company?.page) notFound();
  const href = sponsorHref(company.cta.href, "section");
  const button = "inline-flex min-h-11 items-center rounded-card bg-primary px-6 text-sm font-semibold text-white hover:opacity-90";
  return (
    <>
      <PageHeader title={company.name} intro={company.page.intro} />
      <Container className="py-10">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]" data-testid="company-page">
          <div>
            {company.feature ? <h2 className="font-display text-[clamp(24px,2.6vw,34px)] font-semibold leading-[1.15] tracking-tight">{company.feature.headline}</h2> : null}
            <p className="mt-4 text-lg leading-relaxed text-muted">{company.ad.body}</p>
            <p className="mt-6">
              <a href={href} rel="sponsored noopener" target="_blank" className={button}>
                {company.cta.label}
              </a>
            </p>
          </div>
          {company.artwork ? (
            <Image src={company.artwork.banner.src} alt={company.artwork.banner.alt} width={company.artwork.banner.width} height={company.artwork.banner.height} sizes="(min-width: 1024px) 600px, 100vw" priority className="h-auto w-full rounded-card" />
          ) : null}
        </div>

        {company.feature ? (
          <section aria-labelledby="what-it-does" className="mt-14">
            <h2 id="what-it-does" className="mb-5 border-b-2 border-primary pb-2 font-display text-xl font-semibold tracking-tight">
              What it does
            </h2>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {company.feature.points.map((point) => (
                <li key={point.title} className="rounded-card border border-line p-5">
                  <h3 className="font-display text-lg font-semibold tracking-tight">{point.title}</h3>
                  <p className="mt-2 text-[15px] leading-snug text-muted">{point.text}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="inverted mt-14 flex flex-col items-start gap-5 rounded-card p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight">{company.ad.headline}</h2>
            <p className="mt-2 text-base text-muted">
              <a href={sponsorHref(company.url, "section")} rel="sponsored noopener" target="_blank" className="underline underline-offset-2 hover:text-primary">
                Visit the website
              </a>
            </p>
          </div>
          <a href={href} rel="sponsored noopener" target="_blank" className={button}>
            {company.cta.label}
          </a>
        </section>

        <p className="mt-8 max-w-3xl text-sm text-muted" data-testid="company-ownership">
          {company.page.ownership} More on <Link href="/ownership" className="underline underline-offset-2 hover:text-primary">Ownership</Link>.
        </p>
      </Container>
    </>
  );
}
