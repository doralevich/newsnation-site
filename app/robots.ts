import type { MetadataRoute } from "next";

// Nothing is indexed until launch. Phase 6 replaces this with the real rules.
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", disallow: "/" }] };
}
