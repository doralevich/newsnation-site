import Image from "next/image";
import Link from "next/link";
import { site, sponsorHref, type Placement, type Sponsor } from "@/config/site";
import { hash } from "@/lib/cover";

const REL = "sponsored noopener";

export function pickSponsor(seed: string): Sponsor {
  const list: readonly Sponsor[] = site.sponsors;
  const sponsor = list[hash(seed) % list.length];
  if (!sponsor) throw new Error("No sponsors are configured.");
  return sponsor;
}

// The sponsor's logo when there is one, or the name as text.
function SponsorName({ sponsor, className = "" }: { sponsor: Sponsor; className?: string }) {
  if (!sponsor.logo) return <span className={`block text-xs font-semibold uppercase tracking-widest ${className}`}>{sponsor.name}</span>;
  return (
    <Image src={sponsor.logo.src} alt={sponsor.name} width={sponsor.logo.width} height={sponsor.logo.height} unoptimized style={{ height: sponsor.logo.showHeight, width: "auto" }} className={`block ${className}`} data-testid="sponsor-logo" />
  );
}

// One labeled banner across a page: a photo, the label, and one link.
export function SponsorCard({ sponsor, placement }: { sponsor: Sponsor; placement: Placement }) {
  return (
    <aside aria-label={sponsor.name} data-testid="sponsor-card">
      <a href={sponsorHref(sponsor.cta.href, placement)} rel={REL} target="_blank" className="group relative flex min-h-56 flex-col justify-end overflow-hidden rounded-card bg-[#0b0b0c] p-6 pt-12 text-white sm:p-8 sm:pt-12">
        <Image src={sponsor.photo.src} alt={sponsor.photo.alt} fill sizes="(min-width: 1024px) 1100px, 100vw" className="object-cover opacity-45 transition-opacity group-hover:opacity-35" />
        <span className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <span className="max-w-xl">
            <SponsorName sponsor={sponsor} />
            <span className="mt-3 block font-display text-2xl font-semibold leading-tight">{sponsor.ad.headline}</span>
            <span className="mt-2 block text-base leading-snug">{sponsor.ad.body}</span>
          </span>
          <span className="inline-flex min-h-11 shrink-0 items-center self-start rounded-card bg-[#c7350b] px-5 text-sm font-semibold sm:self-auto">{sponsor.cta.label}</span>
        </span>
      </a>
    </aside>
  );
}

// An advertisement for a side column: a sharp photo on top, then the
// sponsor's logo, large, on black. The whole tile is one link.
export function SponsorTile({ sponsor, placement }: { sponsor: Sponsor; placement: Placement }) {
  if (sponsor.artwork) {
    const art = sponsor.artwork.tile;
    return (
      <aside aria-label={sponsor.name} data-testid="sponsor-tile">
        <a href={sponsorHref(sponsor.cta.href, placement)} rel={REL} target="_blank" className="group block overflow-hidden rounded-card bg-[#0b0b0c] text-white">
          <Image src={art.src} alt={art.alt} width={art.width} height={art.height} sizes="(min-width: 1024px) 320px, 100vw" className="block h-auto w-full" data-testid="sponsor-art" />
          <span className="flex min-h-11 items-center justify-center bg-[#c7350b] px-4 text-sm font-semibold group-hover:opacity-90">{sponsor.cta.label}</span>
        </a>
      </aside>
    );
  }
  return (
    <aside aria-label={sponsor.name} data-testid="sponsor-tile">
      <a href={sponsorHref(sponsor.cta.href, placement)} rel={REL} target="_blank" className="group flex flex-col overflow-hidden rounded-card bg-[#0b0b0c] text-white">
        <span className="relative block aspect-[16/9]">
          <Image src={sponsor.photo.src} alt={sponsor.photo.alt} fill sizes="(min-width: 1024px) 320px, 100vw" className="object-cover" />
        </span>
        <span className="flex flex-col border-t-[3px] border-[#c7350b] p-5">
          {sponsor.logo ? (
            <Image src={sponsor.logo.src} alt={sponsor.name} width={sponsor.logo.width} height={sponsor.logo.height} unoptimized className="block h-auto w-full max-w-[240px]" data-testid="sponsor-logo" />
          ) : (
            <span className="font-display text-2xl font-semibold tracking-tight">{sponsor.name}</span>
          )}
          <span className="mt-4 font-display text-xl font-semibold leading-tight">{sponsor.ad.headline}</span>
          <span className="mt-2 text-sm leading-snug text-white/85">{sponsor.ad.body}</span>
          <span className="mt-4 inline-flex min-h-11 items-center self-start rounded-card bg-[#c7350b] px-4 text-sm font-semibold group-hover:opacity-90">{sponsor.cta.label}</span>
        </span>
      </a>
    </aside>
  );
}

