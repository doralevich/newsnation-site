import { site } from "@/config/site";
import { OG_SIZE, socialCard } from "@/lib/og";

export const alt = site.name;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return socialCard({ label: "AI and technology news", labelColor: site.colors.primary, headline: site.tagline });
}
