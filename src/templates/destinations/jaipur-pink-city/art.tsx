// Jaipur Pink City — a pink sandstone facade of honeycombed, latticed bay windows (a generic composition, not a
// replica of any monument), ivory cusped arches and marigold torans. Opening (CSS-first): the windows glow one by
// one behind their jaali, then the marigold toran drops in and the hanging strings sway. Keyframes animate FROM the
// hidden state; base styles are the final frame. Animated classes never sit on elements with a transform attribute.
import { r2 } from "../../world/_shared/words";

export const JP = { pink: "#e6a194", pink2: "#d88779", rose: "#9c3f48", deep: "#6e2433", ivory: "#fbf1e6", marigold: "#f39a1e", yellow: "#f7c02c", leaf: "#4c7a3d", glow: "#ffd07a", muted: "#8f5d5a" };

export const JP_VARS = { "--t-bg": JP.ivory, "--t-surface": "#fff8ef", "--t-ink": "#4a1d24", "--t-muted": JP.muted, "--t-accent": JP.rose, "--t-gold": JP.marigold };

export const JP_CSS = `
.jp-sand{background:linear-gradient(180deg,#eeb0a3 0%,${JP.pink} 45%,${JP.pink2} 100%)}
.jp-live .jp-glow,.jp-site .jp-glow{animation:jpGlow 1.2s ease-out both}
.jp-live .jp-toran,.jp-site .jp-toran{animation:jpDrop 1.3s cubic-bezier(.34,1.4,.64,1) 1.1s both}
.jp-live .jp-lari,.jp-site .jp-lari{animation:jpDrop 1.2s cubic-bezier(.34,1.4,.64,1) 1.35s both,jpSway 5s ease-in-out 2.6s infinite}
.jp-live .jp-up,.jp-site .jp-up{animation:jpUp 1.1s cubic-bezier(.2,.7,.2,1) both}
.jp-live .jp-arch,.jp-site .jp-arch{animation:jpArch 1.4s cubic-bezier(.16,1,.3,1) .2s both}
.jp-lari{transform-box:fill-box;transform-origin:50% 0}
.jp-arch{transform-box:fill-box;transform-origin:50% 100%}
@keyframes jpGlow{from{opacity:0}}
@keyframes jpDrop{from{transform:translateY(-110%);opacity:0}}
@keyframes jpSway{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}}
@keyframes jpUp{from{opacity:0;transform:translateY(12px);filter:blur(3px)}}
@keyframes jpArch{from{opacity:0;transform:scaleY(.92)}}
`;

/** Diamond jaali lattice pattern; reference as url(#<id>). */
export function JaaliDefs({ id, stroke = JP.rose, size = 6 }: { id: string; stroke?: string; size?: number }) {
  const s = size;
  return (
    <defs>
      <pattern id={id} width={s} height={s} patternUnits="userSpaceOnUse">
        <path d={`M0 ${s / 2} L${s / 2} 0 L${s} ${s / 2} L${s / 2} ${s} Z`} fill="none" stroke={stroke} strokeWidth={s * 0.14} />
        <circle cx={s / 2} cy={s / 2} r={s * 0.09} fill={stroke} />
      </pattern>
    </defs>
  );
}

function bayPath(x: number, y: number, w: number, h: number) {
  return `M${r2(x)} ${r2(y + h)} V${r2(y + h * 0.42)} Q${r2(x)} ${r2(y + h * 0.06)} ${r2(x + w / 2)} ${r2(y)} Q${r2(x + w)} ${r2(y + h * 0.06)} ${r2(x + w)} ${r2(y + h * 0.42)} V${r2(y + h)} Z`;
}

