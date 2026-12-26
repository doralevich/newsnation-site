import type { MetadataRoute } from "next";
import { absolute } from "@/lib/seo";

// Open to search engines (David, 2026-12-26). Admin and job routes stay out.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: absolute("/sitemap.xml"),
  };
}
