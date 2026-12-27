import { Fragment } from "react";
import Link from "next/link";
import { menuSections, plainMenuGroups, sectionBySlug, sectionGroups, sectionPath } from "@/config/sections";
import { site } from "@/config/site";
import { MastDate, MastWeather } from "./mast-clock";
import { Container } from "./ui";

export function Logo() {
  return (
    <Link href="/" className="font-display text-4xl font-black leading-none tracking-tight sm:text-5xl lg:text-4xl xl:text-5xl" data-testid="brand-link" aria-label={`${site.name} home`}>
      <span data-testid="brand">
        {site.logo.word}
        <span className="text-primary">{site.logo.suffix}</span>
      </span>
    </Link>
  );
}

type MenuLink = { href: string; name: string };

// Companies that have their own page on this site.
const companyPages: MenuLink[] = site.sponsors.flatMap((s) => ("page" in s && s.page ? [{ href: s.page.path, name: s.name }] : []));

// One menu item with a dropdown. The dropdown opens on hover or keyboard focus.
// On a phone the link goes to the page that lists the same sections.
function MenuGroup({ href, name, links, wideOnly = false }: { href: string; name: string; links: MenuLink[]; wideOnly?: boolean }) {
  return (
    <li className={`group/menu relative ${wideOnly ? "hidden lg:block" : ""}`} data-testid="menu-group">
      <Link href={href} className="hover:text-primary" aria-haspopup="true">
        {name} <span aria-hidden="true" className="hidden text-[10px] lg:inline">&#9662;</span>
      </Link>
      <ul
        className="invisible absolute left-0 top-full z-40 hidden min-w-56 rounded-card border border-line bg-paper py-2 opacity-0 shadow-lg transition-opacity group-focus-within/menu:visible group-focus-within/menu:opacity-100 group-hover/menu:visible group-hover/menu:opacity-100 lg:block"
        data-testid="menu-dropdown"
      >
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="block px-4 py-2 font-medium hover:bg-paper-alt hover:text-primary">
              {link.name}
            </Link>
          </li>
        ))}
      </ul>
    </li>
  );
}

export function Header() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-card focus:bg-paper focus:px-4 focus:py-2">
        Skip to content
      </a>
      <header className="bg-paper">
        <div className="inverted">
          <Container className="flex items-center justify-between gap-3 py-2 text-sm">
            <div className="flex items-center gap-4">
              <MastDate />
              <p className="hidden text-white/80 lg:block" data-testid="masthead-line">
                {site.masthead}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <MastWeather />
              <Link href="/search" className="hover:underline">
                Search
              </Link>
              <Link href="/subscribe" className="font-semibold hover:underline">
                Subscribe
              </Link>
            </div>
          </Container>
        </div>
        {/* One row on a wide screen: the logo on the left, the menu on the right. */}
        <div className="border-b-[3px] border-b-ink">
          <Container className="lg:flex lg:items-center lg:justify-between lg:gap-6">
            <div className="py-3 lg:py-4">
              <Logo />
            </div>
            <nav aria-label="Categories" className="scroll-row menu-row border-t border-line lg:border-0">
            <ul className="flex w-max gap-x-6 gap-y-2 whitespace-nowrap py-3 text-sm font-semibold capitalize lg:w-auto lg:justify-end lg:gap-x-4 xl:gap-x-7">
              {/* On a wide screen the story categories fold into one menu. On a phone they stay in the row, which scrolls sideways. */}
              <MenuGroup href="/" name="News" links={site.categories.map((c) => ({ href: `/${c.slug}`, name: c.name }))} wideOnly />
              {sectionGroups.map((group) => (
                <Fragment key={group.slug}>
                  {plainMenuGroups.includes(group.slug) ? (
                    <li>
                      <Link href={`/${group.slug}`} className="hover:text-primary" data-testid="menu-plain">
                        {group.name}
                      </Link>
                    </li>
                  ) : (
                  <MenuGroup
                    href={`/${group.slug}`}
                    name={group.name}
                    links={[
                      ...(group.slug === "companies" ? companyPages : []),
                      // A section with its own menu item is not repeated in the dropdown.
                      ...group.sections
                        .filter((section) => !menuSections.some((entry) => entry.group === group.slug && entry.slug === section.slug))
                        .map((section) => ({ href: sectionPath(group, section), name: section.name })),
                    ]}
                  />
                  )}
                  {menuSections.flatMap((entry) => {
                    const section = entry.group === group.slug ? sectionBySlug(entry.group, entry.slug) : undefined;
                    return section
                      ? [
                          <li key={section.slug}>
                            <Link href={sectionPath(group, section)} className="hover:text-primary" data-testid="menu-section">
                              {section.name}
                            </Link>
                          </li>,
                        ]
                      : [];
                  })}
                </Fragment>
              ))}
              {site.categories.map((category) => (
                <li key={category.slug} className="lg:hidden">
                  <Link href={`/${category.slug}`} className="hover:text-primary">
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
            </nav>
          </Container>
        </div>
      </header>
    </>
  );
}
