import type { Metadata } from "next";
import { SponsorCard } from "@/components/sponsor";
import { Bullets, Part, TrustPage } from "@/components/trust";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Ownership",
  description: "Who owns and pays for this site, which companies it promotes, and what they do not get.",
  alternates: { canonical: "/ownership" },
};

export default function OwnershipPage() {
  const names = site.sponsors.map((s) => s.name).join(" and ");
  return (
    <TrustPage title="Ownership" intro="Who owns and pays for this site, which companies it promotes, and what they do not get.">
      <Part title="Who is behind the site">
        <p>
          {site.name} is paid for by {names}.
        </p>
        <p>
          <strong>{site.statements.ownership}</strong> That means the site and the companies it promotes are not independent of each other, and you should know it.
        </p>
      </Part>
      <Part title="How to tell a promotion from a story">
        <Bullets
          items={[
            "Promotions for our own companies carry the company's logo and a button, and sit on a dark background so they do not look like stories.",
            "Their links are marked for search engines and carry tracking tags so the company can count visits.",
            "The ownership line sits in the footer of every page.",
          ]}
        />
      </Part>
      <Part title="What our companies do not get">
        <Bullets
          items={[
            "Favorable coverage. They do not choose, see or approve stories.",
            "Stories written to look like news. We do not publish paid articles.",
            "A quiet mention. Any story that names one of them says who owns it, in the text.",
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
