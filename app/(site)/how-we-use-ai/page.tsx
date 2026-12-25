import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, Part, TrustPage } from "@/components/trust";
import { allHeldEntities, site } from "@/config/site";

export const metadata: Metadata = {
  title: "How We Use AI",
  description: "Which parts of this site are written by AI, how stories are checked, and where a person steps in.",
  alternates: { canonical: "/how-we-use-ai" },
};

export default function HowWeUseAiPage() {
  return (
    <TrustPage title="How We Use AI" intro="This site is written with AI. Here is exactly how, and where a person steps in.">
      <Part title="The short version">
        <p>
          Software collects announcements and news reports. An AI model lists the facts and drafts a story. A second, separate AI model checks every claim against the sources. A story that passes is published. A story that fails, or that covers a sensitive subject, waits for a person.
        </p>
        <p>Every story carries this line: &ldquo;{site.statements.aiDisclosure}&rdquo; Stories that a person checked also say who reviewed them, by real name.</p>
      </Part>
      <Part title="Step by step">
        <Bullets
          items={[
            <><strong>Collect.</strong> We read public feeds and news pages from official sources and established outlets.</>,
            <><strong>Group and score.</strong> Reports about the same event are merged, then scored on how much they affect readers, how good the sources are, how new the news is, and how useful it is this week.</>,
            <><strong>Write.</strong> For the stories that score highest, a model first lists the facts with a source for each one, then writes the story from that list in our own words.</>,
            <><strong>Check.</strong> A different model tests each sentence against the saved facts, and each name, number, date and price against the source text.</>,
            <><strong>Publish or hold.</strong> Stories that pass go out. The rest go to a person.</>,
            <><strong>Watch.</strong> New stories are revisited as facts change, and updates are marked with the time.</>,
          ]}
        />
      </Part>
      <Part title="What must be true before a story is published without a person">
        <Bullets
          items={[
            "It has one official source, or two independent press sources, or one press source that the story names and links in its first paragraph.",
            "Every factual sentence maps to a saved fact, and every fact to a source link.",
            "Names, numbers, dates and prices match the source exactly.",
            "The wording is our own and not close to any source.",
            `It does not repeat a story from the last ${site.limits.duplicateWindowDays} days.`,
          ]}
        />
      </Part>
      <Part title="What always waits for a person">
        <p>
          Lawsuits, crimes, deaths, layoffs, accusations about a named person, elections, medical or investment claims, and unconfirmed leaks. So does any story about {allHeldEntities().join(" or ")}, their clients or their competitors.
        </p>
      </Part>
      <Part title="What we never do">
        <Bullets
          items={[
            "Invent authors, staff photos or quotes. The byline is the publication.",
            "Claim reporting or product testing that did not happen.",
            "Republish other outlets' articles or photos.",
            "Remove a mistake quietly. Corrections stay on the story with a date.",
          ]}
        />
      </Part>
      <Part title="The models we use, and our interest in them">
        <p>
          Stories are sorted with <span className="label">{site.models.filter}</span>, written with <span className="label">{site.models.write}</span> and checked with{" "}
          <span className="label">{site.models.check}</span>. These are Claude models made by Anthropic.
        </p>
        <p>
          We cover Anthropic and its competitors. You should know two things when you read that coverage. The site is written by one of those companies&apos; products. And the publisher and a sponsor sell consulting on AI tools from several of them. Neither fact changes our rules, and stories about the sponsors or their competitors always wait for a person.
        </p>
      </Part>
      <Part title="When we get it wrong">
        <p>
          Tell us and we will fix it. See <Link href="/corrections">Corrections</Link> and <Link href="/contact">Contact</Link>.
        </p>
      </Part>
    </TrustPage>
  );
}
