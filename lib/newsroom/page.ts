// Turns a web page into plain text for the fact step. The text is read once
// and thrown away. It is never saved or republished.

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", mdash: "\u2014", ndash: "\u2013", rsquo: "\u2019", lsquo: "\u2018", rdquo: "\u201d", ldquo: "\u201c", hellip: "..." };

function decode(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code.startsWith("#x") || code.startsWith("#X")) return String.fromCodePoint(parseInt(code.slice(2), 16) || 32);
    if (code.startsWith("#")) return String.fromCodePoint(parseInt(code.slice(1), 10) || 32);
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
}

function strip(html: string): string {
  return decode(
    html
      .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr|\/blockquote)\b[^>]*>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t\r\f\v]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

export function htmlToText(html: string, maxChars: number): string {
  const cleaned = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|nav|header|footer|aside|form|iframe|template|button|figure)\b[\s\S]*?<\/\1>/gi, " ");
  // Prefer the article body when the page marks one.
  const article = /<article\b[^>]*>([\s\S]*?)<\/article>/i.exec(cleaned)?.[1] ?? /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(cleaned)?.[1];
  const body = article && strip(article).length > 400 ? article : cleaned;
  return strip(body).slice(0, maxChars);
}

// The web addresses a page links to, in page order, without repeats.
export function linksFrom(html: string, pageUrl: string): string[] {
  const found = new Set<string>();
  for (const match of html.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"'#]+)["']/gi)) {
    try {
      const url = new URL(decode(match[1] ?? ""), pageUrl);
      if (url.protocol === "https:") found.add(url.href);
    } catch {
      // Not a web address.
    }
  }
  return [...found];
}
