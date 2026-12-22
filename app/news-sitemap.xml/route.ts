import { getSnapshot } from "@/lib/content";
import { newsSitemap } from "@/lib/seo";

export async function GET() {
  const snapshot = await getSnapshot();
  return new Response(newsSitemap(snapshot.stories, new Date()), {
    headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=300" },
  });
}
