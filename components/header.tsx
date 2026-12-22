import Link from "next/link";
import { site } from "@/config/site";
import { SponsorStrip } from "./sponsor";
import { ThemeToggle } from "./theme-toggle";
import { Container } from "./ui";

export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight sm:text-xl" data-testid="brand-link">
      <span aria-hidden="true" className="label inline-flex h-8 items-center rounded-lg bg-primary px-2 font-medium text-paper">
        {site.logo.mark}
      </span>
      <span data-testid="brand">{site.name}</span>
    </Link>
  );
}

export function Header() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-card focus:bg-paper focus:px-4 focus:py-2">
        Skip to content
      </a>
      <SponsorStrip />
      <header className="border-b border-line bg-paper">
        <Container className="flex items-center justify-between gap-2 py-3">
          <Logo />
          <div className="flex items-center gap-2">
            <form action="/search" method="get" role="search" className="hidden md:block">
              <label className="sr-only" htmlFor="header-search">
                Search stories and resources
              </label>
              <input
                id="header-search"
                name="q"
                type="search"
                placeholder="Search"
                className="h-11 w-44 rounded-card border border-line bg-paper px-3 text-base placeholder:text-muted lg:w-56"
              />
            </form>
            <ThemeToggle />
            <Link href="/subscribe" className="inline-flex h-11 items-center rounded-card bg-primary px-3 text-base font-semibold text-paper hover:opacity-90 sm:px-4">
              Subscribe
            </Link>
          </div>
        </Container>
        <nav aria-label="Categories" className="border-t border-line">
          <Container className="scroll-row">
            <ul className="label flex gap-x-6 whitespace-nowrap py-3">
              {site.categories.map((category) => (
                <li key={category.slug}>
                  <Link href={`/${category.slug}`} className="text-muted hover:text-primary">
                    {category.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/edition" className="text-muted hover:text-primary">
                  Daily edition
                </Link>
              </li>
              <li className="md:hidden">
                <Link href="/search" className="text-muted hover:text-primary">
                  Search
                </Link>
              </li>
            </ul>
          </Container>
        </nav>
      </header>
    </>
  );
}
