import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, Part, TrustPage } from "@/components/trust";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "About", description: site.tagline, alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <TrustPage title={`About ${site.name}`} intro={site.tagline}>
      <Part title="Who this is for">
        <p>
          {site.name} is for people who use technology at work but do not follow it all day. Business owners, managers and professionals who need to know what changed and what to do about it, without reading ten articles to find out.
        </p>
      </Part>
      <Part title="What every story answers">
        <Bullets
          items={[
            <><strong>What changed.</strong> The facts, with dates and numbers.</>,
            <><strong>Does it matter to you.</strong> Who is affected, and who can skip it.</>,
            <><strong>What to do this week.</strong> One action. Sometimes the honest answer is nothing yet.</>,
          ]}
        />
        <p>Every story lists the sources it was written from. We publish fewer stories so that each one is worth your time.</p>
      </Part>
      <Part title="How it is made">
        <p>
          Stories are written with AI from published sources and checked by a second AI model before they go out. They publish automatically, without a person reading them first. We explain the whole process on{" "}
          <Link href="/how-we-use-ai">How We Use AI</Link>.
        </p>
      </Part>
      <Part title="Who is behind it">
        <p>{site.statements.ownership}</p>
        <p>
          The publisher and its sister company pay for the site. They do not choose or review stories. More on <Link href="/ownership">Ownership</Link>.
        </p>
        <p>{site.statements.independence}</p>
      </Part>
    </TrustPage>
  );
}
