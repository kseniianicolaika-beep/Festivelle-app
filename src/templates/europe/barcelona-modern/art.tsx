import type { CSSProperties } from "react";

// Barcelona Modern — broken-tile mosaic (trencadís-style, generated, not copied): a mosaic sun medallion, a wavy
// mosaic bench band, glazed square tiles and bold Mediterranean colour. A seeded generator keeps the pattern
// identical on server and client; every coordinate is rounded.

export const BM = { cobalt: "#1f4e9c", terra: "#c8553d", ochre: "#e2a33b", teal: "#2a9d8f", olive: "#7a8b3c", rose: "#e58a6c", sand: "#f4e3c8", ink: "#3b1f1a", cream: "#fbf3ea" };

function rng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r1 = (n: number) => Math.round(n * 10) / 10;
const pt = (cx: number, cy: number, r: number, a: number) => `${r1(cx + r * Math.cos(a))},${r1(cy + r * Math.sin(a))}`;
const pick = <T,>(arr: T[], x: number) => arr[Math.min(arr.length - 1, Math.floor(x * arr.length))];

type Cell = { points: string; fill: string };
/** Rings of broken tiles around a sun centre. Inner rings warm, outer rings cool. */
function discCells(seed: number, R: number, K = 6): Cell[] {
  const rand = rng(seed);
  const cells: Cell[] = [];
  const palettes = [[BM.ochre, BM.ochre, BM.sand], [BM.ochre, BM.terra, BM.rose], [BM.terra, BM.rose, BM.ochre], [BM.terra, BM.cobalt, BM.teal], [BM.cobalt, BM.teal, BM.olive, BM.sand], [BM.cobalt, BM.teal, BM.cobalt, BM.sand]];
  for (let k = 1; k <= K; k++) {
    const r0 = (R * k) / (K + 1), r2 = (R * (k + 1)) / (K + 1);
    const n = 4 + k * 4;
    const off = rand() * 6.283;
    const cuts = Array.from({ length: n }, (_, i) => off + ((i + (rand() - 0.5) * 0.55) / n) * Math.PI * 2);
    for (let i = 0; i < n; i++) {
      const a = cuts[i], b = i === n - 1 ? cuts[0] + Math.PI * 2 : cuts[i + 1];
      const m = (a + b) / 2;
      const split = rand() < 0.35 && k > 2;
      const fillA = pick(palettes[k - 1], rand());
      if (split) {
        const rm = r0 + (r2 - r0) * (0.4 + rand() * 0.2);
        cells.push({ points: [pt(0, 0, r0, a), pt(0, 0, r0, b), pt(0, 0, rm, b), pt(0, 0, rm, a)].join(" "), fill: fillA });
        cells.push({ points: [pt(0, 0, rm, a), pt(0, 0, rm, b), pt(0, 0, r2, b), pt(0, 0, r2, m), pt(0, 0, r2, a)].join(" "), fill: pick(palettes[k - 1], rand()) });
      } else {
        cells.push({ points: [pt(0, 0, r0, a), pt(0, 0, r0, b), pt(0, 0, r2, b), pt(0, 0, r2, m), pt(0, 0, r2, a)].join(" "), fill: fillA });
      }
    }
  }
  return cells;
}

/** Mosaic sun medallion. viewBox −220…220. */
export function MosaicDisc({ className = "", style, seed = 7, rays = true }: { className?: string; style?: CSSProperties; seed?: number; rays?: boolean }) {
  const R = 200;
  const cells = discCells(seed, R);
  return (
    <svg viewBox="-220 -220 440 440" className={className} style={style} aria-hidden>
      <circle r={R + 6} fill={BM.cream} />
      <circle r={R / 7 + 2} fill={BM.ochre} />
      <circle r={R / 7 - 10} fill="var(--t-accent)" />
      {cells.map((c, i) => <polygon key={i} points={c.points} fill={c.fill} stroke={BM.cream} strokeWidth="4.5" strokeLinejoin="round" />)}
      {rays && Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return <circle key={i} cx={r1((R + 13) * Math.cos(a))} cy={r1((R + 13) * Math.sin(a))} r={i % 2 ? 3 : 5} fill={i % 2 ? BM.terra : BM.cobalt} />;
      })}
      <circle r={R + 6} fill="none" stroke={BM.ink} strokeWidth="1.2" opacity=".25" />
    </svg>
  );
}

