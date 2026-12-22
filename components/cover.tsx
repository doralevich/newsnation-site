import { hash } from "@/lib/cover";

// Story art is drawn in code: a saturated field in the category color, large
// layered shapes placed from the story's slug, and one bold pictogram per
// category. Decorative, so it is hidden from screen readers.

const W = 1200;
const H = 675;

const stroke = { fill: "none", stroke: "#fff", strokeWidth: 7, strokeLinecap: "round", strokeLinejoin: "round" } as const;

// Pictograms sit in a 100 by 100 box.
const MOTIFS: Record<string, React.ReactNode> = {
  "models-tools": (
    <>
      <rect x="26" y="26" width="48" height="48" rx="8" {...stroke} />
      <rect x="40" y="40" width="20" height="20" rx="3" fill="#fff" />
      {[36, 50, 64].map((p) => (
        <g key={p} {...stroke}>
          <line x1={p} y1="12" x2={p} y2="26" />
          <line x1={p} y1="74" x2={p} y2="88" />
          <line x1="12" y1={p} x2="26" y2={p} />
          <line x1="74" y1={p} x2="88" y2={p} />
        </g>
      ))}
    </>
  ),
  agents: (
    <>
      <g {...stroke}>
        <line x1="50" y1="50" x2="22" y2="24" />
        <line x1="50" y1="50" x2="80" y2="28" />
        <line x1="50" y1="50" x2="28" y2="80" />
        <line x1="50" y1="50" x2="78" y2="76" />
      </g>
      <circle cx="50" cy="50" r="14" fill="#fff" />
      {[[22, 24], [80, 28], [28, 80], [78, 76]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="9" {...stroke} fill="currentColor" />
      ))}
    </>
  ),
  costs: (
    <>
      <circle cx="50" cy="50" r="36" {...stroke} />
      <path d="M61 38 C61 28 39 28 39 40 C39 52 61 48 61 60 C61 72 39 72 39 62" {...stroke} />
      <line x1="50" y1="22" x2="50" y2="78" {...stroke} />
    </>
  ),
  "privacy-risk": (
    <>
      <path d="M50 12 L82 24 V50 C82 68 68 81 50 88 C32 81 18 68 18 50 V24 Z" {...stroke} />
      <rect x="38" y="46" width="24" height="20" rx="4" fill="#fff" />
      <path d="M42 46 V40 C42 30 58 30 58 40 V46" {...stroke} />
    </>
  ),
  "search-marketing": (
    <>
      <circle cx="43" cy="43" r="26" {...stroke} />
      <line x1="62" y1="62" x2="86" y2="86" {...stroke} strokeWidth={11} />
      <path d="M30 50 L39 40 L46 46 L56 34" {...stroke} strokeWidth={5} />
    </>
  ),
  "worth-ignoring": (
    <>
      <path d="M18 42 H32 L56 24 V76 L32 58 H18 Z" {...stroke} />
      <line x1="68" y1="38" x2="88" y2="62" {...stroke} />
      <line x1="88" y1="38" x2="68" y2="62" {...stroke} />
    </>
  ),
  tech: (
    <>
      <rect x="14" y="22" width="52" height="38" rx="5" {...stroke} />
      <line x1="8" y1="70" x2="72" y2="70" {...stroke} />
      <rect x="62" y="38" width="26" height="48" rx="6" {...stroke} fill="currentColor" />
      <line x1="71" y1="78" x2="79" y2="78" {...stroke} strokeWidth={5} />
    </>
  ),
  everyday: (
    <>
      <circle cx="50" cy="32" r="16" {...stroke} />
      <path d="M18 86 C18 64 34 56 50 56 C66 56 82 64 82 86" {...stroke} />
    </>
  ),
  resources: (
    <>
      <path d="M50 26 C40 18 26 18 14 22 V78 C26 74 40 74 50 82 C60 74 74 74 86 78 V22 C74 18 60 18 50 26 Z" {...stroke} />
      <line x1="50" y1="26" x2="50" y2="82" {...stroke} />
    </>
  ),
};

function Art({ seed, category, motifX, motifScale, motifY }: { seed: string; category: string; motifX: number; motifScale: number; motifY?: number }) {
  const h = hash(seed);
  const pick = (shift: number, span: number) => ((h >>> shift) % 1000) / 1000 * span;
  const id = `g${h.toString(36)}`;
  const size = 100 * motifScale;
  const top = motifY ?? H / 2 - size / 2;
  const cy = top + size / 2;
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="0.55" stopColor="#000" stopOpacity="0.05" />
          <stop offset="1" stopColor="#000" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`var(--art-${category})`} />
      <rect width={W} height={H} fill={`url(#${id})`} />
      <circle cx={W * 0.15 + pick(0, W * 0.5)} cy={-60 + pick(3, 200)} r={260 + pick(6, 160)} fill="#fff" opacity="0.1" />
      <circle cx={W * 0.55 + pick(9, W * 0.4)} cy={H + 40 - pick(12, 160)} r={220 + pick(15, 180)} fill="#000" opacity="0.14" />
      <circle cx={motifX + size / 2} cy={cy} r={size * 0.82} fill="#fff" opacity="0.12" />
      <circle cx={motifX + size / 2} cy={cy} r={size * 1.08} fill="none" stroke="#fff" strokeWidth="3" opacity="0.28" />
      <g opacity="0.3" fill="#fff">
        {Array.from({ length: 24 }, (_, i) => (
          <circle key={i} cx={70 + (i % 6) * 34 + pick(18, 500)} cy={H - 190 + Math.floor(i / 6) * 34} r="4.5" />
        ))}
      </g>
      <g transform={`translate(${motifX} ${top}) scale(${motifScale})`} style={{ color: `var(--art-${category})` }}>
        {MOTIFS[category] ?? MOTIFS.resources}
      </g>
    </>
  );
}

// Art for a card: fills the top of the card.
export function CoverBand({ seed, category }: { seed: string; category: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice" className="block aspect-[16/9] w-full rounded-t-card">
      <Art seed={seed} category={category} motifX={W / 2 - 170} motifScale={3.4} />
    </svg>
  );
}

// Art for a lead story or story page. Pass children to set text over it.
export function Cover({ seed, category, children }: { seed: string; category: string; children?: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-card" data-testid="cover">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        aria-hidden="true"
        focusable="false"
        preserveAspectRatio="xMidYMid slice"
        className={children ? "absolute inset-0 h-full w-full" : "block aspect-[16/7] w-full"}
      >
        {children ? (
          <Art seed={seed} category={category} motifX={W - 330} motifScale={2.2} motifY={70} />
        ) : (
          <Art seed={seed} category={category} motifX={W - 420} motifScale={3.2} />
        )}
      </svg>
      {children ? (
        <div className="relative flex min-h-[22rem] flex-col justify-end bg-gradient-to-t from-black/70 via-black/25 to-transparent p-6 text-white sm:min-h-[28rem] sm:p-10">{children}</div>
      ) : null}
    </div>
  );
}