/** A honeycomb of domed, latticed bay windows filling (x0,y0)-(x1,y1). Each glow carries its own delay. */
export function Facade({ id, x0 = 0, y0, x1, y1, bw = 34, delay = 0.15 }: { id: string; x0?: number; y0: number; x1: number; y1: number; bw?: number; delay?: number }) {
  const bh = bw * 1.25;
  const rowH = bh * 0.92;
  const rows = Math.ceil((y1 - y0) / rowH) + 1;
  const bays: { x: number; y: number; k: number }[] = [];
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? bw * 0.62 : 0;
    for (let x = x0 - bw + off; x < x1 + bw; x += bw * 1.24) bays.push({ x, y: y0 + r * rowH, k: bays.length });
  }
  return (
    <g>
      <JaaliDefs id={`${id}-j`} stroke={JP.rose} size={bw * 0.2} />
      {bays.map((b) => {
        const cx = b.x + bw / 2;
        const d = ((b.k * 37) % 23) * 0.07 + delay;
        return (
          <g key={b.k}>
            <path d={`M${r2(b.x - bw * 0.12)} ${r2(b.y + bh * 0.02)} Q${r2(cx)} ${r2(b.y - bh * 0.42)} ${r2(b.x + bw * 1.12)} ${r2(b.y + bh * 0.02)} Z`} fill="#f2bcb0" />
            <circle cx={r2(cx)} cy={r2(b.y - bh * 0.2)} r={r2(bw * 0.05)} fill={JP.yellow} />
            <path d={bayPath(b.x, b.y + bh * 0.04, bw, bh * 0.86)} fill="#a14d52" />
            <path className="jp-glow" d={bayPath(b.x + bw * 0.1, b.y + bh * 0.12, bw * 0.8, bh * 0.74)} fill={JP.glow} opacity={0.55 + ((b.k * 13) % 5) * 0.09} style={{ animationDelay: `${d.toFixed(2)}s` }} />
            <path d={bayPath(b.x + bw * 0.1, b.y + bh * 0.12, bw * 0.8, bh * 0.74)} fill={`url(#${id}-j)`} />
            <rect x={r2(b.x - bw * 0.08)} y={r2(b.y + bh * 0.9)} width={r2(bw * 1.16)} height={r2(bh * 0.07)} fill="#f4c6ba" />
          </g>
        );
      })}
    </g>
  );
}

function Marigold({ x, y, r, k }: { x: number; y: number; r: number; k: number }) {
  return (
    <g>
      <circle cx={r2(x)} cy={r2(y)} r={r2(r)} fill={k % 3 === 1 ? JP.yellow : JP.marigold} />
      <circle cx={r2(x)} cy={r2(y)} r={r2(r * 0.72)} fill="none" stroke="#d9690f" strokeWidth={r2(r * 0.22)} strokeDasharray={`${r2(r * 0.3)} ${r2(r * 0.22)}`} opacity=".7" />
      <circle cx={r2(x - r * 0.25)} cy={r2(y - r * 0.3)} r={r2(r * 0.25)} fill="#fff1b8" opacity=".55" />
    </g>
  );
}
const Leaf = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path d={`M${r2(x)} ${r2(y)} q${r2(-5 * s)} ${r2(9 * s)} 0 ${r2(20 * s)} q${r2(5 * s)} ${r2(-11 * s)} 0 ${r2(-20 * s)}Z`} fill={JP.leaf} />
);

/** A scalloped marigold toran across width w, `swags` swoops of depth `sag`. Wrap it in .jp-toran to drop in. */
export function Toran({ w, swags = 4, sag = 26, r = 7, top = 6 }: { w: number; swags?: number; sag?: number; r?: number; top?: number }) {
  const pts: { x: number; y: number }[] = [];
  const per = Math.max(6, Math.round(w / swags / (r * 1.7)));
  for (let s = 0; s < swags; s++)
    for (let i = 0; i <= per; i++) {
      if (s > 0 && i === 0) continue;
      const tt = i / per;
      pts.push({ x: (w / swags) * (s + tt), y: top + r + sag * Math.sin(Math.PI * tt) });
    }
  return (
    <g>
      <rect x="0" y="0" width={w} height={top + 2} fill={JP.rose} opacity=".9" />
      {Array.from({ length: swags + 1 }, (_, s) => (
        <g key={`l${s}`}>
          <Leaf x={(w / swags) * s} y={top + r * 0.6} s={r / 7} />
          <Marigold x={(w / swags) * s} y={top + r * 0.2} r={r * 1.15} k={1} />
        </g>
      ))}
      {pts.map((p, i) => <Marigold key={i} x={p.x} y={p.y} r={r} k={i} />)}
      {Array.from({ length: swags }, (_, s) => <Leaf key={`m${s}`} x={(w / swags) * (s + 0.5)} y={top + r + sag + r * 0.6} s={r / 6} />)}
    </g>
  );
}

/** A hanging string (lari) of marigolds, length n balls, from (x,y). Animated by the caller's .jp-lari wrapper. */
export function Lari({ x, y, n = 8, r = 6 }: { x: number; y: number; n?: number; r?: number }) {
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={r2(y + n * r * 1.75)} stroke="#b4552a" strokeWidth=".8" />
      {Array.from({ length: n }, (_, i) => <Marigold key={i} x={x} y={y + r + i * r * 1.75} r={r} k={i} />)}
      <Leaf x={x} y={y + n * r * 1.75 + r * 0.4} s={r / 7} />
    </g>
  );
}

