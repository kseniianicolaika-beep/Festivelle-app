// Delhi Haveli — carved teak doors studded with brass swing open onto an emerald courtyard: cusped arches, jaali
// screens, hanging lanterns and a chequered marble floor. Hand-built SVG, no assets.
// Opening (CSS-first): the two door leaves swing inward in 3D and vanish, the lanterns glow up and start to sway,
// the jaali screens brighten. Keyframes animate FROM the closed state; the base style is the open courtyard.
import type { CSSProperties } from "react";
import { r2 } from "../../world/_shared/words";

export const DH = { emerald: "#0b3b2f", deep: "#06261e", wall: "#0f4637", gold: "#c9a253", pale: "#ecd593", ivory: "#f5ecd8", muted: "#a8bca9", teak: "#2c1b10", teak2: "#3d2716" };
export const DH_VARS = { "--t-bg": DH.emerald, "--t-surface": "#0f4537", "--t-ink": DH.ivory, "--t-muted": DH.muted, "--t-accent": DH.gold, "--t-gold": DH.pale };

export const DH_CSS = `
.dh-bg{background:radial-gradient(110% 75% at 50% 35%,#145442 0%,var(--t-bg) 55%,#05221a 100%)}
.dh-stage{perspective:1700px;perspective-origin:50% 45%}
.dh-door{position:absolute;top:0;bottom:0;width:50%;backface-visibility:hidden;-webkit-backface-visibility:hidden;pointer-events:none;z-index:30}
.dh-door-l{left:0;transform-origin:0% 50%;transform:rotateY(-104deg)}
.dh-door-r{right:0;transform-origin:100% 50%;transform:rotateY(104deg)}
.dh-live .dh-door-l,.dh-site .dh-door-l{animation:dhOpenL 2.3s cubic-bezier(.65,0,.35,1) .45s both}
.dh-live .dh-door-r,.dh-site .dh-door-r{animation:dhOpenR 2.3s cubic-bezier(.65,0,.35,1) .45s both}
.dh-live .dh-sway,.dh-site .dh-sway{animation:dhSway 5.5s ease-in-out 2.4s infinite}
.dh-live .dh-glow,.dh-site .dh-glow{animation:dhGlow 2.4s ease-out 1.2s both,dhFlick 3.6s ease-in-out 3.6s infinite}
.dh-live .dh-jaali,.dh-site .dh-jaali{animation:dhJaali 2.6s ease-out 1s both}
.dh-live .dh-up,.dh-site .dh-up{animation:dhUp 1.3s cubic-bezier(.2,.7,.2,1) both}
.dh-sway{transform-box:fill-box;transform-origin:50% 0%}
@keyframes dhOpenL{0%,12%{transform:rotateY(0)}100%{transform:rotateY(-104deg)}}
@keyframes dhOpenR{0%,12%{transform:rotateY(0)}100%{transform:rotateY(104deg)}}
@keyframes dhSway{0%,100%{transform:rotate(-2.2deg)}50%{transform:rotate(2.2deg)}}
@keyframes dhGlow{from{opacity:0}}
@keyframes dhFlick{0%,100%{opacity:1}45%{opacity:.78}55%{opacity:.92}}
@keyframes dhJaali{from{opacity:.15}}
@keyframes dhUp{from{opacity:0;transform:translateY(14px);filter:blur(4px)}}
`;

/**
 * A cusped (multifoil) Mughal arch: vertical jambs from `base` up to the spring line, then `lobes` small outward
 * arcs along an elliptical crown. Returns the path and the spring-line y.
 */
