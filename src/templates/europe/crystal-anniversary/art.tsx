import { useId, type CSSProperties } from "react";

// Crystal Anniversary — a brilliant-cut crystal whose facets flash in turn, prism light, hanging cut-glass
// pendants and frost-fine sparkles in silver and ice. Hand-drawn SVG; coordinates are rounded.

const r1 = (n: number) => Math.round(n * 10) / 10;
const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");

// Facet palette: ice and silver, with a little prismatic fire.
const ICE = ["#ffffff", "#e6eff8", "#c9d9ea", "#a8bfd6", "#f3f8fd", "#d7e4f1", "#8ea8c3", "#eef4fb"];
const FIRE = ["#f8e3ec", "#fbf1d6", "#e0f4ee", "#e6e4fa"];

type Facet = { pts: string; fill: string };
/** Brilliant-cut gem in profile. viewBox 300×260: table y40, girdle y90, culet (150,252). */
function facets(): Facet[] {
  const g = Array.from({ length: 9 }, (_, i) => r1(20 + i * 32.5));
  const t = Array.from({ length: 5 }, (_, j) => r1(95 + j * 27.5));
  const out: Facet[] = [];
  let n = 0;
  const fill = () => { const i = n++; return i % 5 === 3 ? FIRE[i % FIRE.length] : ICE[(i * 3) % ICE.length]; };
  // crown: girdle segments up to the table, and table segments down to the girdle
  for (let i = 0; i < 8; i++) { const k = Math.round((i * 4) / 7); out.push({ pts: `${g[i]},90 ${g[i + 1]},90 ${t[Math.min(4, k)]},40`, fill: fill() }); }
  for (let j = 0; j < 4; j++) { const m = Math.round(((j + 0.5) * 8) / 4); out.push({ pts: `${t[j]},40 ${t[j + 1]},40 ${g[m]},90`, fill: fill() }); }
  // pavilion: long facets to the culet, split at 55% for the cut look
  for (let i = 0; i < 8; i++) {
    const mx = r1((g[i] + g[i + 1]) / 2 + (150 - (g[i] + g[i + 1]) / 2) * 0.55), my = r1(90 + (252 - 90) * 0.55);
    out.push({ pts: `${g[i]},90 ${g[i + 1]},90 ${mx},${my}`, fill: fill() });
    out.push({ pts: `${g[i]},90 ${mx},${my} 150,252`, fill: fill() });
    out.push({ pts: `${g[i + 1]},90 ${mx},${my} 150,252`, fill: fill() });
  }
  return out;
}
const FACETS = facets();

