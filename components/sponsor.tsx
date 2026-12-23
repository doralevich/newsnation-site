import Image from "next/image";
import { site, sponsorHref, type Placement, type Sponsor } from "@/config/site";
import { hash } from "@/lib/cover";

const REL = "sponsored noopener";

export function pickSponsor(seed: string): Sponsor {
  const list: readonly Sponsor[] = site.sponsors;
  const sponsor = list[hash(seed) % list.length];
  if (!sponsor) throw new Error("No sponsors are configured.");
  return sponsor;
}

// The sponsor line in the footer, on every page.
export function SponsorStrip() {
  return (
    <p data-testid="sponsor-strip">
      Sponsored by{" "}
      {site.sponsors.map((sponsor, index) => (
        <span key={sponsor.id}>
          {index > 0 ? " and " : null}
          <a href={sponsorHref(sponsor.url, "footer")} rel={REL} target="_blank" className="font-medium text-ink underline underline-offset-2 hover:text-primary">
            {sponsor.name}
          </a>
        </span>
      ))}
      . Sponsors never get favorable coverage.
    </p>
  );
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
    <aside aria-label="Advertisement" data-testid="sponsor-card">
      <a href={sponsorHref(sponsor.cta.href, placement)} rel={REL} target="_blank" className="group relative flex min-h-56 flex-col justify-end overflow-hidden bg-[#0b0b0c] p-6 pt-12 text-white sm:p-8 sm:pt-12">
        <Image src={sponsor.photo.src} alt={sponsor.photo.alt} fill sizes="(min-width: 1024px) 1100px, 100vw" className="object-cover opacity-45 transition-opacity group-hover:opacity-35" />
        <span className="absolute left-0 top-0 bg-[#0b0b0c] px-3 py-1 text-[11px] font-semibold uppercase tracking-widest">Advertisement</span>
        <span className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <span className="max-w-xl">
            <SponsorName sponsor={sponsor} />
            <span className="mt-3 block font-display text-3xl font-bold leading-tight">{sponsor.ad.headline}</span>
            <span className="mt-2 block text-base leading-snug">{sponsor.ad.body}</span>
          </span>
          <span className="inline-flex min-h-11 shrink-0 items-center self-start bg-[#c7350b] px-5 text-sm font-semibold sm:self-auto">{sponsor.cta.label}</span>
        </span>
      </a>
    </aside>
  );
}

// A photo advertisement for a side column. The whole tile is one link.
export function SponsorTile({ sponsor, placement }: { sponsor: Sponsor; placement: Placement }) {
  return (
    <aside aria-label="Advertisement" data-testid="sponsor-tile">
      <a href={sponsorHref(sponsor.cta.href, placement)} rel={REL} target="_blank" className="group relative flex min-h-80 flex-col justify-end overflow-hidden bg-[#0b0b0c] p-5 text-white">
        <Image src={sponsor.photo.src} alt={sponsor.photo.alt} fill sizes="(min-width: 1024px) 320px, 100vw" className="object-cover opacity-55 transition-opacity group-hover:opacity-45" />
        <span className="absolute left-0 top-0 bg-[#0b0b0c] px-3 py-1 text-[11px] font-semibold uppercase tracking-widest">Advertisement</span>
        <SponsorName sponsor={sponsor} className="relative" />
        <span className="relative mt-3 font-display text-2xl font-bold leading-tight">{sponsor.ad.headline}</span>
        <span className="relative mt-2 text-sm leading-snug">{sponsor.ad.body}</span>
        <span className="relative mt-4 inline-flex min-h-11 items-center self-start bg-[#c7350b] px-4 text-sm font-semibold">{sponsor.cta.label}</span>
      </a>
    </aside>
  );
}
