import type { Metadata } from "next";
import Link from "next/link";
import { Part, TrustPage } from "@/components/trust";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms",
  description: "The terms for using this site.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <TrustPage title="Terms" intro="The terms for using this site, in plain language." draft>
      <Part title="Information, not advice">
        <p>
          {site.name} publishes news and general information. It is not legal, financial, medical or professional advice. Check anything important with the original source, which every story links to, or with a qualified adviser.
        </p>
      </Part>
      <Part title="How stories are made">
        <p>
          Stories are written with AI and checked before they are published. Mistakes can still happen. When we find one, we correct it in the open. See <Link href="/how-we-use-ai">How We Use AI</Link> and{" "}
          <Link href="/corrections">Corrections</Link>.
        </p>
      </Part>
      <Part title="Using our work">
        <p>
          You may link to any page and quote short passages with credit and a link. Please do not republish whole stories or copy the site in bulk without written permission.
        </p>
      </Part>
      <Part title="Links to other sites">
        <p>We link to sources, tools and our own companies. We are not responsible for what is on those sites.</p>
      </Part>
      <Part title="Names and trademarks">
        <p>{site.statements.independence}</p>
        <p>Product and company names in stories belong to their owners. Naming them is not an endorsement by them or of them.</p>
      </Part>
      <Part title="Publisher">
        <p>
          {site.name} is published by {site.publisher.name}. Questions about these terms go through the <Link href="/contact">Contact</Link> page.
        </p>
      </Part>
    </TrustPage>
  );
}
