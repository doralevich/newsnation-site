import { getSnapshot } from "@/lib/content";
import { rssFeed } from "@/lib/seo";

export async function GET() {
  const snapshot = await getSnapshot();
  return new Response(rssFeed(snapshot.stories), {
    headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=300" },
  });
}
