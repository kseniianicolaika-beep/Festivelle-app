import { useId, type CSSProperties } from "react";
import { F } from "../_shared/fonts";

// Parisian Salon — Haussmann boiserie: gilded corner scrolls, an oval cartouche with laurel, a bordeaux wax
// seal, a tall arched salon mirror and a wrought-iron balcony. All hand-drawn SVG; coordinates are rounded.

const r1 = (n: number) => Math.round(n * 10) / 10;
const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");

/** Gilt gradient defs (id = `g${u}`). */
function Gilt({ u }: { u: string }) {
  return (
    <linearGradient id={`g${u}`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#8a6a33" /><stop offset=".35" stopColor="#e2c98f" /><stop offset=".55" stopColor="#a8843f" /><stop offset=".8" stopColor="#ecd9a8" /><stop offset="1" stopColor="#8a6a33" />
    </linearGradient>
  );
}

/** Boiserie corner scroll, drawn for the top-left corner (flip with CSS scale). viewBox 100×100. */
export function Corner({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const u = useUid();
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden fill="none">
      <defs><Gilt u={u} /></defs>
      <g stroke={`url(#g${u})`} strokeLinecap="round">
        <path d="M4 60V18Q4 4 18 4h42" strokeWidth="1.6" />
        <path d="M10 52V22q0-12 12-12h30" strokeWidth=".9" />
        <path d="M22 10c10 0 16 6 16 14 0 6-5 9-9 7-4-2-3-8 1-8" strokeWidth="1.3" />
        <path d="M10 22c0 10 6 16 14 16 6 0 9-5 7-9-2-4-8-3-8 1" strokeWidth="1.3" />
        <path d="M38 24c8-6 18-6 26-2M24 38c-6 8-6 18-2 26" strokeWidth="1" />
        <path d="M64 22c4 2 6 6 4 9M22 64c2 4 6 6 9 4" strokeWidth=".9" />
      </g>
      <g fill={`url(#g${u})`}>
        <circle cx="17" cy="17" r="3.2" />
        {[0, 90, 180, 270].map((a) => <ellipse key={a} cx="17" cy="11.5" rx="1.6" ry="3.2" transform={`rotate(${a} 17 17)`} opacity=".85" />)}
        <circle cx="60" cy="4" r="1.6" /><circle cx="4" cy="60" r="1.6" />
      </g>
    </svg>
  );
}

/** Laurel branch along an arc (left side; mirror for right). */
function Laurel({ cx, cy, r, from, to, n, flip = false, fill }: { cx: number; cy: number; r: number; from: number; to: number; n: number; flip?: boolean; fill: string }) {
  const leaves = Array.from({ length: n }, (_, i) => {
    const a = ((from + ((to - from) * i) / (n - 1)) * Math.PI) / 180;
    const x = r1(cx + r * Math.cos(a)), y = r1(cy + r * Math.sin(a));
    const rot = r1((a * 180) / Math.PI + (flip ? -60 : 60));
    return <ellipse key={i} cx={x} cy={y} rx="3" ry="7.5" transform={`rotate(${rot} ${x} ${y})`} fill={fill} />;
  });
  return <g>{leaves}</g>;
}

/** Oval cartouche with laurel, a ribbon and the couple's initials. viewBox 160×190. */
export function Cartouche({ initials, className = "", style }: { initials: string; className?: string; style?: CSSProperties }) {
  const u = useUid();
  const [a, b] = [initials[0] ?? "", initials[1] ?? ""];
  return (
    <svg viewBox="0 0 160 190" className={className} style={style} aria-hidden overflow="visible">
      <defs><Gilt u={u} /></defs>
      <Laurel cx={80} cy={92} r={62} from={110} to={225} n={9} fill={`url(#g${u})`} />
      <Laurel cx={80} cy={92} r={62} from={70} to={-45} n={9} flip fill={`url(#g${u})`} />
      <ellipse cx="80" cy="88" rx="46" ry="58" fill="var(--t-surface)" stroke={`url(#g${u})`} strokeWidth="2.2" />
      <ellipse cx="80" cy="88" rx="40" ry="52" fill="none" stroke={`url(#g${u})`} strokeWidth=".8" />
      <path d="M80 22l4 6-4 6-4-6z" fill={`url(#g${u})`} />
      <text x="80" y="104" textAnchor="middle" fill="var(--t-ink)" style={{ fontFamily: F.pinyon, fontSize: b ? 42 : 54 }}>{a}{b && <tspan dx="4">{b}</tspan>}</text>
      {b && <circle cx="80" cy="118" r="1.8" fill="var(--t-accent)" />}
      <path d="M46 150c10 6 24 8 34 4 10 4 24 2 34-4l6 12c-12 6-28 8-40 4-12 4-28 2-40-4z" fill="var(--t-accent)" opacity=".92" />
      <path d="M58 158l-10 24 9-5 5 9 6-24M102 158l10 24-9-5-5 9-6-24" fill="var(--t-accent)" opacity=".85" />
    </svg>
  );
}

/** Bordeaux wax seal with an embossed monogram and a satin ribbon behind. viewBox 200×200. */
export function WaxSeal({ initials, ribbon = true, className = "", style }: { initials: string; ribbon?: boolean; className?: string; style?: CSSProperties }) {
  const u = useUid();
  const pts = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const rr = 62 + (i % 3 === 0 ? 5 : i % 2 ? 2 : -1.5);
    return `${r1(100 + rr * Math.cos(a))},${r1(100 + rr * Math.sin(a))}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 200 200" className={className} style={style} aria-hidden overflow="visible">
      <defs>
        <radialGradient id={`w${u}`} cx=".38" cy=".32" r=".8">
          <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--t-accent) 55%, #fff)" }} />
          <stop offset=".45" style={{ stopColor: "var(--t-accent)" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--t-accent) 60%, #000)" }} />
        </radialGradient>
        <linearGradient id={`r${u}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#efe4cf" /><stop offset=".5" stopColor="#fbf6ea" /><stop offset="1" stopColor="#d9c8a6" /></linearGradient>
      </defs>
      {ribbon && <path d="M-400 88h1000v24h-1000z" fill={`url(#r${u})`} stroke="#cdb68a" strokeWidth=".6" />}
      <polygon points={pts} fill={`url(#w${u})`} />
      <circle cx="100" cy="100" r="44" fill="none" stroke="rgba(0,0,0,.28)" strokeWidth="2.4" />
      <circle cx="100" cy="100" r="44" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1" transform="translate(-1 -1)" />
      {Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return <circle key={i} cx={r1(100 + 51 * Math.cos(a))} cy={r1(100 + 51 * Math.sin(a))} r="1.3" fill="rgba(0,0,0,.25)" />; })}
      <text x="100" y="116" textAnchor="middle" fill="rgba(0,0,0,.32)" style={{ fontFamily: F.pinyon, fontSize: 46 }}>{initials}</text>
      <text x="99" y="115" textAnchor="middle" fill="rgba(255,255,255,.28)" style={{ fontFamily: F.pinyon, fontSize: 46 }}>{initials}</text>
    </svg>
  );
}

