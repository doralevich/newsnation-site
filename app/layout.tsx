import type { Metadata } from "next";
import { Bricolage_Grotesque, IBM_Plex_Mono, Inter } from "next/font/google";
import { site } from "@/config/site";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"] });
const body = Inter({ variable: "--font-body", subsets: ["latin"] });
const mono = IBM_Plex_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.tagline,
};

// Colors come from config/site.ts and reach the stylesheet as CSS variables.
function themeCss(): string {
  const light = site.colors;
  const dark = site.colors.dark;
  type Palette = { primary: string; text: string; textMuted: string; background: string; backgroundAlt: string; border: string };
  const vars = (c: Palette) =>
    `--c-primary:${c.primary};--c-text:${c.text};--c-muted:${c.textMuted};--c-bg:${c.background};--c-bg-alt:${c.backgroundAlt};--c-border:${c.border};`;
  return `:root{${vars(light)}}@media (prefers-color-scheme: dark){:root{${vars(dark)}}}`;
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCss() }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
