import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, Part, TrustPage } from "@/components/trust";

export const metadata: Metadata = {
  title: "Sources",
  description: "Where our stories come from and the rules we follow when using other people's reporting.",
  alternates: { canonical: "/sources" },
};

export default function SourcesPage() {
  return (
    <TrustPage title="Sources" intro="Where our stories come from, and the rules we follow when we use other people's reporting.">
      <Part title="Three kinds of source">
        <Bullets
          items={[
            <><strong>Official.</strong> Company announcements, product documentation, regulators and government notices. These rank highest.</>,
            <><strong>Press.</strong> Established technology and news outlets with named reporters and a corrections policy.</>,
            <><strong>Commentary and research.</strong> Useful for context. Never enough on their own to publish a story.</>,
          ]}
        />
        <p>Forums and social posts can alert us to a story. They never count as proof of one.</p>
      </Part>
      <Part title="Our rules for other people's reporting">
        <Bullets
          items={[
            "We read public feeds and public pages only. We respect robots.txt, paywalls and rate limits.",
            "From press outlets we keep the headline, link, date and feed summary. We do not store or republish full articles.",
            "Every story is written from the facts, in our own words and our own structure. At most one short quote per source, with credit.",
            "Every story links to the original and names the outlet that broke the news.",
            "We do not copy press photos. Story covers are generated in code.",
          ]}
        />
      </Part>
      <Part title="For publishers">
        <p>
          If you publish one of our sources and want to be removed, tell us through the <Link href="/contact">Contact</Link> page. We act on removal requests within one business day.
        </p>
      </Part>
    </TrustPage>
  );
}
