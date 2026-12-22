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
