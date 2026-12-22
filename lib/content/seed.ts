import type { SupabaseClient } from "@supabase/supabase-js";
import { glossary } from "./glossary";
import { sampleEditions, samplePrices, sampleStories, sampleTools, sampleTopics } from "./samples";

function must(label: string, error: { message: string } | null): void {
  if (error) throw new Error(`${label}: ${error.message}`);
}

// Loads the starter glossary and the sample set. Safe to run twice: every
// write is keyed on a slug or date, so a second run changes nothing.
export async function loadSamples(db: SupabaseClient): Promise<{ stories: number }> {
  must(
    "glossary",
    (await db.from("glossary").upsert(glossary.map((t) => ({ ...t, published: true })), { onConflict: "slug" })).error,
  );
  must(
    "topics",
    (
      await db.from("topics").upsert(
        sampleTopics.map((t) => ({ slug: t.slug, name: t.name, summary: t.summary, noindex: true, published: true, is_sample: true })),
        { onConflict: "slug" },
      )
    ).error,
  );
  must(
    "stories",
    (
      await db.from("stories").upsert(
        sampleStories.map((s) => ({
          slug: s.slug,
          category: s.category,
          headline: s.headline,
          short_version: s.shortVersion,
          what_changed: s.whatChanged,
          does_it_matter: s.doesItMatter,
          what_to_do: s.whatToDo,
          sources: s.sources,
          image_url: s.image?.src ?? null,
          image_alt: s.image?.alt ?? null,
          image_credit: s.image?.credit ?? null,
          status: "published",
          is_sample: true,
          noindex: true,
          published_at: s.publishedAt,
          updated_at: s.updatedAt,
        })),
        { onConflict: "slug" },
      )
    ).error,
  );

  const stories = await db.from("stories").select("id, slug").eq("is_sample", true);
  must("story ids", stories.error);
  const topics = await db.from("topics").select("id, slug").eq("is_sample", true);
  must("topic ids", topics.error);
  const storyId = new Map((stories.data ?? []).map((r) => [r.slug as string, r.id as string]));
  const topicId = new Map((topics.data ?? []).map((r) => [r.slug as string, r.id as string]));

  const links = sampleStories.flatMap((s) =>
    s.topics.flatMap((t) => {
      const story_id = storyId.get(s.slug);
      const topic_id = topicId.get(t);
      return story_id && topic_id ? [{ story_id, topic_id }] : [];
    }),
  );
  must("story topics", (await db.from("story_topics").upsert(links, { onConflict: "story_id,topic_id" })).error);

  // Corrections have no natural key, so the sample ones are replaced.
  const sampleIds = [...storyId.values()];
  must("old corrections", (await db.from("corrections").delete().in("story_id", sampleIds)).error);
  const corrections = sampleStories.flatMap((s) =>
    s.corrections.flatMap((c) => {
      const story_id = storyId.get(s.slug);
      return story_id ? [{ story_id, note: c.note, reason: c.reason, corrected_at: c.correctedAt }] : [];
    }),
  );
  if (corrections.length > 0) must("corrections", (await db.from("corrections").insert(corrections)).error);

  must(
    "editions",
    (
      await db.from("editions").upsert(
        sampleEditions.map((e) => ({
          edition_date: e.date,
          title: e.title,
          intro: e.intro,
          story_ids: e.storySlugs.flatMap((slug) => storyId.get(slug) ?? []),
          status: "published",
          send_status: "skipped",
          published_at: `${e.date}T11:30:00Z`,
          is_sample: true,
        })),
        { onConflict: "edition_date" },
      )
    ).error,
  );
  must(
    "tools",
    (
      await db.from("tools").upsert(
        sampleTools.map((t) => ({
          slug: t.slug, name: t.name, what_it_does: t.whatItDoes, who_it_suits: t.whoItSuits, price_note: t.priceNote,
          url: t.url, last_checked_at: t.lastCheckedAt, published: true, is_sample: true,
        })),
        { onConflict: "slug" },
      )
    ).error,
  );
  must(
    "prices",
    (
      await db.from("prices").upsert(
        samplePrices.map((p) => ({
          vendor: p.vendor, plan: p.plan, unit: p.unit, amount_usd: p.amountUsd, source_url: p.sourceUrl,
          effective_from: p.effectiveFrom, effective_to: p.effectiveTo, last_checked_at: p.lastCheckedAt, published: true, is_sample: true,
        })),
        { onConflict: "vendor,plan,effective_from" },
      )
    ).error,
  );
  return { stories: sampleStories.length };
}

// Removes sample rows only. Real stories and the glossary are left alone.
export async function removeSamples(db: SupabaseClient): Promise<void> {
  for (const table of ["editions", "prices", "tools", "stories", "topics"]) {
    must(`remove sample ${table}`, (await db.from(table).delete().eq("is_sample", true)).error);
  }
}
