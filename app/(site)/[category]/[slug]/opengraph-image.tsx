import { categoryBySlug, site } from "@/config/site";
import { getStory } from "@/lib/content";
import { OG_SIZE, socialCard } from "@/lib/og";

export const alt = "Story cover";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params;
  const story = await getStory(slug);
  const cat = categoryBySlug(story?.category ?? category);
  return socialCard({
    label: cat?.name ?? site.name,
    labelColor: cat?.color ?? site.colors.primary,
    headline: story?.headline ?? site.name,
  });
}