// The company's logo for a side column, with one button under it. The whole card is one link.
export function SponsorLogoCard({ sponsor, placement }: { sponsor: Sponsor; placement: Placement }) {
  return (
    <aside aria-label={sponsor.name} data-testid="sponsor-tile">
      <a href={sponsorHref(sponsor.cta.href, placement)} rel={REL} target="_blank" className="group block overflow-hidden rounded-card border border-line bg-white">
        <span className="flex items-center justify-center px-6 py-8">
          {sponsor.logoOnLight ? (
            <Image src={sponsor.logoOnLight.src} alt={sponsor.name} width={sponsor.logoOnLight.width} height={sponsor.logoOnLight.height} unoptimized className="block h-auto w-full max-w-[240px]" data-testid="sponsor-logo" />
          ) : (
            <span className="font-display text-2xl font-semibold tracking-tight text-ink">{sponsor.name}</span>
          )}
        </span>
        <span className="flex min-h-11 items-center justify-center bg-primary px-4 text-sm font-semibold text-white group-hover:opacity-90">{sponsor.homeCtaLabel ?? sponsor.cta.label}</span>
      </a>
    </aside>
  );
}

// The company's own section on the front page. Every outside link in it is marked for search engines.
export function SponsorFeature({ sponsor, placement }: { sponsor: Sponsor; placement: Placement }) {
  if (!sponsor.feature) return null;
  const href = sponsorHref(sponsor.cta.href, placement);
  if (sponsor.artwork) {
    const art = sponsor.artwork.banner;
    return (
      <aside aria-label={sponsor.name} data-testid="sponsor-feature">
        <div className="mx-auto w-full max-w-[1200px] px-[clamp(18px,4vw,40px)]">
          <a href={href} rel={REL} target="_blank" className="group block overflow-hidden rounded-card bg-[#0b0b0c]">
            <Image src={art.src} alt={art.alt} width={art.width} height={art.height} sizes="(min-width: 1200px) 1120px, 100vw" className="block h-auto w-full transition-opacity group-hover:opacity-90" />
          </a>
          <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a href={href} rel={REL} target="_blank" className="inline-flex min-h-11 items-center rounded-card bg-primary px-5 text-sm font-semibold text-white hover:opacity-90">
              {sponsor.cta.label}
            </a>
            <span className="text-sm text-muted">{sponsor.feature.body}</span>
          </p>
        </div>
      </aside>
    );
  }
  return (
    <aside aria-label={sponsor.name} data-testid="sponsor-feature">
      <div className="mx-auto w-full max-w-[1360px] px-[clamp(18px,4vw,48px)]">
        <div className="grid gap-x-12 gap-y-8 border-y-[3px] border-primary py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:py-12">
          <div>
            <span className="inline-block rounded-card bg-[#0b0b0c] px-4 py-3">
              <SponsorName sponsor={sponsor} className="text-white" />
            </span>
            <h2 className="mt-5 font-display text-[clamp(22px,2.4vw,30px)] font-semibold leading-[1.15] tracking-tight">{sponsor.feature.headline}</h2>
            <p className="mt-3 max-w-xl text-base leading-snug">{sponsor.feature.body}</p>
            <a href={href} rel={REL} target="_blank" className="mt-6 inline-flex min-h-11 items-center rounded-card bg-primary px-5 text-sm font-semibold text-white hover:opacity-90">
              {sponsor.cta.label}
            </a>
          </div>
          <ul className="grid gap-x-8 gap-y-6 self-center sm:grid-cols-2">
            {sponsor.feature.points.map((point) => (
              <li key={point.title} className="border-t-2 border-ink pt-3">
                <h3 className="font-display text-lg font-semibold leading-tight">{point.title}</h3>
                <p className="mt-1.5 text-[15px] leading-snug">{point.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}

// The company's card in a list of companies. It opens the company's own page here when it has one.
function ListingLink({ sponsor, placement, children }: { sponsor: Sponsor; placement: Placement; children: React.ReactNode }) {
  const className = "group flex h-full flex-col overflow-hidden rounded-card border border-line hover:shadow-md";
  if (sponsor.page) return <Link href={sponsor.page.path} className={className}>{children}</Link>;
  return (
    <a href={sponsorHref(sponsor.cta.href, placement)} rel={REL} target="_blank" className={className}>
      {children}
    </a>
  );
}

export function SponsorListing({ sponsor, placement }: { sponsor: Sponsor; placement: Placement }) {
  return (
    <aside aria-label={sponsor.name} className="h-full" data-testid="sponsor-listing">
      <ListingLink sponsor={sponsor} placement={placement}>
        {sponsor.logoOnLight ? (
          <span className="flex aspect-[16/9] items-center justify-center border-b border-line bg-white px-8" data-testid="sponsor-listing-logo">
            <Image src={sponsor.logoOnLight.src} alt={`${sponsor.name} logo`} width={sponsor.logoOnLight.width} height={sponsor.logoOnLight.height} unoptimized className="h-auto w-full max-w-[260px]" />
          </span>
        ) : (
          <span className="flex aspect-[16/9] items-center justify-center bg-[#0b0b0c] px-6 text-white">
            <SponsorName sponsor={sponsor} />
          </span>
        )}
        <span className="flex grow flex-col p-5">
          <span className="block font-display text-xl font-semibold tracking-tight group-hover:text-primary">{sponsor.name}</span>
          <span className="mt-1 block text-[15px] leading-snug text-muted">{sponsor.ad.body}</span>
          <span className="mt-auto pt-4 text-sm font-semibold text-primary">{sponsor.page ? "See what it does" : sponsor.cta.label} &rarr;</span>
        </span>
      </ListingLink>
    </aside>
  );
}
