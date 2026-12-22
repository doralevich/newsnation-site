// Story covers are drawn in code: a pattern picked from the story's slug and
// the headline set in lines that are measured to fit.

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

export type Shape =
  | { kind: "circle"; cx: number; cy: number; r: number; filled: boolean }
  | { kind: "line"; x1: number; y1: number; x2: number; y2: number }
  | { kind: "rect"; x: number; y: number; w: number; h: number };

export const PATTERNS = ["dots", "rings", "lines", "bars"] as const;
export type PatternName = (typeof PATTERNS)[number];

export function patternFor(seed: string): PatternName {
  return PATTERNS[hash(seed) % PATTERNS.length] ?? "dots";
}

// Shapes fill the right-hand side of a box so text on the left stays clear.
export function patternShapes(seed: string, width: number, height: number, leftShare = 0.45): Shape[] {
  const h = hash(seed);
  const name = patternFor(seed);
  const shapes: Shape[] = [];
  const left = width * leftShare;
  if (name === "dots") {
    const step = height / 7;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col * step < width - left + step; col++) {
        const on = ((h >> ((row * 3 + col) % 24)) & 1) === 1;
        shapes.push({ kind: "circle", cx: left + col * step, cy: row * step, r: step * (on ? 0.3 : 0.1), filled: on });
      }
    }
  } else if (name === "rings") {
    const cx = width * (0.72 + ((h % 16) / 16) * 0.2);
    const cy = height * (0.3 + (((h >> 4) % 16) / 16) * 0.4);
    for (let i = 1; i <= 9; i++) shapes.push({ kind: "circle", cx, cy, r: i * height * 0.11, filled: false });
  } else if (name === "lines") {
    const gap = height / 6;
    const lean = height * (0.5 + ((h % 8) / 8) * 0.5);
    for (let x = left - lean; x < width + gap; x += gap) {
      shapes.push({ kind: "line", x1: x, y1: height, x2: x + lean, y2: 0 });
    }
  } else {
    const count = 9;
    const w = (width - left) / count;
    for (let i = 0; i < count; i++) {
      const level = 0.2 + (((h >> (i * 3)) & 7) / 7) * 0.7;
      const barHeight = height * level;
      shapes.push({ kind: "rect", x: left + i * w + w * 0.15, y: height - barHeight, w: w * 0.7, h: barHeight });
    }
  }
  return shapes;
}
