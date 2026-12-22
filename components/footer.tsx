import Link from "next/link";
import { site, sponsorHref } from "@/config/site";
import { Logo } from "./header";
import { Container } from "./ui";

function Column({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="label mb-3 font-medium uppercase text-muted">{title}</h2>
      <ul className="space-y-2 text-base">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="hover:text-primary hover:underline">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-paper-alt">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-base text-muted">{site.tagline}</p>
          <p className="label mt-4">
            <a href="/feed.xml" className="text-primary hover:underline">
              RSS feed
            </a>
          </p>
        </div>
        <Column title="Categories" links={site.categories.map((c) => ({ href: `/${c.slug}`, label: c.name }))} />
        <Column
          title="Resources"
          links={[
            ...site.resources.map((r) => ({ href: `/resources/${r.slug}`, label: r.name })),
            { href: "/edition", label: "Daily edition" },
            { href: "/search", label: "Search" },
          ]}
        />
        <Column title="About this site" links={site.trustPages.map((p) => ({ href: `/${p.slug}`, label: p.name }))} />
      </Container>
      <div className="border-t border-line">
        <Container className="space-y-3 py-8 text-sm text-muted">
          <p data-testid="ownership">{site.statements.ownership}</p>
          <p data-testid="independence">{site.statements.independence}</p>
          <p>
            Sponsors:{" "}
            {site.sponsors.map((sponsor, index) => (
              <span key={sponsor.id}>
                {index > 0 ? ", " : null}
                <a href={sponsorHref(sponsor.url, "footer")} rel="sponsored noopener" target="_blank" className="underline underline-offset-2 hover:text-primary">
                  {sponsor.name}
                </a>
              </span>
            ))}
            . Sponsors never get favorable coverage. <Link href="/sponsors" className="underline underline-offset-2 hover:text-primary">How sponsorship works</Link>.
          </p>
        </Container>
      </div>
    </footer>
  );
}
