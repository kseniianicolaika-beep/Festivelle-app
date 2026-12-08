// Marine Drive — a Mumbai seafront at night: a row of generic art-deco facades (stepped crowns, fins, rounded
// corners), the bay's long curve of streetlights — the "Queen's Necklace" — and their reflections on the water,
// framed in seafoam-and-gold deco lines. Opening (CSS-first): the necklace lights bulb by bulb from left to right,
// windows flick on, the fan unfolds. Keyframes animate FROM the dark state; base styles are the final frame.
// Animated classes never sit on an element that also has an SVG transform attribute.
import type { CSSProperties } from "react";
import { r2, rng } from "../../world/_shared/words";

export const MD = { night: "#0b1a2e", deep: "#060f1d", seafoam: "#8fd3c1", gold: "#d8b56a", bulb: "#ffd98a", ivory: "#f3ead8", muted: "#9fb2b9", bldg: "#13243b", bldg2: "#182d48" };

export const MD_VARS = { "--t-bg": MD.night, "--t-surface": "#10233b", "--t-ink": MD.ivory, "--t-muted": MD.muted, "--t-accent": MD.gold, "--t-gold": MD.seafoam };

export const MD_CSS = `
.md-sky{background:linear-gradient(180deg,${MD.deep} 0%,var(--t-bg) 45%,#152b48 78%,#1c3656 100%)}
.md-live .md-bulb,.md-site .md-bulb{animation:mdOn .5s ease-out both}
.md-live .md-win,.md-site .md-win{animation:mdOn .8s ease-out both}
.md-live .md-tw,.md-site .md-tw{animation:mdTw 3.4s ease-in-out infinite}
.md-live .md-ref,.md-site .md-ref{animation:mdOn .5s ease-out both,mdShim 3s ease-in-out infinite}
.md-live .md-fan,.md-site .md-fan{animation:mdFan 1.4s cubic-bezier(.16,1,.3,1) .2s both}
.md-live .md-up,.md-site .md-up{animation:mdUp 1.2s cubic-bezier(.2,.7,.2,1) both}
.md-fan{transform-box:fill-box;transform-origin:50% 100%}
@keyframes mdOn{from{opacity:.04}}
@keyframes mdTw{0%,100%{opacity:.25}50%{opacity:.9}}
@keyframes mdShim{0%,100%{opacity:.35;transform:scaleY(1)}50%{opacity:.7;transform:scaleY(1.25)}}
@keyframes mdFan{from{transform:scaleY(0);opacity:0}}
@keyframes mdUp{from{opacity:0;transform:translateY(12px);filter:blur(3px)}}
`;

// Bezier of the bay (cubic) in a 600×300 scene.
const B = [[-10, 298], [110, 226], [330, 208], [612, 214]] as const;
const bez = (t: number) => {
  const u = 1 - t;
  const x = u * u * u * B[0][0] + 3 * u * u * t * B[1][0] + 3 * u * t * t * B[2][0] + t * t * t * B[3][0];
  const y = u * u * u * B[0][1] + 3 * u * u * t * B[1][1] + 3 * u * t * t * B[2][1] + t * t * t * B[3][1];
  return [r2(x), r2(y)] as const;
};

type Bldg = { x: number; w: number; h: number; kind: number };
function skyline(seed: number) {
  const R = rng(seed);
  const out: Bldg[] = [];
  let x = -10;
  while (x < 610) {
    const w = 26 + Math.round(R() * 34);
    out.push({ x, w, h: 34 + Math.round(R() * 58), kind: Math.floor(R() * 4) });
    x += w + 2 + Math.round(R() * 3);
  }
  return out;
}

