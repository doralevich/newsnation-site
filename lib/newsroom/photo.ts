import { hash } from "@/lib/cover";
import type { StoryImage } from "@/lib/content/types";

// A photograph for a story. With a photo library key, it searches the library
// for the words the writer suggested. Without one, it picks from our own
// licensed set, so a story never goes without a picture.

export const STOCK: StoryImage[] = [
  { src: "/photos/s01.jpg", alt: "A hand writes in a notebook beside printed charts and a laptop", credit: "Pexels" },
  { src: "/photos/s02.jpg", alt: "A person works on a laptop at a white desk, seen from above", credit: "Pexels" },
  { src: "/photos/s03.jpg", alt: "A person at a round table uses a phone and a laptop", credit: "Pexels" },
  { src: "/photos/s04.jpg", alt: "Colleagues shake hands across a meeting table", credit: "Pexels" },
  { src: "/photos/s05.jpg", alt: "Hands type on a laptop in front of two monitors", credit: "Pexels" },
  { src: "/photos/s06.jpg", alt: "A team works on laptops and tablets around a wooden table, seen from above", credit: "Pexels" },
  { src: "/photos/s08.jpg", alt: "A person checks a phone next to a laptop and printed charts", credit: "Pexels" },
  { src: "/photos/s10.jpg", alt: "Lines of code projected across a woman's face", credit: "Pexels" },
];

type LibraryPhoto = { alt?: string; photographer?: string; src?: { large?: string } };

export type PhotoFetch = (url: string, init: { headers: Record<string, string>; signal: AbortSignal }) => Promise<Response>;

export async function pickPhoto(search: string, seed: string, key: string | null, doFetch: PhotoFetch = fetch): Promise<StoryImage> {
  const fallback = STOCK[hash(seed) % STOCK.length] as StoryImage;
  const query = search.replace(/[^a-zA-Z0-9 ]+/g, " ").trim().slice(0, 60);
  if (!key || !query) return fallback;
  try {
    const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=8&orientation=landscape`;
    const response = await doFetch(url, { headers: { authorization: key }, signal: AbortSignal.timeout(8000) });
    if (!response.ok) return fallback;
    const photos = ((await response.json()) as { photos?: LibraryPhoto[] }).photos ?? [];
    const usable = photos.filter((p) => p.src?.large?.startsWith("https://images.pexels.com/") && p.alt && p.alt.trim().length > 5);
    const photo = usable[hash(seed) % Math.max(usable.length, 1)];
    if (!photo?.src?.large || !photo.alt) return fallback;
    return { src: photo.src.large, alt: photo.alt.trim(), credit: photo.photographer ? `${photo.photographer} / Pexels` : "Pexels" };
  } catch {
    return fallback;
  }
}
