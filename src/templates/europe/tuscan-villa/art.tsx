import { useId, type CSSProperties } from "react";

// Tuscan Villa — rolling hills at golden hour, a row of cypress on the crest, a terracotta-roofed villa with its
// campanile, silvery olive branches and one long linen table. Hand-drawn SVG; trig coordinates are rounded.

const r1 = (n: number) => Math.round(n * 10) / 10;
const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");

/** A cypress: tall flame silhouette. */
function Cypress({ x, y, h, fill }: { x: number; y: number; h: number; fill: string }) {
  const w = h * 0.16;
  return <path d={`M${x} ${y}c${r1(-w * 1.1)} ${r1(-h * 0.25)} ${r1(-w * 0.9)} ${r1(-h * 0.72)} 0 ${r1(-h)}c${r1(w * 0.9)} ${r1(h * 0.28)} ${r1(w * 1.1)} ${r1(h * 0.75)} 0 ${h}z`} fill={fill} />;
}

/** Leaves along a quadratic stem: returns the stem path and the leaf ellipses. */
function leaves(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, n: number, size = 1) {
  const out: { x: number; y: number; a: number }[] = [];
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
    const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy);
    const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
    const side = i % 2 ? 1 : -1;
    const a = ang + side * 48;
    const ra = (a * Math.PI) / 180;
    out.push({ x: r1(x + Math.cos(ra) * 9 * size), y: r1(y + Math.sin(ra) * 9 * size), a: r1(a + 90) });
  }
  return out;
}

/** An olive branch with silver-green leaves and a few olives. viewBox 260×160 (stem from left). */
export function OliveBranch({ className = "", style, draw = false }: { className?: string; style?: CSSProperties; draw?: boolean }) {
  const L = leaves(6, 120, 120, 20, 250, 70, 15, 1.15);
  const L2 = leaves(120, 64, 150, 120, 210, 140, 6, 0.9);
  return (
    <svg viewBox="0 0 260 160" className={className} style={style} aria-hidden overflow="visible">
      <g className={draw ? "eu-draw" : ""} style={{ "--len": 400 } as CSSProperties} fill="none" stroke="#6d6a45" strokeLinecap="round">
        <path d="M6 120Q120 20 250 70" strokeWidth="2.4" />
        <path d="M120 64Q150 120 210 140" strokeWidth="1.6" />
      </g>
      <g className={draw ? "eutv-leaves" : ""}>
        {[...L, ...L2].map((l, i) => (
          <ellipse key={i} cx={l.x} cy={l.y} rx="3.6" ry="12.5" transform={`rotate(${l.a} ${l.x} ${l.y})`} fill={i % 3 === 0 ? "#a9b08c" : i % 3 === 1 ? "#8a9468" : "#b9bfa0"} stroke="#6d7350" strokeWidth=".5" />
        ))}
        {[[98, 62], [178, 64], [160, 112], [206, 76]].map(([x, y], i) => (
          <g key={i}><ellipse cx={x} cy={y} rx="5.4" ry="7" fill={i % 2 ? "#4a3b3f" : "#5e5a2c"} /><ellipse cx={x - 1.6} cy={y - 2.4} rx="1.4" ry="2" fill="#fff" opacity=".35" /></g>
        ))}
      </g>
    </svg>
  );
}