/** Tall arched salon mirror frame (gilt) with a shell crest. viewBox 500×720; content sits inside 60..440. */
export function Mirror({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const u = useUid();
  return (
    <svg viewBox="0 0 500 720" preserveAspectRatio="none" className={className} style={style} aria-hidden>
      <defs>
        <Gilt u={u} />
        <radialGradient id={`m${u}`} cx=".5" cy=".35" r=".75"><stop offset="0" stopColor="#ffffff" stopOpacity=".9" /><stop offset=".6" stopColor="#f6efe2" stopOpacity=".55" /><stop offset="1" stopColor="#e9dcc3" stopOpacity=".5" /></radialGradient>
      </defs>
      <path d="M14 712V250A236 236 0 0 1 486 250V712Z" fill={`url(#m${u})`} stroke={`url(#g${u})`} strokeWidth="6" />
      <path d="M30 700V252A220 220 0 0 1 470 252V700Z" fill="none" stroke={`url(#g${u})`} strokeWidth="1.4" />
      <path d="M40 692V254A210 210 0 0 1 460 254V692Z" fill="none" stroke={`url(#g${u})`} strokeWidth=".7" strokeDasharray="2 5" />
      <g transform="translate(250 14)" fill={`url(#g${u})`}>
        {[-60, -40, -20, 0, 20, 40, 60].map((a) => <path key={a} d="M0 34L-5 6Q0 0 5 6Z" transform={`rotate(${a} 0 34)`} />)}
        <circle cy="34" r="5" />
      </g>
    </svg>
  );
}

/** Wrought-iron balcony railing band (repeating, never stretched): 90px tall, fills its box width. */
export function Balcony({ className = "", style, color = "#2b2620" }: { className?: string; style?: CSSProperties; color?: string }) {
  const u = useUid();
  return (
    <svg className={className} style={style} aria-hidden width="100%" height="90">
      <defs>
        <pattern id={`p${u}`} width="48" height="70" patternUnits="userSpaceOnUse" y="12">
          <g fill="none" stroke={color} strokeWidth="1.1">
            <path d="M0 0V70" strokeWidth="1.8" />
            <path d="M4 0c0 14 8 20 20 20S44 14 44 0" />
            <path d="M24 20v10" />
            <path d="M24 30l7 9-7 9-7-9z" />
            <path d="M24 48v6" />
            <path d="M8 70c0-10 6-16 16-16s16 6 16 16" />
            <path d="M14 20c-6 2-8 8-4 11 3 2 6-1 4-3M34 20c6 2 8 8 4 11-3 2-6-1-4-3" />
          </g>
          <circle cx="24" cy="39" r="1.6" fill={color} />
        </pattern>
      </defs>
      <rect x="0" y="5" width="100%" height="5" rx="2" fill={color} />
      <rect x="0" y="12" width="100%" height="70" fill={`url(#p${u})`} />
      <rect x="0" y="82" width="100%" height="3" fill={color} />
      <rect x="0" y="85" width="100%" height="5" fill={color} opacity=".18" />
    </svg>
  );
}

/** Small gilded divider: a line, a lozenge, a line. viewBox 160×20. */
export function Fleuron({ className = "" }: { className?: string }) {
  const u = useUid();
  return (
    <svg viewBox="0 0 160 20" className={className} aria-hidden>
      <defs><Gilt u={u} /></defs>
      <path d="M4 10h56M100 10h56" stroke={`url(#g${u})`} strokeWidth="1" />
      <path d="M80 2l8 8-8 8-8-8z" fill="none" stroke={`url(#g${u})`} strokeWidth="1.2" />
      <circle cx="80" cy="10" r="2.4" fill="var(--t-accent)" />
      <path d="M62 10c4-5 8-5 10 0M98 10c-4-5-8-5-10 0" fill="none" stroke={`url(#g${u})`} strokeWidth="1" />
    </svg>
  );
}

/** One boiserie wall panel (double gilt moulding) — CSS only. */
export function Panel({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <div aria-hidden className={`eups-panel ${className}`} style={style}>
      <div className="eups-panel-in" />
    </div>
  );
}

export const PS_CSS = `
.eups-root{background-color:#f4ede1;background-image:radial-gradient(60% 45% at 50% 18%,rgba(255,252,244,.95),transparent 70%),radial-gradient(90% 60% at 50% 100%,rgba(222,205,172,.35),transparent 70%)}
.eups-foil{background:linear-gradient(100deg,#7d5d29 0%,#c9a862 24%,#8a6a33 46%,#e6cf98 68%,#7d5d29 100%);background-size:240% 100%;-webkit-background-clip:text;background-clip:text;color:transparent}
.eups-shine{animation:eupsShine 9s ease-in-out infinite}
@keyframes eupsShine{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
.eups-panel{position:absolute;border:1.5px solid #c7ad78;box-shadow:inset 0 0 0 7px #f4ede1,inset 0 0 0 8px #d9c49a;border-radius:2px}
.eups-panel-in{position:absolute;inset:18%;border:1px solid #d6bf91;border-radius:2px}
.eups-tile{background:#fbf7ef;border:1px solid #c9b07c;box-shadow:inset 0 0 0 6px #fbf7ef,inset 0 0 0 7px #e2d0aa}
.eups-band{background:#efe6d6;box-shadow:inset 0 1px 0 #d9c49a,inset 0 -1px 0 #d9c49a}
.eups-door{position:absolute;top:0;bottom:0;width:50.5%;background:linear-gradient(90deg,#efe6d6,#f7f1e6 50%,#ece2d0);box-shadow:inset 0 0 80px rgba(150,120,70,.18)}
.eups-door-l{left:0;animation:eupsDoorL 1.6s cubic-bezier(.75,0,.2,1) 1.45s forwards}
.eups-door-r{right:0;animation:eupsDoorR 1.6s cubic-bezier(.75,0,.2,1) 1.45s forwards}
@keyframes eupsDoorL{to{transform:perspective(1600px) translateX(-101%) rotateY(24deg)}}
@keyframes eupsDoorR{to{transform:perspective(1600px) translateX(101%) rotateY(-24deg)}}
.eups-seal{position:absolute;left:50%;top:50%;width:min(34vw,170px);transform:translate(-50%,-50%);animation:eupsSeal .9s cubic-bezier(.5,0,.2,1) 1s forwards}
@keyframes eupsSeal{0%{transform:translate(-50%,-50%) scale(1)}30%{transform:translate(-50%,-50%) scale(.92);opacity:1}100%{transform:translate(-50%,-62%) scale(1.35) rotate(10deg);opacity:0}}
.eups-ribbon{position:absolute;top:50%;height:22px;margin-top:-11px;width:100%;background:linear-gradient(180deg,#efe4cf,#fbf6ea 50%,#d9c8a6);border-top:1px solid #cdb68a;border-bottom:1px solid #cdb68a}
.eups-knob{position:absolute;top:50%;width:10px;height:58px;margin-top:-140px;border-radius:6px;background:linear-gradient(90deg,#8a6a33,#e6cf98,#8a6a33)}
.eups-chand{transform-origin:50% 0;animation:eupsSway 7s ease-in-out infinite}
@keyframes eupsSway{0%,100%{transform:rotate(-.6deg)}50%{transform:rotate(.6deg)}}
@media (prefers-reduced-motion: reduce){.eups-shine,.eups-chand{animation:none!important}}
`;
