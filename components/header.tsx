import Link from "next/link";
import { sectionGroups } from "@/config/sections";
import { site } from "@/config/site";
import { MastDate, MastWeather } from "./mast-clock";
import { ThemeToggle } from "./theme-toggle";
import { Container } from "./ui";

export function Logo() {
  return (
    <Link href="/" className="font-display text-4xl font-black leading-none tracking-tight sm:text-6xl lg:text-7xl" data-testid="brand-link" aria-label={`${site.name} home`}>
      <span data-testid="brand">
        {site.logo.word}
        <span className="text-primary">{site.logo.suffix}</span>
      </span>
    </Link>
  );
}

export function Header() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-card focus:bg-paper focus:px-4 focus:py-2">
        Skip to content
      </a>
      <header className="bg-paper">
        <div className="bg-[#0b0b0c] text-white">
          <Container className="flex items-center justify-between gap-3 py-1.5 text-sm">
            <p>
              Published by <span className="font-semibold">{site.publisher.name}</span>
            </p>
            <div className="flex items-center gap-3">
              <Link href="/search" className="hover:underline">
                Search
              </Link>
              <ThemeToggle />
              <Link href="/subscribe" className="font-semibold hover:underline">
                Subscribe
              </Link>
            </div>
          </Container>
        </div>
        <Container className="grid grid-cols-2 items-center gap-x-4 gap-y-3 py-6 md:grid-cols-[1fr_auto_1fr] md:py-10">
          <MastDate />
          <div className="col-span-2 row-start-2 text-center md:col-span-1 md:row-start-auto">
            <Logo />
            <p className="mt-3 text-base text-muted sm:text-lg">{site.masthead}</p>
          </div>
          <MastWeather />
        </Container>
        <nav aria-label="Categories" className="border-y border-line border-b-[3px] border-b-ink">
          <Container className="scroll-row">
            <ul className="mx-auto flex w-max gap-x-6 whitespace-nowrap py-3 text-[13px] font-semibold">
              {sectionGroups.map((group) => (
                <li key={group.slug}>
                  <Link href={`/${group.slug}`} className="text-primary hover:underline">
                    {group.name}
                  </Link>
                </li>
              ))}
              {site.categories.map((category) => (
                <li key={category.slug}>
                  <Link href={`/${category.slug}`} className="hover:text-primary">
                    {category.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/edition" className="hover:text-primary">
                  Daily edition
                </Link>
              </li>
            </ul>
          </Container>
        </nav>
      </header>
    </>
  );
}
