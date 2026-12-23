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

// One labeled card. The label sits above the headline, with a border and tint.
export function SponsorCard({ sponsor, placement }: { sponsor: Sponsor; placement: Placement }) {
  return (
    <aside aria-label="Advertisement" className="rounded-card border border-primary/40 bg-primary/5 p-6 sm:p-8" data-testid="sponsor-card">
      <p className="label mb-3 font-medium uppercase text-muted">Advertisement</p>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xl">
          <p className="font-display text-2xl font-bold leading-tight tracking-tight">{sponsor.ad.headline}</p>
          <p className="mt-2 text-base text-muted">{sponsor.ad.body}</p>
        </div>
        <a
          href={sponsorHref(sponsor.cta.href, placement)}
          rel={REL}
          target="_blank"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-card bg-primary px-5 font-semibold text-paper hover:opacity-90"
        >
          {sponsor.cta.label}
        </a>
      </div>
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
        <span className="relative text-xs font-semibold uppercase tracking-widest">{sponsor.name}</span>
        <span className="relative mt-1 font-display text-2xl font-bold leading-tight">{sponsor.ad.headline}</span>
        <span className="relative mt-2 text-sm leading-snug">{sponsor.ad.body}</span>
        <span className="relative mt-4 inline-flex min-h-11 items-center self-start bg-[#c7350b] px-4 text-sm font-semibold">{sponsor.cta.label}</span>
      </a>
    </aside>
  );
}
