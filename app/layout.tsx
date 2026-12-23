import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Jost, Open_Sans } from "next/font/google";
import { site } from "@/config/site";
import "./globals.css";

// Headlines are set in a bold geometric sans, body text in a plain one.
const display = Jost({ variable: "--font-display", subsets: ["latin"], display: "swap" });
const body = Open_Sans({ variable: "--font-body", subsets: ["latin"], display: "swap" });
const mono = IBM_Plex_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.tagline,
  openGraph: { siteName: site.name, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  alternates: { types: { "application/rss+xml": [{ url: "/feed.xml", title: site.name }] } },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: site.colors.background },
    { media: "(prefers-color-scheme: dark)", color: site.colors.dark.background },
  ],
};

type Palette = { primary: string; text: string; textMuted: string; background: string; backgroundAlt: string; border: string };

// Colors come from config/site.ts and reach the stylesheet as CSS variables.
function themeCss(): string {
  const vars = (c: Palette, mode: "light" | "dark") =>
    `color-scheme:${mode};--c-primary:${c.primary};--c-text:${c.text};--c-muted:${c.textMuted};--c-bg:${c.background};--c-bg-alt:${c.backgroundAlt};--c-border:${c.border};` +
    site.categories.map((cat) => `--cat-${cat.slug}:${mode === "light" ? cat.color : cat.colorDark};`).join("");
  // Cover art keeps the same saturated color in both themes.
  const art = site.categories.map((cat) => `--art-${cat.slug}:${cat.color};`).join("");
  const light = vars(site.colors, "light") + art;
  const dark = vars(site.colors.dark, "dark");
  return `:root{${light}}@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){${dark}}}:root[data-theme="dark"]{${dark}}`;
}

// Applies a saved theme choice before the first paint.
const themeScript = `try{var d=document.documentElement;d.classList.remove("no-js");var t=localStorage.getItem("theme");if(t==="light"||t==="dark")d.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`no-js ${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCss() }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