/** The landscape: far hills, cypress crest, the villa, an ochre field and an olive tree. viewBox 1200×400. */
export function Hills({ className = "", style, sun = true }: { className?: string; style?: CSSProperties; sun?: boolean }) {
  const u = useUid();
  const cyp: [number, number, number][] = [[552, 258, 58], [584, 262, 66], [616, 266, 60], [648, 268, 70], [680, 266, 62], [712, 260, 68], [744, 252, 58]];
  return (
    <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice" className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id={`f${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e2c48b" /><stop offset="1" stopColor="#cf9f62" /></linearGradient>
        <linearGradient id={`m${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fa173" /><stop offset="1" stopColor="#7f8458" /></linearGradient>
        <radialGradient id={`s${u}`} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff4dc" /><stop offset=".45" stopColor="#ffe2b0" stopOpacity=".8" /><stop offset="1" stopColor="#ffd9a0" stopOpacity="0" /></radialGradient>
      </defs>
      {sun && <circle cx="600" cy="150" r="150" fill={`url(#s${u})`} />}
      {sun && <circle cx="600" cy="168" r="34" fill="#fff1d6" opacity=".9" />}
      <path d="M0 205C180 150 360 168 520 192C700 218 860 138 1200 168V400H0Z" fill="#c9c8ae" opacity=".75" />
      {[[120, 190, 40], [150, 186, 46], [1010, 160, 40], [1040, 158, 46]].map(([x, y, h], i) => <Cypress key={i} x={x} y={y} h={h} fill="#8d9378" />)}
      <path d="M0 262C180 222 330 232 470 252C640 276 780 214 960 224C1060 230 1140 248 1200 244V400H0Z" fill={`url(#m${u})`} />
      {/* vine rows on the mid hill */}
      <g fill="none" stroke="#6d7350" strokeWidth="1.2" opacity=".45">
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${790 + i * 6} ${246 + i * 12}C${900} ${232 + i * 14} ${1040} ${248 + i * 13} 1200 ${262 + i * 12}`} />)}
      </g>
      {/* the villa + campanile */}
      <g transform="translate(860 196)">
        <rect x="0" y="12" width="92" height="40" fill="#efe1c6" />
        <path d="M-6 14L46 0 98 14Z" fill="#b8572f" />
        <rect x="70" y="-24" width="20" height="40" fill="#e8d6b6" />
        <path d="M66 -22L80 -36 94 -22Z" fill="#a54a28" />
        {[8, 26, 44].map((x) => <path key={x} d={`M${x} 52v-16a6 6 0 0 1 12 0v16`} fill="#6b4a36" opacity=".8" />)}
        <rect x="76" y="-16" width="8" height="10" rx="4" fill="#6b4a36" opacity=".8" />
        <Cypress x={-14} y={52} h={56} fill="#4f5a36" />
        <Cypress x={108} y={52} h={50} fill="#4f5a36" />
      </g>
      {cyp.map(([x, y, h], i) => <Cypress key={i} x={x} y={y} h={h} fill={i % 2 ? "#3f4a2c" : "#495533"} />)}
      <path d="M0 322C250 286 520 300 700 316C900 332 1050 300 1200 306V400H0Z" fill={`url(#f${u})`} />
      <g fill="none" stroke="#b98a52" strokeWidth="1" opacity=".5">
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${340 + i * 16}C300 ${318 + i * 16} 600 ${330 + i * 16} 1200 ${322 + i * 18}`} />)}
      </g>
      {/* olive tree, foreground left */}
      <g transform="translate(150 330)">
        <path d="M0 0c-4-20 6-34 2-52M2-40c10-8 18-6 26-16M0-30c-10-6-18-4-26-14" stroke="#5b4a3a" strokeWidth="5" fill="none" strokeLinecap="round" />
        {[[-30, -62, 30], [0, -74, 34], [32, -64, 30], [-14, -86, 26], [18, -90, 24]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.62} fill={i % 2 ? "#a3aa86" : "#8f9872"} opacity=".95" />)}
      </g>
      <Cypress x={1110} y={330} h={120} fill="#3f4a2c" />
      <Cypress x={1150} y={336} h={96} fill="#495533" />
    </svg>
  );
}

/** A long linen table under the trees: candles, glasses, an olive runner. viewBox 600×170. */
export function LongTable({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const pts = Array.from({ length: 9 }, (_, i) => i);
  return (
    <svg viewBox="0 0 600 170" className={className} style={style} aria-hidden>
      <path d="M150 70H450L590 140H10Z" fill="#f3e9da" stroke="#d6bfa0" />
      <path d="M10 140H590V150H10Z" fill="#e6d5bd" />
      <path d="M40 150v20M560 150v20" stroke="#8b6a4e" strokeWidth="4" />
      <path d="M290 70H310L330 140H270Z" fill="#c9b78f" opacity=".35" />
      {pts.map((i) => {
        const t = i / 8, x = r1(300 + (t - 0.5) * 30), y = r1(72 + t * 64);
        return <ellipse key={i} cx={x + (i % 2 ? 10 : -10)} cy={y} rx="3" ry="8" transform={`rotate(${i % 2 ? 60 : -60} ${x + (i % 2 ? 10 : -10)} ${y})`} fill="#8a9468" />;
      })}
      {[[200, 96], [400, 96], [140, 124], [460, 124], [300, 112]].map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 2.5} y={y - 34} width="5" height="34" fill="#fbf6ea" stroke="#d8c6a8" strokeWidth=".6" />
          <path d={`M${x} ${y - 46}c-4 5-4 9 0 11 4-2 4-6 0-11z`} fill="#f3b25a" className="eutv-flame" />
          <ellipse cx={x} cy={y - 40} rx="9" ry="12" fill="#ffd58a" opacity=".25" />
        </g>
      ))}
      {[[176, 104], [236, 92], [364, 92], [424, 104], [110, 132], [490, 132]].map(([x, y], i) => (
        <g key={i} stroke="#b9a98a" strokeWidth="1" fill="none">
          <path d={`M${x - 6} ${y - 22}h12c0 8-3 12-6 12s-6-4-6-12z`} fill={i % 2 ? "#e9d0c0" : "#c46a5a"} fillOpacity=".55" />
          <path d={`M${x} ${y - 10}v9M${x - 5} ${y}h10`} />
        </g>
      ))}
      {[[90, 140], [510, 140]].map(([x, y], i) => <path key={i} d={`M${x - 14} ${y - 2}h28l-4 -22h-20z`} fill="#b8572f" />)}
    </svg>
  );
}

/** Small olive sprig for dividers. viewBox 140×30. */
export function Sprig({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 30" className={className} aria-hidden>
      <path d="M10 15h120" stroke="var(--t-accent)" strokeWidth=".8" opacity=".6" />
      {[30, 46, 62, 78, 94, 110].map((x, i) => <ellipse key={x} cx={x} cy={i % 2 ? 10 : 20} rx="3" ry="8" transform={`rotate(${i % 2 ? 58 : -58} ${x} ${i % 2 ? 10 : 20})`} fill={i % 2 ? "#a9b08c" : "#8a9468"} />)}
      <ellipse cx="70" cy="15" rx="4" ry="5" fill="#4a3b3f" />
    </svg>
  );
}

/** Arched loggia window looking out at the hills (card art). viewBox 300×380. */
export function Loggia({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const u = useUid();
  return (
    <svg viewBox="0 0 300 380" className={className} style={style} aria-hidden>
      <defs>
        <clipPath id={`c${u}`}><path d="M22 372V150A128 128 0 0 1 278 150V372Z" /></clipPath>
        <linearGradient id={`k${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6d9b2" /><stop offset=".7" stopColor="#fbeedd" /></linearGradient>
      </defs>
      <g clipPath={`url(#c${u})`}>
        <rect width="300" height="380" fill={`url(#k${u})`} />
        <Hills sun />
      </g>
      <path d="M22 372V150A128 128 0 0 1 278 150V372" fill="none" stroke="var(--t-accent)" strokeWidth="9" />
      <path d="M8 372V150A142 142 0 0 1 292 150V372" fill="none" stroke="#d9b48f" strokeWidth="2" />
      {Array.from({ length: 11 }, (_, i) => { const a = Math.PI + (i / 10) * Math.PI; return <path key={i} d={`M${r1(150 + 128 * Math.cos(a))} ${r1(150 + 128 * Math.sin(a))}L${r1(150 + 142 * Math.cos(a))} ${r1(150 + 142 * Math.sin(a))}`} stroke="#f7eee5" strokeWidth="2" />; })}
      <rect x="0" y="366" width="300" height="14" fill="#c98f66" />
    </svg>
  );
}

export const TV_CSS = `
.eutv-root{background-color:#f7eee5}
.eutv-linen{background-image:repeating-linear-gradient(0deg,rgba(120,85,55,.045) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(120,85,55,.035) 0 1px,transparent 1px 4px)}
.eutv-band{background-color:#f1e4d3}
.eutv-sky{background:linear-gradient(180deg,#f3d3ad 0%,#f8e4c8 38%,#f7eee5 70%)}
.eutv-tile{background-color:#fbf6ef;border:1px solid #dcc0a2;border-top:4px solid var(--t-accent)}
.eutv-leaves ellipse,.eutv-leaves g{transform-box:fill-box;transform-origin:50% 100%;animation:eutvLeaf 1.1s cubic-bezier(.3,1.4,.5,1) both;animation-delay:calc(var(--hd,0s) + var(--d,0s) + .6s)}
@keyframes eutvLeaf{from{transform:scale(0);opacity:0}to{transform:none;opacity:1}}
.eutv-flame{transform-box:fill-box;transform-origin:50% 100%;animation:eutvFlick 1.8s ease-in-out infinite alternate}
@keyframes eutvFlick{to{transform:scale(.86,1.08) skewX(3deg)}}
.eutv-dawn{position:absolute;inset:0;background:linear-gradient(180deg,#f2c79a,#f8e1c2 60%,#f7eee5)}
.eutv-night{position:absolute;inset:0;background:linear-gradient(180deg,#2c2a44,#5d4a63 55%,#a7766c);animation:eutvNight 1.9s ease .2s forwards}
@keyframes eutvNight{to{opacity:0}}
.eutv-sun{position:absolute;left:50%;top:34%;width:min(46vw,260px);aspect-ratio:1;margin-left:min(-23vw,-130px);border-radius:50%;background:radial-gradient(circle,#fff6de 0 22%,rgba(255,220,160,.75) 40%,rgba(255,210,150,0) 70%);transform:translateY(45vh);animation:eutvRise 2.1s cubic-bezier(.2,.7,.2,1) .1s forwards}
@keyframes eutvRise{to{transform:none}}
.eutv-ridge{position:absolute;left:0;right:0;bottom:0;height:52%}
.eutv-ridge path{transition:none}
.eutv-ridge-a{animation:eutvTint 1.9s ease .2s both}
@keyframes eutvTint{from{filter:brightness(.35) saturate(.4)}to{filter:none}}
@media (prefers-reduced-motion: reduce){.eutv-flame,.eutv-leaves ellipse,.eutv-leaves g{animation:none!important}}
`;
