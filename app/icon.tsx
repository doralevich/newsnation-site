import { ImageResponse } from "next/og";
import { site } from "@/config/site";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

// The browser tab icon, drawn from the logo mark until logo files arrive.
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: site.colors.primary, color: site.colors.background, fontSize: 30, fontWeight: 700, borderRadius: 14 }}>
        {site.logo.mark}
      </div>
    ),
    size,
  );
}
