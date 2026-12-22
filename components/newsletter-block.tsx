import { site } from "@/config/site";
import { NewsletterForm } from "./newsletter";

export function NewsletterBlock({ source, id }: { source: string; id?: string }) {
  return (
    <section id={id} aria-labelledby={`${source}-newsletter`} className="rounded-card border border-line bg-paper-alt p-6 sm:p-10">
      <h2 id={`${source}-newsletter`} className="max-w-xl font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
        {site.newsletter.heading}
      </h2>
      <p className="mb-6 mt-3 max-w-xl text-muted">{site.newsletter.pitch}</p>
      <NewsletterForm source={source} />
    </section>
  );
}
