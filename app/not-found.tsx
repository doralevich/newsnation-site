import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Container } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main">
        <Container className="max-w-3xl space-y-4 py-20">
          <p className="label uppercase text-muted">Error 404</p>
          <h1 className="font-display text-4xl font-bold tracking-tight" data-testid="not-found">
            That page is not here
          </h1>
          <p className="text-muted">The address may be wrong, or the story may have moved.</p>
          <p className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/" className="text-link">
              Go to the front page
            </Link>
            <Link href="/search" className="text-link">
              Search the site
            </Link>
          </p>
        </Container>
      </main>
      <Footer />
    </>
  );
}
