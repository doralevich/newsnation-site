import type { Metadata } from "next";
import { Bullets, Part, TrustPage } from "@/components/trust";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to report an error, ask for removal or reach the publisher.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <TrustPage title="Contact" intro="How to report an error, ask for removal or reach the publisher.">
      <Part title="Reach us">
        <p>
          {site.name} is published by {site.publisher.name}. Write to us through the publisher&apos;s website:{" "}
          <a href={site.publisher.url} rel="noopener">
            {new URL(site.publisher.url).hostname}
          </a>
          .
        </p>
      </Part>
      <Part title="What helps us act quickly">
        <Bullets
          items={[
            <><strong>Corrections.</strong> Send the story link, what is wrong, and a source that shows the right fact.</>,
            <><strong>Publisher removal.</strong> Tell us which outlet you represent. We act within one business day.</>,
            <><strong>Privacy requests.</strong> Tell us the email address you subscribed with.</>,
          ]}
        />
      </Part>
    </TrustPage>
  );
}
