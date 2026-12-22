import { COVER, patternShapes, type Shape } from "@/lib/cover";

function draw(shape: Shape, index: number, color: string) {
  if (shape.kind === "circle") {
    return shape.filled ? (
      <circle key={index} cx={shape.cx} cy={shape.cy} r={shape.r} fill={color} opacity={0.22} />
    ) : (
      <circle key={index} cx={shape.cx} cy={shape.cy} r={shape.r} fill="none" stroke={color} strokeWidth={3} opacity={0.3} />
    );
  }
  if (shape.kind === "line") {
    return <line key={index} x1={shape.x1} y1={shape.y1} x2={shape.x2} y2={shape.y2} stroke={color} strokeWidth={3} opacity={0.28} />;
  }
  return <rect key={index} x={shape.x} y={shape.y} width={shape.w} height={shape.h} rx={6} fill={color} opacity={0.2} />;
}

// A thin pattern band for cards. Decorative, so it is hidden from screen readers.
export function CoverBand({ seed, category }: { seed: string; category: string }) {
  const width = 1200;
  const height = 300;
  const color = `var(--cat-${category})`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice" className="block h-24 w-full rounded-t-card bg-paper-alt">
      <g>{patternShapes(seed, width, height, 0).map((s, i) => draw(s, i, color))}</g>
    </svg>
  );
}

// The large cover for a lead story or a story page: the story's own pattern
// in its category color. The headline and category sit beside it as real text.
export function Cover({ seed, category }: { seed: string; category: string }) {
  const width = COVER.width;
  const height = 360;
  const color = `var(--cat-${category})`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false" className="block h-auto w-full rounded-card border border-line bg-paper-alt" data-testid="cover">
      <g>{patternShapes(seed, width, height, 0).map((s, i) => draw(s, i, color))}</g>
      <rect x={0} y={0} width={14} height={height} fill={color} />
    </svg>
  );
}
