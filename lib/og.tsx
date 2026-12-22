import { ImageResponse } from "next/og";
import { site } from "@/config/site";
import { COVER, layoutHeadline } from "@/lib/cover";

export const OG_SIZE = { width: COVER.width, height: COVER.height };

// The social card: category, headline and the publication name.
export function socialCard({ label, labelColor, headline }: { label: string; labelColor: string; headline: string }) {
  const c = site.colors;
  const layout = layoutHeadline(headline);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: c.backgroundAlt, padding: 72, borderTop: `16px solid ${labelColor}` }}>
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 2, color: labelColor }}>{label.toUpperCase()}</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: layout.fontSize, fontWeight: 700, letterSpacing: -2, color: c.text }}>
          {layout.lines.map((line, i) => (
            <div key={i} style={{ display: "flex", height: layout.lineHeight, whiteSpace: "nowrap" }}>
              {line}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", fontSize: 32, color: c.text }}>
          <div style={{ display: "flex", background: c.primary, color: c.background, padding: "6px 14px", borderRadius: 10, marginRight: 16 }}>{site.logo.mark}</div>
          {site.name}
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