export function archPath(cx: number, base: number, w: number, h: number, lobes = 7, ryMax = 0.9) {
  const rx = w / 2;
  const ry = Math.min(rx * ryMax, h * 0.62);
  const spring = base - h + ry;
  const pts: [number, number][] = [];
  for (let i = 0; i <= lobes; i++) {
    const a = Math.PI + (Math.PI * i) / lobes;
    pts.push([r2(cx + Math.cos(a) * rx), r2(spring + Math.sin(a) * ry)]);
  }
  let d = `M${r2(cx - rx)} ${r2(base)} L${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const chord = Math.hypot(x1 - x0, y1 - y0);
    d += ` A${r2(chord * 0.6)} ${r2(chord * 0.6)} 0 0 1 ${x1} ${y1}`;
  }
  d += ` L${r2(cx + rx)} ${r2(base)} Z`;
  return { d, spring: r2(spring) };
}

/** Jaali lattice pattern (interlocking eight-point stars). Use fill={`url(#${id})`}. */
export function JaaliDefs({ id, size = 22, color = DH.gold, width = 1 }: { id: string; size?: number; color?: string; width?: number }) {
  const s = size, h = s / 2, q = s * 0.29;
  return (
    <pattern id={id} width={s} height={s} patternUnits="userSpaceOnUse">
      <g fill="none" stroke={color} strokeWidth={width}>
        <rect x={r2(h - q)} y={r2(h - q)} width={r2(q * 2)} height={r2(q * 2)} />
        <path d={`M${h} ${r2(h - q * 1.41)} L${r2(h + q * 1.41)} ${h} L${h} ${r2(h + q * 1.41)} L${r2(h - q * 1.41)} ${h}Z`} />
        <path d={`M0 0 L${r2(h - q)} ${r2(h - q)} M${s} 0 L${r2(h + q)} ${r2(h - q)} M0 ${s} L${r2(h - q)} ${r2(h + q)} M${s} ${s} L${r2(h + q)} ${r2(h + q)}`} />
        <circle cx={h} cy={h} r={r2(q * 0.45)} />
      </g>
    </pattern>
  );
}

/** A brass lantern hanging from (0,0) on a chain; sways from its hook. */
export function Lantern({ x, y, s = 1, drop = 40, id }: { x: number; y: number; s?: number; drop?: number; id: string }) {
  return (
    <g transform={`translate(${r2(x)} ${r2(y)}) scale(${s})`}>
      <g className="dh-sway">
        <line x1="0" y1="0" x2="0" y2={drop} stroke={DH.gold} strokeWidth="1.2" strokeDasharray="2 2" />
        <g transform={`translate(0 ${drop})`}>
          <circle className="dh-glow" cx="0" cy="22" r="34" fill={`url(#${id}-lg)`} />
          <path d="M-6 0 H6 L9 6 H-9Z" fill={DH.gold} />
          <path d="M-11 6 H11 L14 30 Q0 40 -14 30Z" fill="#f7d98a" fillOpacity=".25" stroke={DH.gold} strokeWidth="1.4" />
          <path d="M-5 9 L-6 30 M5 9 L6 30 M0 8 V34" stroke={DH.gold} strokeWidth=".8" />
          <ellipse className="dh-glow" cx="0" cy="21" rx="4" ry="7" fill="#fff1b8" />
          <path d="M-8 34 Q0 40 8 34 L0 46Z" fill={DH.gold} />
        </g>
      </g>
    </g>
  );
}
export const LanternGlowDef = ({ id }: { id: string }) => (
  <radialGradient id={`${id}-lg`}>
    <stop offset="0" stopColor="#ffe7a0" stopOpacity=".55" />
    <stop offset="1" stopColor="#ffe7a0" stopOpacity="0" />
  </radialGradient>
);

/** The courtyard arcade: cusped arches with jaali screens, pillars, lanterns and a marble floor. viewBox 1000×560. */
export function Courtyard({ id, className = "", style }: { id: string; className?: string; style?: CSSProperties }) {
  const side = [{ cx: 80, w: 120 }, { cx: 235, w: 120 }, { cx: 765, w: 120 }, { cx: 920, w: 120 }];
  const base = 468;
  const centre = archPath(500, base, 320, 400, 11, 0.95);
  return (
    <svg viewBox="0 0 1000 560" preserveAspectRatio="xMidYMax slice" className={className} style={style} aria-hidden>
      <defs>
        <JaaliDefs id={`${id}-j`} size={20} color={DH.gold} width={0.9} />
        <LanternGlowDef id={id} />
        <radialGradient id={`${id}-in`} cx="50%" cy="62%" r="60%">
          <stop offset="0" stopColor="#1d6a52" />
          <stop offset="1" stopColor="#062a20" />
        </radialGradient>
        <linearGradient id={`${id}-fl`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0e4234" />
          <stop offset="1" stopColor="#052019" />
        </linearGradient>
      </defs>
      {/* wall + cornice */}
      <rect x="0" y="0" width="1000" height={base} fill={DH.wall} />
      <rect x="0" y="22" width="1000" height="3" fill={DH.gold} opacity=".7" />
      <rect x="0" y="30" width="1000" height="1" fill={DH.gold} opacity=".5" />
      {Array.from({ length: 50 }, (_, i) => <path key={i} d={`M${i * 20} 22 q10 -14 20 0`} fill="none" stroke={DH.gold} strokeWidth="1" opacity=".55" />)}
      {/* side arches with jaali */}
      {side.map((a, i) => {
        const p = archPath(a.cx, base, a.w, 340, 7);
        return (
          <g key={i}>
            <path d={p.d} fill="#06271f" />
            <path className="dh-jaali" d={p.d} fill={`url(#${id}-j)`} opacity=".55" />
            <path d={p.d} fill="none" stroke={DH.gold} strokeWidth="2.2" />
            <path d={archPath(a.cx, base, a.w + 14, 354, 7).d} fill="none" stroke={DH.gold} strokeWidth="1" opacity=".55" />
            <Lantern id={id} x={a.cx} y={p.spring - 60} s={0.9} drop={46} />
          </g>
        );
      })}
      {/* pillars */}
      {[157, 315, 685, 843].map((x) => (
        <g key={x}>
          <rect x={x - 9} y="110" width="18" height={base - 110} fill="#0a3a2d" stroke={DH.gold} strokeWidth="1" strokeOpacity=".6" />
          <rect x={x - 14} y="104" width="28" height="8" fill={DH.gold} opacity=".8" />
          <rect x={x - 14} y={base - 10} width="28" height="10" fill={DH.gold} opacity=".8" />
        </g>
      ))}
      {/* the central arch */}
      <path d={archPath(500, base, 346, 418, 11, 0.95).d} fill="none" stroke={DH.gold} strokeWidth="1.2" opacity=".6" />
      <path d={centre.d} fill={`url(#${id}-in)`} />
      <path d={centre.d} fill="none" stroke={DH.gold} strokeWidth="3" />
      <path d={archPath(500, base, 300, 386, 11, 0.95).d} fill="none" stroke={DH.pale} strokeWidth=".8" opacity=".5" />
      {/* floor */}
      <rect x="0" y={base} width="1000" height={560 - base} fill={`url(#${id}-fl)`} />
      <rect x="0" y={base} width="1000" height="3" fill={DH.gold} opacity=".8" />
      {Array.from({ length: 21 }, (_, i) => <line key={i} x1={i * 50} y1={base} x2={r2(500 + (i * 50 - 500) * 2.2)} y2="560" stroke={DH.gold} strokeOpacity=".22" strokeWidth="1" />)}
      {[496, 528].map((y) => <line key={y} x1="0" y1={y} x2="1000" y2={y} stroke={DH.gold} strokeOpacity=".2" />)}
    </svg>
  );
}

/** One carved teak door leaf (viewBox 100×300, stretched). `flip` mirrors it for the right leaf. */
export function DoorLeaf({ flip = false }: { flip?: boolean }) {
  const studs: [number, number][] = [];
  for (let y = 0; y < 6; y++) for (let x = 0; x < 3; x++) studs.push([22 + x * 28, 20 + y * 52]);
  return (
    <svg viewBox="0 0 100 300" preserveAspectRatio="none" className="h-full w-full" style={flip ? { transform: "scaleX(-1)" } : undefined} aria-hidden>
      <rect width="100" height="300" fill={DH.teak} />
      <rect x="3" y="3" width="94" height="294" fill="none" stroke={DH.gold} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      {[10, 108, 206].map((y) => (
        <g key={y}>
          <rect x="12" y={y} width="76" height="84" fill={DH.teak2} stroke={DH.gold} strokeWidth=".8" strokeOpacity=".7" vectorEffect="non-scaling-stroke" />
          <rect x="20" y={y + 8} width="60" height="68" fill="none" stroke="#000" strokeOpacity=".35" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </g>
      ))}
      {studs.map(([x, y], i) => <circle key={i} cx={x} cy={y + 32} r="2.6" fill={DH.pale} opacity=".9" />)}
      <rect x="94" y="0" width="6" height="300" fill="#000" opacity=".35" />
      <circle cx="84" cy="150" r="7" fill="none" stroke={DH.pale} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <circle cx="84" cy="142" r="2.4" fill={DH.pale} />
    </svg>
  );
}

/** Both leaves, absolutely filling a `.dh-stage` parent; they swing open on load. */
export function Doors() {
  return (
    <>
      <div className="dh-door dh-door-l" aria-hidden><DoorLeaf /></div>
      <div className="dh-door dh-door-r" aria-hidden><DoorLeaf flip /></div>
    </>
  );
}

/** A small gold jaali rosette ornament with flanking rules. */
export function Rosette({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 200 24" className={className} style={style} aria-hidden>
      <path d="M0 12 H80 M120 12 H200" stroke="var(--t-accent)" strokeWidth="1" />
      <g transform="translate(100 12)" fill="none" stroke="var(--t-accent)" strokeWidth="1.2">
        <rect x="-7" y="-7" width="14" height="14" />
        <rect x="-7" y="-7" width="14" height="14" transform="rotate(45)" />
        <circle r="3" fill="var(--t-accent)" />
      </g>
      <circle cx="86" cy="12" r="1.6" fill="var(--t-accent)" />
      <circle cx="114" cy="12" r="1.6" fill="var(--t-accent)" />
    </svg>
  );
}
