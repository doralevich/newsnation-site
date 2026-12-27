import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The ownership page used to live at another address.
  redirects: async () => [{ source: "/sponsors", destination: "/ownership", permanent: true }, { source: "/trending/vps", destination: "/trending", permanent: true }, { source: "/trending/whats-new", destination: "/trending", permanent: true }, { source: "/trending/whats-hot", destination: "/trending", permanent: true }],
  partialPrefetching: true,
  images: {
    // Story photographs come from our own files or from the photo library.
    remotePatterns: [{ protocol: "https", hostname: "images.pexels.com" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