/** Wavy two-row mosaic band (like a serpentine bench). viewBox 1200×120, sliced (never squashed). */
export function MosaicBand({ className = "", style, seed = 3 }: { className?: string; style?: CSSProperties; seed?: number }) {
  const rand = rng(seed);
  const cols: number[] = [0];
  while (cols[cols.length - 1] < 1200) cols.push(Math.min(1200, cols[cols.length - 1] + 34 + rand() * 30));
  const top = (x: number) => r1(22 + 14 * Math.sin(x / 95));
  const mid = (x: number) => r1(70 + 9 * Math.sin(x / 70 + 1));
  const pal = [BM.cobalt, BM.teal, BM.ochre, BM.terra, BM.rose, BM.olive, BM.sand, BM.cobalt, BM.ochre];
  const polys: Cell[] = [];
  for (let i = 0; i < cols.length - 1; i++) {
    const x0 = r1(cols[i]), x1 = r1(cols[i + 1]), xm = r1((x0 + x1) / 2);
    const j = r1((rand() - 0.5) * 12);
    polys.push({ points: `${x0},${top(x0)} ${xm},${top(xm)} ${x1},${top(x1)} ${x1},${mid(x1)} ${x0},${r1(mid(x0) + j)}`, fill: pick(pal, rand()) });
    polys.push({ points: `${x0},${r1(mid(x0) + j)} ${x1},${mid(x1)} ${x1},120 ${x0},120`, fill: pick(pal, rand()) });
  }
  return (
    <svg viewBox="0 0 1200 120" preserveAspectRatio="xMidYMid slice" className={className} style={style} aria-hidden>
      <path d={`M0 ${top(0)}${Array.from({ length: 25 }, (_, i) => ` L${i * 50} ${top(i * 50)}`).join("")} L1200 ${top(1200)} L1200 120 L0 120Z`} fill={BM.cream} />
      {polys.map((p, i) => <polygon key={i} points={p.points} fill={p.fill} stroke={BM.cream} strokeWidth="4" strokeLinejoin="round" />)}
      <path d={`M0 ${top(0) - 3}${Array.from({ length: 49 }, (_, i) => ` L${i * 25} ${r1(top(i * 25) - 3)}`).join("")}`} fill="none" stroke={BM.ink} strokeWidth="2" opacity=".55" />
    </svg>
  );
}

/** A glazed square tile with a four-petal modernist flower. viewBox 100×100. */
export function Tile({ className = "", style, a = BM.cobalt, b = BM.ochre }: { className?: string; style?: CSSProperties; a?: string; b?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden>
      <rect width="100" height="100" rx="6" fill={a} />
      {[0, 90, 180, 270].map((r) => <path key={r} d="M50 50C40 34 42 14 50 8c8 6 10 26 0 42z" fill={b} transform={`rotate(${r} 50 50)`} />)}
      {[[0, 0], [100, 0], [0, 100], [100, 100]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="20" fill={BM.sand} />)}
      <circle cx="50" cy="50" r="7" fill={BM.cream} />
      <rect width="100" height="100" rx="6" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="3" />
    </svg>
  );
}

/** Divider: five small rotated tiles. */
export function TileRow({ className = "" }: { className?: string }) {
  const cs = [BM.cobalt, BM.ochre, BM.terra, BM.teal, BM.cobalt];
  return (
    <svg viewBox="0 0 150 24" className={className} aria-hidden>
      {cs.map((c, i) => <rect key={i} x={15 + i * 30 - 7} y="5" width="14" height="14" rx="2" fill={c} transform={`rotate(45 ${15 + i * 30} 12)`} />)}
    </svg>
  );
}

/** Opening grid colours (row-major, 8×5). */
export const GRID = (() => {
  const rand = rng(11);
  const pal = [BM.cobalt, BM.ochre, BM.terra, BM.teal, BM.sand];
  return Array.from({ length: 40 }, () => Math.floor(rand() * pal.length)).map((k) => ({ k, c: pal[k] }));
})();

export const BM_CSS = `
.eubm-root{background:${BM.cream}}
.eubm-band{background:#f6e6d2}
.eubm-tile{background:#fff;border-radius:22px;box-shadow:0 30px 60px -40px rgba(59,31,26,.45);border-top:6px solid var(--t-accent)}
.eubm-panel{background:#fff;border-radius:28px;box-shadow:0 30px 70px -40px rgba(59,31,26,.5);border:2px solid ${BM.cobalt}}
.eubm-grid{position:absolute;inset:0;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(5,1fr);gap:6px;padding:6px;background:${BM.cream}}
.eubm-grid{animation:eubmBg .5s ease 2.1s forwards}
@keyframes eubmBg{to{background:transparent}}
.eubm-t{border-radius:6px;box-shadow:inset 0 0 0 3px rgba(255,255,255,.25),inset 0 -14px 24px rgba(0,0,0,.08);transform:perspective(600px) rotateY(90deg);animation:eubmIn .45s cubic-bezier(.3,1.4,.5,1) var(--a) forwards,eubmOut .5s cubic-bezier(.6,0,.4,1) var(--b) forwards}
@keyframes eubmIn{to{transform:perspective(600px) rotateY(0)}}
@keyframes eubmOut{from{transform:perspective(600px) rotateY(0)}to{transform:perspective(600px) rotateX(90deg) scale(.6);opacity:0}}
.eubm-spin{animation:eubmSpin 80s linear infinite}
@keyframes eubmSpin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion: reduce){.eubm-spin{animation:none!important}}
`;
