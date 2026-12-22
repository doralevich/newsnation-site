import type { Metadata } from "next";
import { SponsorCard } from "@/components/sponsor";
import { Bullets, Part, TrustPage } from "@/components/trust";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Sponsors",
  description: "Who pays for this site, how they are connected to the publisher, and what sponsors do not get.",
  alternates: { canonical: "/sponsors" },
};

export default function SponsorsPage() {
  const names = site.sponsors.map((s) => s.name).join(" and ");
  return (
    <TrustPage title="Sponsors" intro="Who pays for this site, how they are connected to the publisher, and what they do not get.">
      <Part title="Who sponsors the site">
        <p>
          {site.name} is sponsored by {names}.
        </p>
        <p>
          <strong>{site.statements.ownership}</strong> That means the publisher and the sponsors are not independent of each other, and you should know it.
        </p>
      </Part>
      <Part title="How ads are marked">
        <Bullets
          items={[
            "A sponsor line sits in the footer of every page.",
            "Sponsor cards are labeled Advertisement, above the headline, and have a border and a tint so they do not look like stories.",
            "The daily email has one sponsor block, labeled the same way.",
            "Sponsor links are marked as sponsored for search engines and carry tracking tags so the sponsor can count visits.",
          ]}
        />
      </Part>
      <Part title="What sponsors do not get">
        <Bullets
          items={[
            "Favorable coverage. Sponsors do not choose, see or approve stories.",
            "Stories written to look like news. We do not publish sponsored articles.",
            "A quiet mention. Any story that names a sponsor says who owns it, in the text, and waits for a person before it is published.",
          ]}
        />
      </Part>
      <div className="space-y-6">
        {site.sponsors.map((sponsor) => (
          <SponsorCard key={sponsor.id} sponsor={sponsor} placement="sponsors-page" />
        ))}
      </div>
    </TrustPage>
  );
}
