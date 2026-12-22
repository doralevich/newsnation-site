// Social cards set the headline in lines that are measured to fit.

export const COVER = { width: 1200, height: 630, padding: 72 };

// Average glyph width of the display face at bold weight, as a share of the
// font size. Set on the wide side so real text always fits.
const GLYPH = 0.6;

export type HeadlineLayout = { lines: string[]; fontSize: number; lineHeight: number };

function wrap(words: string[], maxChars: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length <= maxChars || !line) line = next;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function estimateWidth(text: string, fontSize: number): number {
  return text.length * fontSize * GLYPH;
}

// Picks the largest size at which the headline fits the box in four lines or fewer.
export function layoutHeadline(headline: string, boxWidth = COVER.width - COVER.padding * 2, maxLines = 4): HeadlineLayout {
  const words = headline.trim().split(/\s+/);
  for (const fontSize of [88, 80, 72, 64, 56, 48, 42, 36, 30, 24]) {
    const maxChars = Math.floor(boxWidth / (fontSize * GLYPH));
    const lines = wrap(words, maxChars);
    const fits = lines.length <= maxLines && lines.every((l) => l.length <= maxChars);
    if (fits) return { lines, fontSize, lineHeight: Math.round(fontSize * 1.08) };
  }
  const fontSize = 24;
  const maxChars = Math.floor(boxWidth / (fontSize * GLYPH));
  const lines = wrap(words, maxChars).map((l) => (l.length > maxChars ? `${l.slice(0, maxChars - 1)}…` : l));
  return { lines: lines.slice(0, maxLines), fontSize, lineHeight: 26 };
}

export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