function Building({ b, base, seed, delay }: { b: Bldg; base: number; seed: number; delay: number }) {
  const { x, w, h, kind } = b;
  const top = base - h;
  const R = rng(seed);
  let body = `M${x} ${base} V${top} H${x + w} V${base}Z`;
  let crown: React.ReactNode = null;
  if (kind === 0) {
    // stepped ziggurat crown
    const s = Math.round(w * 0.18);
    body = `M${x} ${base} V${top} H${x + s} V${top - 6} H${x + s * 2} V${top - 12} H${x + w - s * 2} V${top - 6} H${x + w - s} V${top} H${x + w} V${base}Z`;
    crown = <path d={`M${x + w / 2} ${top - 12} V${top - 22}`} stroke={MD.gold} strokeWidth="1" opacity=".7" />;
  } else if (kind === 1) {
    // rounded corner block (streamline)
    body = `M${x} ${base} V${top + 8} Q${x} ${top} ${x + 8} ${top} H${x + w} V${base}Z`;
    crown = <path d={`M${x + 4} ${top + 10} H${x + w - 2} M${x + 2} ${top + 16} H${x + w - 2}`} stroke={MD.seafoam} strokeWidth=".7" opacity=".45" />;
  } else if (kind === 2) {
    // central fin
    crown = <path d={`M${x + w / 2 - 2} ${top} V${top - 16} H${x + w / 2 + 2} V${top}Z`} fill={MD.bldg2} stroke={MD.gold} strokeWidth=".6" />;
  }
  const cols = Math.max(2, Math.floor(w / 7));
  const rows = Math.max(2, Math.floor(h / 9));
  const wins: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const lit = R() > 0.55;
      if (!lit) continue;
      const wx = x + 4 + c * ((w - 8) / cols);
      const wy = top + 8 + r * ((h - 12) / rows);
      wins.push(<rect key={`${r}-${c}`} className="md-win" x={r2(wx)} y={r2(wy)} width="2.6" height="3.4" fill={R() > 0.3 ? "#ffcf7a" : "#bfe6dc"} opacity={r2(0.45 + R() * 0.5)} style={{ animationDelay: `${(delay + R() * 1.6).toFixed(2)}s` }} />);
    }
  return (
    <g>
      <path d={body} fill={MD.bldg} />
      <path d={`M${x + 0.5} ${base} V${top + 2}`} stroke={MD.gold} strokeWidth=".5" opacity=".35" />
      {kind === 3 && Array.from({ length: Math.floor(w / 6) }, (_, i) => <path key={i} d={`M${x + 3 + i * 6} ${top + 4} V${base}`} stroke="#1e3655" strokeWidth="1.4" />)}
      {crown}
      {wins}
    </g>
  );
}

