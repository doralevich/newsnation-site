import type { Metadata } from "next";
import { Bullets, Part, TrustPage } from "@/components/trust";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to report an error, ask for removal or reach us.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <TrustPage title="Contact" intro="How to report an error, ask for removal or reach us.">
      <Part title="Reach us">
        <p>
          Write to us at{" "}
          <a href={`mailto:${site.contactEmail}`} data-testid="contact-email">
            {site.contactEmail}
          </a>
          .
        </p>
      </Part>
      <Part title="Who to write to">
        <Bullets
          items={site.contactTopics.map((topic) => (
            <>
              <a href={`mailto:${site.contactEmail}?subject=${encodeURIComponent(topic.name)}`} data-testid="contact-topic">
                <strong>{topic.name}.</strong>
              </a>{" "}
              {topic.text}
            </>
          ))}
        />
      </Part>
    </TrustPage>
  );
}
