import type { ProjectCategory } from "@/lib/types";

/**
 * Decorative landscape cover for a project: a layered scene drawn for its category (forested hills,
 * coffee under shade trees, a lake, solar panels, a town), varied by the project's slug so no two
 * covers look the same. Stands in for photos until projects have real images.
 */
export function ProjectCover({
  slug,
  category,
  className = "",
  wide = false,
}: {
  slug: string;
  category: ProjectCategory;
  className?: string;
  /** For banners about 4:1: draws a wider scene instead of cropping the sky away. */
  wide?: boolean;
}) {
  const W = wide ? 800 : 400;
  const rand = seeded(slug);
  const p = PALETTE[category];
  const id = `cover-${slug}`;
  const sunX = 60 + rand() * (W - 120);
  const sunY = 38 + rand() * 22;
  const far = hillPath(W, 118 + rand() * 12, 16 + rand() * 10, rand() * 6, 2 + rand());
  const mid = hillPath(W, 140 + rand() * 10, 12 + rand() * 8, rand() * 6, 1.5 + rand());
  const near = hillPath(W, 168 + rand() * 6, 6 + rand() * 6, rand() * 6, 1 + rand());

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${W} 200`}
      preserveAspectRatio="xMidYMid slice"
      className={`block ${className}`}
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor={p.sun} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.sun} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height="200" fill={`url(#${id}-sky)`} />
      <circle cx={sunX} cy={sunY} r="46" fill={`url(#${id}-sun)`} />
      <circle cx={sunX} cy={sunY} r="15" fill={p.sun} />
      <path d={far} fill={p.far} />
      <path d={mid} fill={p.mid} />
      <Scene category={category} rand={rand} palette={p} w={W} />
      <path d={near} fill={p.near} />
    </svg>
  );
}

// ---------------------------------------------------------------------------

type Palette = { skyTop: string; skyBottom: string; sun: string; far: string; mid: string; near: string; accent: string; dark: string };

const PALETTE: Record<ProjectCategory, Palette> = {
  reforestation: { skyTop: "#d6e6d6", skyBottom: "#f4f7f0", sun: "#d9a441", far: "#a9c8ad", mid: "#6e9e78", near: "#2c6a48", accent: "#3d8056", dark: "#174d36" },
  agroforestry: { skyTop: "#e3ecd0", skyBottom: "#f6f8ef", sun: "#d9a441", far: "#c4d59f", mid: "#9ab565", near: "#6b8e23", accent: "#4f6b18", dark: "#3b5212" },
  water: { skyTop: "#c9e0f0", skyBottom: "#eef5fa", sun: "#d9a441", far: "#a9c9b8", mid: "#79ad92", near: "#3f8a63", accent: "#2471a3", dark: "#1b5a82" },
  energy: { skyTop: "#f8e3b3", skyBottom: "#fdf6e6", sun: "#d9a441", far: "#e2c58c", mid: "#c9a565", near: "#a07d3e", accent: "#2b3f55", dark: "#1d2b3a" },
  waste: { skyTop: "#f2d8c8", skyBottom: "#fbf1eb", sun: "#d9a441", far: "#dcb9a4", mid: "#c08f73", near: "#8a5a3d", accent: "#a8572f", dark: "#5e3a24" },
};