/** The seafront scene, 600×300, sky transparent so it sits on the page's night. */
export function Seafront({ id, className = "", style, preserve = "xMidYMax slice", bulbs = 46, delay = 0.4 }: { id: string; className?: string; style?: CSSProperties; preserve?: string; bulbs?: number; delay?: number }) {
  const far = skyline(11);
  const near = skyline(29);
  const pts = Array.from({ length: bulbs }, (_, i) => bez(i / (bulbs - 1)));
  const curve = `M${B[0][0]} ${B[0][1]} C${B[1][0]} ${B[1][1]} ${B[2][0]} ${B[2][1]} ${B[3][0]} ${B[3][1]}`;
  return (
    <svg viewBox="0 0 600 300" preserveAspectRatio={preserve} className={className} style={style} aria-hidden>
      <defs>
        <radialGradient id={`${id}-g`}>
          <stop offset="0" stopColor={MD.bulb} stopOpacity=".9" />
          <stop offset="1" stopColor={MD.bulb} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f2440" />
          <stop offset="1" stopColor={MD.deep} />
        </linearGradient>
      </defs>
      <g opacity=".55" transform="translate(0 -26)">
        {far.map((b, i) => <path key={i} d={`M${b.x} 220 V${220 - b.h - 10} H${b.x + b.w} V220Z`} fill={MD.bldg2} />)}
      </g>
      {near.map((b, i) => <Building key={i} b={b} base={222} seed={100 + i} delay={delay} />)}
      <rect x="-10" y="221" width="620" height="80" fill="#0c1c31" />
      {/* sea + the bay road */}
      <path d={`${curve} L612 300 L-10 300Z`} fill={`url(#${id}-sea)`} />
      <path d={curve} fill="none" stroke="#1f3a5c" strokeWidth="7" />
      <path d={curve} fill="none" stroke={MD.seafoam} strokeWidth=".8" opacity=".55" transform="translate(0 5)" />
      {pts.map(([x, y], i) => {
        const d = (delay + 0.4 + i * 0.045).toFixed(2);
        return (
          <g key={i}>
            <rect className="md-ref" x={r2(x - 0.8)} y={r2(y + 8)} width="1.6" height={r2((10 + (i % 3) * 5) * (1.3 - i / bulbs * 0.7))} fill={MD.bulb} opacity=".4" style={{ animationDelay: `${d}s, ${(Number(d) + 1).toFixed(2)}s`, transformBox: "fill-box", transformOrigin: "50% 0" }} />
            <circle className="md-bulb" cx={x} cy={r2(y - 4)} r={r2(7 - i / bulbs * 3.6)} fill={`url(#${id}-g)`} style={{ animationDelay: `${d}s` }} />
            <circle className="md-bulb" cx={x} cy={r2(y - 4)} r={r2(2.1 - i / bulbs * 1)} fill="#fff2cf" style={{ animationDelay: `${d}s` }} />
          </g>
        );
      })}
      {[262, 276, 290].map((y, i) => <path key={y} d={`M${60 + i * 40} ${y} H${260 + i * 20} M${330 - i * 10} ${y + 3} H${560 - i * 30}`} stroke={MD.seafoam} strokeWidth=".6" opacity=".18" />)}
    </svg>
  );
}

/** Twinkling stars, positions in % of the box. */
export function Stars({ n = 24, seed = 5, className = "" }: { n?: number; seed?: number; className?: string }) {
  const R = rng(seed);
  const pts = Array.from({ length: n }, () => ({ x: r2(R() * 100), y: r2(R() * 55), r: r2(0.12 + R() * 0.22), d: (R() * 3).toFixed(2) }));
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden>
      {pts.map((p, i) => <ellipse key={i} className="md-tw" cx={p.x} cy={p.y} rx={p.r} ry={r2(p.r * 0.7)} fill="#fff" style={{ animationDelay: `${p.d}s` }} />)}
    </svg>
  );
}

/** Deco fan (sunburst) ornament with a seafoam arc. */
export function Fan({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const rays = Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI + (i / 12) * Math.PI;
    return `M60 44 L${r2(60 + Math.cos(a) * 40)} ${r2(44 + Math.sin(a) * 40)}`;
  });
  return (
    <svg viewBox="0 0 120 48" className={className} style={style} aria-hidden>
      <g className="md-fan">
        <path d={rays.join(" ")} stroke={MD.gold} strokeWidth=".9" />
        <path d="M14 44 A46 46 0 0 1 106 44" fill="none" stroke={MD.seafoam} strokeWidth="1.2" />
        <path d="M30 44 A30 30 0 0 1 90 44" fill="none" stroke={MD.gold} strokeWidth=".8" />
        <circle cx="60" cy="44" r="4" fill={MD.gold} />
      </g>
      <path d="M0 46 H120" stroke={MD.gold} strokeWidth=".8" />
    </svg>
  );
}

/** Deco frame: gold rule with stepped (notched) corners, a seafoam inner line. Fills its positioned parent. */
export function DecoFrame({ inset = "4%" }: { inset?: string }) {
  return (
    <div className="pointer-events-none absolute" style={{ inset }} aria-hidden>
      <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M4 0 H96 V2 H98 V4 H100 V96 H98 V98 H96 V100 H4 V98 H2 V96 H0 V4 H2 V2 H4Z" fill="none" stroke={MD.gold} strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="absolute inset-[1.6cqw] border border-[#8fd3c1]/40" />
    </div>
  );
}