/** The crystal. `flash`: "loop" (gentle site sparkle), "open" (quick sequence for the opening) or none (cards). */
export function Gem({ className = "", style, flash }: { className?: string; style?: CSSProperties; flash?: "loop" | "open" }) {
  const u = useUid();
  return (
    <svg viewBox="0 0 300 260" className={className} style={style} aria-hidden overflow="visible">
      <defs>
        <linearGradient id={`e${u}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity=".5" /></linearGradient>
      </defs>
      {FACETS.map((f, i) => <polygon key={i} points={f.pts} fill={f.fill} stroke="#ffffff" strokeWidth=".7" strokeLinejoin="round" />)}
      {flash && FACETS.map((f, i) => <polygon key={`x${i}`} points={f.pts} fill="#fff" className={flash === "open" ? "euca-oflash" : "euca-flash"} style={{ "--i": (i * 7) % FACETS.length } as CSSProperties} />)}
      <polygon points="95,40 205,40 280,90 150,252 20,90" fill={`url(#e${u})`} opacity=".35" />
      <polygon points="95,40 205,40 280,90 150,252 20,90" fill="none" stroke="#7f98b3" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M20 90H280" stroke="#7f98b3" strokeWidth="1.1" />
    </svg>
  );
}

/** A four-point sparkle. */
export function Sparkle({ x, y, s = 1, i = 0 }: { x: number; y: number; s?: number; i?: number }) {
  return <path className="euca-tw" style={{ "--i": i } as CSSProperties} transform={`translate(${x} ${y}) scale(${s})`} d="M0-10C1 -2 2-1 10 0 2 1 1 2 0 10-1 2-2 1-10 0-2-1-1-2 0-10z" fill="#fff" />;
}

/** Prism light: rainbow beams fanning down from the crystal. viewBox 1200×700. */
export function Prism({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const u = useUid();
  const beams = [-38, -24, -12, 12, 24, 38];
  return (
    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMin slice" className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id={`p${u}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffb3c7" /><stop offset=".25" stopColor="#ffe6a6" /><stop offset=".5" stopColor="#b9f0d6" /><stop offset=".75" stopColor="#b3d4ff" /><stop offset="1" stopColor="#d6c2ff" /></linearGradient>
        <linearGradient id={`f${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <mask id={`m${u}`}><rect width="1200" height="700" fill={`url(#f${u})`} /></mask>
      </defs>
      <g mask={`url(#m${u})`}>
        {beams.map((a) => {
          const rad = (a * Math.PI) / 180;
          const x = r1(600 + Math.sin(rad) * 900), y = r1(150 + Math.cos(rad) * 900);
          return <polygon key={a} points={`600,150 ${r1(x - 40)},${y} ${r1(x + 40)},${y}`} fill={`url(#p${u})`} opacity=".22" />;
        })}
      </g>
    </svg>
  );
}

/** Hanging cut-glass pendant on a fine silver thread. viewBox 40×(len+60). */
export function Pendant({ len, className = "", style }: { len: number; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox={`0 0 40 ${len + 60}`} className={className} style={style} aria-hidden overflow="visible">
      <path d={`M20 0V${len}`} stroke="#9fb3c8" strokeWidth=".8" />
      <circle cx="20" cy={len + 2} r="2.4" fill="#e6eff8" stroke="#8ea8c3" strokeWidth=".6" />
      <g transform={`translate(0 ${len + 6})`}>
        <polygon points="20,0 34,18 20,52 6,18" fill="#e6eff8" stroke="#8ea8c3" strokeWidth=".8" />
        <polygon points="20,0 34,18 20,22" fill="#ffffff" />
        <polygon points="20,0 6,18 20,22" fill="#c9d9ea" />
        <polygon points="6,18 20,22 20,52" fill="#a8bfd6" />
        <polygon points="34,18 20,22 20,52" fill="#f3f8fd" />
        <polygon points="20,22 27,30 20,40 13,30" fill="#f8e3ec" opacity=".7" />
      </g>
    </svg>
  );
}

/** Faceted rule: a line, a small diamond, a line. viewBox 180×20. */
export function FacetRule({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 20" className={className} aria-hidden>
      <path d="M4 10h70M106 10h70" stroke="#9fb3c8" strokeWidth="1" />
      <polygon points="90,1 100,10 90,19 80,10" fill="#eef4fb" stroke="#7f98b3" strokeWidth=".9" />
      <polygon points="90,1 100,10 90,10" fill="#fff" />
      <polygon points="80,10 90,19 90,10" fill="#c9d9ea" />
      <circle cx="74" cy="10" r="1.6" fill="var(--t-accent)" /><circle cx="106" cy="10" r="1.6" fill="var(--t-accent)" />
    </svg>
  );
}

/** Small diamond accent for card frames. viewBox 20×20. */
export function Lozenge({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 20 20" className={className} style={style} aria-hidden>
      <polygon points="10,0 20,10 10,20 0,10" fill="#f3f8fd" stroke="#7f98b3" strokeWidth="1" />
      <polygon points="10,0 20,10 10,10" fill="#fff" />
      <polygon points="0,10 10,20 10,10" fill="#c9d9ea" />
    </svg>
  );
}

export const CA_CSS = `
.euca-root{background-color:#eef3f8;background-image:radial-gradient(60% 50% at 50% 10%,rgba(255,255,255,.95),transparent 70%),linear-gradient(160deg,rgba(214,228,242,.6),transparent 40%,rgba(230,226,250,.35) 80%,transparent)}
.euca-foil{background:linear-gradient(100deg,#34465c 0%,#8ea6bf 26%,#4f6580 48%,#a9bed3 70%,#34465c 100%);background-size:240% 100%;-webkit-background-clip:text;background-clip:text;color:transparent}
.euca-shine{animation:eucaShine 7s ease-in-out infinite}
@keyframes eucaShine{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
.euca-tile{background:rgba(255,255,255,.7);border:1px solid #b9c9d9;box-shadow:0 30px 60px -40px rgba(60,90,130,.4),inset 0 0 0 5px rgba(255,255,255,.7),inset 0 0 0 6px #d8e3ee;backdrop-filter:blur(6px)}
.euca-band{background:linear-gradient(180deg,#e6edf5,#eef3f8);box-shadow:inset 0 1px 0 #ffffff,inset 0 -1px 0 #d3dfeb}
.euca-flash{opacity:0;animation:eucaFlash 6s ease-in-out infinite;animation-delay:calc(var(--hd,0s) + var(--i) * .19s)}
@keyframes eucaFlash{0%,88%,100%{opacity:0}93%{opacity:.85}}
.euca-oflash{opacity:0;animation:eucaOFlash .5s ease-in-out both;animation-delay:calc(.35s + var(--i) * .035s)}
@keyframes eucaOFlash{0%,100%{opacity:0}45%{opacity:.95}}
.euca-tw{transform-box:fill-box;transform-origin:center;animation:eucaTw 3.4s ease-in-out infinite;animation-delay:calc(var(--i) * -.7s)}
@keyframes eucaTw{0%,100%{opacity:.15;scale:.5}50%{opacity:1;scale:1}}
.euca-sway{transform-origin:50% 0;animation:eucaSway 6s ease-in-out infinite}
@keyframes eucaSway{0%,100%{transform:rotate(-1.4deg)}50%{transform:rotate(1.4deg)}}
.euca-op{position:absolute;inset:0;background:radial-gradient(60% 60% at 50% 45%,#2d3f55,#141d29 75%)}
.euca-ogem{position:absolute;left:50%;top:46%;width:min(70vw,380px);transform:translate(-50%,-50%);animation:eucaOGem 2.6s cubic-bezier(.4,0,.2,1) both}
@keyframes eucaOGem{0%{opacity:0;transform:translate(-50%,-44%) scale(.9)}20%{opacity:1;transform:translate(-50%,-50%) scale(1)}80%{opacity:1;transform:translate(-50%,-50%) scale(1.04)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.25)}}
.euca-beam{position:absolute;top:-20%;bottom:-20%;width:18%;left:-30%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-18deg);animation:eucaBeam 1.4s cubic-bezier(.6,0,.3,1) .3s forwards}
@keyframes eucaBeam{to{left:120%}}
.euca-flare{position:absolute;left:50%;top:46%;width:40px;height:40px;margin:-20px;border-radius:50%;background:radial-gradient(circle,#fff,rgba(255,255,255,.9) 30%,rgba(214,228,242,0) 70%);opacity:0;animation:eucaFlare 1s ease-in 1.75s forwards}
@keyframes eucaFlare{0%{opacity:0;transform:scale(1)}40%{opacity:1}100%{opacity:1;transform:scale(80)}}
@media (prefers-reduced-motion: reduce){.euca-shine,.euca-flash,.euca-tw,.euca-sway{animation:none!important}.euca-flash{opacity:0}}
`;