/** Ivory multifoil (cusped) arch: springs at y+a, full width w, base at y+h. */
export function archPath(x: number, y: number, w: number, h: number, a: number) {
  const P = [[0, a], [0.1, a * 0.52], [0.27, a * 0.18], [0.5, 0], [0.73, a * 0.18], [0.9, a * 0.52], [1, a]].map(([fx, fy]) => [x + w * fx, y + fy]);
  let d = `M${r2(x)} ${r2(y + h)} L${r2(P[0][0])} ${r2(P[0][1])}`;
  for (let i = 1; i < P.length; i++) {
    const [px, py] = P[i - 1], [qx, qy] = P[i];
    const len = Math.hypot(qx - px, qy - py);
    d += ` A${r2(len * 0.62)} ${r2(len * 0.62)} 0 0 1 ${r2(qx)} ${r2(qy)}`;
  }
  return `${d} L${r2(x + w)} ${r2(y + h)} Z`;
}

/** The arch panel itself: ivory fill, rose double rule, a jaali tympanum band under the cusps. */
export function ArchPanel({ id, x, y, w, h, a }: { id: string; x: number; y: number; w: number; h: number; a: number }) {
  const i1 = w * 0.03, i2 = w * 0.05;
  return (
    <g className="jp-arch">
      <path d={archPath(x - w * 0.02, y - w * 0.02, w * 1.04, h + w * 0.02, a)} fill={JP.rose} opacity=".9" />
      <path d={archPath(x, y, w, h, a)} fill={JP.ivory} />
      <path d={archPath(x + i1, y + i1, w - i1 * 2, h - i1, a - i1 * 0.4)} fill="none" stroke={JP.rose} strokeWidth="1.3" />
      <path d={archPath(x + i2, y + i2, w - i2 * 2, h - i2, a - i2 * 0.4)} fill="none" stroke={JP.marigold} strokeWidth=".8" />
      <JaaliDefs id={`${id}-t`} stroke="#e8c3b8" size={8} />
      <path d={archPath(x + i2 + 4, y + i2 + 4, w - (i2 + 4) * 2, a * 0.9, a - i2 * 0.4 - 4)} fill={`url(#${id}-t)`} opacity=".9" />
    </g>
  );
}

/** A small marigold blossom ornament for rules and heads. */
export function Bloom({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 120 24" className={className} style={style} aria-hidden>
      <path d="M0 12 H44 M76 12 H120" stroke={JP.rose} strokeWidth="1" />
      <Leaf x={52} y={6} s={0.5} />
      <Leaf x={68} y={6} s={0.5} />
      <Marigold x={60} y={12} r={8} k={0} />
      <circle cx="40" cy="12" r="2" fill={JP.marigold} />
      <circle cx="80" cy="12" r="2" fill={JP.marigold} />
    </svg>
  );
}

/** Responsive arch for websites: a fixed-ratio cusped crown (SVG) over an HTML body that continues the same rules. */
export function ArchCrown({ id }: { id: string }) {
  const H = 200;
  return (
    <svg viewBox="0 0 400 168" className="-mb-px block w-full" aria-hidden>
      <JaaliDefs id={`${id}-t`} stroke="#ecc8bd" size={9} />
      <path d={archPath(0, 0, 400, H, 150)} fill={JP.rose} />
      <path d={archPath(8, 8, 384, H, 146)} fill={JP.ivory} />
      <path d={archPath(26, 26, 348, 150, 138)} fill={`url(#${id}-t)`} />
      <path d={archPath(18, 18, 364, H, 142)} fill="none" stroke={JP.rose} strokeWidth="1.4" />
      <path d={archPath(26, 26, 348, H, 138)} fill="none" stroke={JP.marigold} strokeWidth="1" />
    </svg>
  );
}
export function ArchBody({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative bg-[#9c3f48] ${className}`}>
      <div className="absolute inset-x-[2%] bottom-0 top-0 bg-[#fbf1e6]" />
      <div className="absolute inset-x-[4.5%] bottom-[10px] top-0 border-x border-b border-[#9c3f48]" />
      <div className="absolute inset-x-[6.5%] bottom-[16px] top-0 border-x border-b border-[#f39a1e]" />
      <div className="relative px-[11%] pb-12">{children}</div>
    </div>
  );
}
