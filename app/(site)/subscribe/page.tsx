import type { Metadata } from "next";
import { NewsletterBlock } from "@/components/newsletter-block";
import { Container, PageHeader } from "@/components/ui";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Subscribe",
  description: site.newsletter.pitch,
  alternates: { canonical: "/subscribe" },
};

export default function SubscribePage() {
  return (
    <>
      <PageHeader title="Subscribe" intro="The daily edition by email. Free, and you can leave at any time." />
      <Container className="max-w-3xl py-10">
        <NewsletterBlock source="subscribe" />
      </Container>
    </>
  );
}