function Scene({ category, rand, palette: p, w }: { category: ProjectCategory; rand: () => number; palette: Palette; w: number }) {
  const k = w / 400; // item counts scale with width
  switch (category) {
    case "reforestation":
      return (
        <g>
          {spread(rand, 14 * k, 0, w).map((x, i) => {
            const y = 150 + rand() * 18;
            const s = 0.7 + rand() * 0.6;
            return i % 3 === 0 ? (
              <Acacia key={i} x={x} y={y} s={s} trunk={p.dark} crown={p.near} />
            ) : (
              <Conifer key={i} x={x} y={y} s={s} fill={i % 2 ? p.near : p.accent} />
            );
          })}
        </g>
      );
    case "agroforestry":
      return (
        <g>
          {spread(rand, 4 * k, 20, w - 20).map((x, i) => (
            <Acacia key={`t${i}`} x={x} y={150 + rand() * 6} s={1.3 + rand() * 0.4} trunk={p.dark} crown={p.accent} />
          ))}
          {[0, 1, 2].map((row) =>
            Array.from({ length: 13 * k }, (_, i) => (
              <ellipse
                key={`${row}-${i}`}
                cx={i * 32 + row * 11 + rand() * 6}
                cy={160 + row * 9}
                rx={9 + row * 2}
                ry={5 + row}
                fill={row === 2 ? p.dark : p.accent}
              />
            )),
          )}
        </g>
      );
    case "water": {
      const y = 150 + rand() * 8;
      return (
        <g>
          <path d={`M0 ${y} Q ${w / 2} ${y - 10} ${w} ${y} L${w} 200 L0 200 Z`} fill={p.accent} />
          {Array.from({ length: 7 * k }, (_, i) => {
            const rx = 20 + rand() * (w - 40);
            const ry = y + 10 + rand() * 22;
            return <path key={i} d={`M${rx} ${ry} q6 -3 12 0 q6 3 12 0`} stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.5" fill="none" />;
          })}
          {spread(rand, 6 * k, 0, w).map((x, i) => (
            <Conifer key={i} x={x} y={y - 2} s={0.6 + rand() * 0.3} fill={p.near} />
          ))}
        </g>
      );
    }
    case "energy":
      return (
        <g>
          {spread(rand, 5 * k, 30, w - 30).map((x, i) => (
            <g key={i} transform={`translate(${x} ${158 + (i % 2) * 8})`}>
              <line x1="0" y1="0" x2="0" y2="14" stroke={p.dark} strokeWidth="2" />
              <path d="M-26 -2 L26 -2 L20 -16 L-20 -16 Z" fill={p.accent} />
              <path d="M-13 -2 L-10 -16 M0 -2 L0 -16 M13 -2 L10 -16 M-23 -9 L23 -9" stroke="#8fb3d1" strokeWidth="0.8" />
            </g>
          ))}
        </g>
      );
    case "waste":
      return (
        <g>
          {spread(rand, 11 * k, 0, w).map((x, i) => {
            const h = 22 + rand() * 34;
            const w = 22 + rand() * 14;
            return (
              <g key={i}>
                <rect x={x - w / 2} y={170 - h} width={w} height={h} fill={i % 2 ? p.mid : p.accent} />
                <rect x={x - w / 2 + 5} y={176 - h} width="4" height="4" fill="#fbf1eb" opacity="0.8" />
                <rect x={x + w / 2 - 9} y={176 - h} width="4" height="4" fill="#fbf1eb" opacity="0.8" />
              </g>
            );
          })}
          {spread(rand, 5 * k, 20, w - 20).map((x, i) => (
            <Acacia key={`t${i}`} x={x} y={174} s={0.7} trunk={p.dark} crown="#3f8a63" />
          ))}
        </g>
      );
  }
}

function Conifer({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  return <path d={`M${x} ${y - 34 * s} L${x + 11 * s} ${y} L${x - 11 * s} ${y} Z`} fill={fill} />;
}

/** Flat-topped acacia, the classic Ethiopian highland tree. */
function Acacia({ x, y, s, trunk, crown }: { x: number; y: number; s: number; trunk: string; crown: string }) {
  return (
    <g>
      <path d={`M${x} ${y} L${x} ${y - 18 * s} M${x} ${y - 10 * s} L${x + 7 * s} ${y - 20 * s}`} stroke={trunk} strokeWidth={2.2 * s} fill="none" />
      <ellipse cx={x} cy={y - 21 * s} rx={20 * s} ry={6 * s} fill={crown} />
    </g>
  );
}

// ---------------------------------------------------------------------------

/** Smooth rolling hill silhouette across the full width, closed to the bottom edge. */
function hillPath(w: number, base: number, amp: number, phase: number, freq: number) {
  const n = w / 50;
  const points = Array.from({ length: n + 1 }, (_, i) => {
    const x = i * 50;
    return [x, base - amp * Math.sin(phase + (i / 8) * Math.PI * freq)] as const;
  });
  let d = `M0 200 L${points[0][0]} ${points[0][1].toFixed(1)}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    d += ` Q${x0 + 25} ${y0.toFixed(1)} ${(x0 + x1) / 2} ${((y0 + y1) / 2).toFixed(1)} T${x1} ${y1.toFixed(1)}`;
  }
  return `${d} L${w} 200 Z`;
}

/** n positions spread across [from, to] with some jitter, so items don't bunch up. */
function spread(rand: () => number, n: number, from: number, to: number) {
  const step = (to - from) / n;
  return Array.from({ length: n }, (_, i) => from + step * (i + 0.5) + (rand() - 0.5) * step * 0.7);
}

/** Deterministic PRNG from a string, so server and client draw the same scene. */
function seeded(text: string) {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
