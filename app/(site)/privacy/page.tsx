import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, Part, TrustPage } from "@/components/trust";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What this site collects, why, and how to have it removed.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <TrustPage title="Privacy" intro="What this site collects, why, and how to have it removed." draft>
      <Part title="What we collect">
        <Bullets
          items={[
            <><strong>Your email address,</strong> if you subscribe to the daily edition. We use it to send that email and for nothing else.</>,
            <><strong>Basic visit statistics,</strong> such as which pages are read and roughly where visitors come from. These are counted in total and are not tied to your name.</>,
            <><strong>Your theme choice,</strong> light or dark, saved in your own browser.</>,
          ]}
        />
      </Part>
      <Part title="What we do not do">
        <Bullets
          items={[
            "We do not sell or rent your email address.",
            "We do not run trackers that follow you to other sites.",
            "We do not ask for an account to read stories.",
          ]}
        />
      </Part>
      <Part title="Links to our own companies">
        <p>
          Links to the publisher and its sister company carry tags that tell them a visit came from {site.name}. Once you are on one of their sites, its own privacy policy applies.
        </p>
      </Part>
      <Part title="Companies that process data for us">
        <p>We use hosting, database and email delivery providers to run the site. They handle data only on our instructions.</p>
      </Part>
      <Part title="Your choices">
        <p>
          Every email has an unsubscribe link. To see or delete what we hold about you, write to us through the <Link href="/contact">Contact</Link> page.
        </p>
      </Part>
      <Part title="Who is responsible">
        <p>
          {site.name} is published by {site.publisher.name}.
        </p>
      </Part>
    </TrustPage>
  );
}
