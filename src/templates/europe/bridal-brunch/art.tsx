import { useId, type CSSProperties } from "react";

// Bridal Brunch — an Amalfi lemon garden: a striped scalloped awning, lemon branches with orange blossom,
// a brunch table on a majolica-tiled cloth, and lemons that tumble in. Hand-drawn SVG; coordinates rounded.

const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");

function LemonDefs({ u }: { u: string }) {
  return (
    <>
      <radialGradient id={`l${u}`} cx=".38" cy=".32" r=".75"><stop offset="0" stopColor="#fff6b8" /><stop offset=".45" stopColor="#f7d33c" /><stop offset="1" stopColor="#d99a12" /></radialGradient>
      <linearGradient id={`lf${u}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7fae57" /><stop offset="1" stopColor="#3f6b2e" /></linearGradient>
    </>
  );
}

/** One lemon (centred at 0,0, ~36×26). */
export function Lemon({ x = 0, y = 0, r = 0, s = 1, u }: { x?: number; y?: number; r?: number; s?: number; u: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M-19 0c0-9 8-14 19-14s19 5 19 14-8 14-19 14-19-5-19-14z" fill={`url(#l${u})`} />
      <path d="M-19 0c-3-1-4-3-3-4 2 0 3 1 3 4zM19 0c3-1 4-3 3-4-2 0-3 1-3 4z" fill="#e0a418" />
      <ellipse cx="-6" cy="-6" rx="6" ry="2.4" fill="#fff" opacity=".45" />
    </g>
  );
}

function Leaf({ x, y, r, s = 1, u }: { x: number; y: number; r: number; s?: number; u: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 0c8-10 26-12 40-2-12 10-30 10-40 2z" fill={`url(#lf${u})`} />
      <path d="M2 0c12-2 24-2 36-2" stroke="#2f5222" strokeWidth=".8" fill="none" opacity=".6" />
    </g>
  );
}

function Blossom({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-6" rx="3.6" ry="6.2" transform={`rotate(${a})`} fill="#fffdf5" stroke="#e9dcc0" strokeWidth=".5" />)}
      <circle r="2.6" fill="#f2c230" />
      {[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx="0" cy="-3.4" r=".7" fill="#c98a12" transform={`rotate(${a})`} />)}
    </g>
  );
}

/** A hanging lemon branch with leaves, three lemons and orange blossom. viewBox 320×260 (hangs from the top-left). */
export function LemonBranch({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const u = useUid();
  return (
    <svg viewBox="0 0 320 260" className={className} style={style} aria-hidden overflow="visible">
      <defs><LemonDefs u={u} /></defs>
      <path d="M-10 10C60 20 120 50 170 100s90 90 140 110" stroke="#6b4a2a" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M90 40c10 30 6 60-6 84M200 132c-10 20-10 44 0 64" stroke="#6b4a2a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      {[[20, 14, 20], [50, 22, -30], [70, 30, 30], [110, 52, -20], [130, 66, 40], [150, 82, -40], [180, 106, 30], [220, 140, -20], [250, 160, 40], [280, 186, -10], [90, 70, 110], [86, 98, 70], [200, 160, 100], [210, 186, 70], [40, 30, 140], [160, 70, -80]].map(([x, y, r], i) => <Leaf key={i} x={x} y={y} r={r} s={i % 3 ? 1 : 1.2} u={u} />)}
      <Lemon x={86} y={140} r={80} s={1.25} u={u} />
      <Lemon x={202} y={214} r={95} s={1.35} u={u} />
      <Lemon x={300} y={226} r={70} s={1.1} u={u} />
      <Blossom x={60} y={44} s={1.2} /><Blossom x={140} y={60} /><Blossom x={174} y={88} s={1.1} /><Blossom x={240} y={146} s={.9} /><Blossom x={118} y={104} s={.8} />
    </svg>
  );
}

/** The brunch table: cake stand, pitcher of orange juice, bowl of lemons, mimosas, blossom vase, tiled cloth. viewBox 640×300. */
export function BrunchTable({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const u = useUid();
  const tiles = Array.from({ length: 16 }, (_, i) => 20 + i * 38);
  return (
    <svg viewBox="0 0 640 300" className={className} style={style} aria-hidden overflow="visible">
      <defs>
        <LemonDefs u={u} />
        <linearGradient id={`oj${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb347" /><stop offset="1" stopColor="#f08a1c" /></linearGradient>
        <linearGradient id={`gl${u}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffffff" stopOpacity=".5" /><stop offset=".5" stopColor="#ffffff" stopOpacity=".1" /><stop offset="1" stopColor="#ffffff" stopOpacity=".45" /></linearGradient>
        <linearGradient id={`cl${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffdf7" /><stop offset="1" stopColor="#f3ead6" /></linearGradient>
      </defs>
      {/* cloth */}
      <path d="M0 196H640V300H0z" fill={`url(#cl${u})`} />
      <path d="M0 196H640" stroke="#d9c9a6" strokeWidth="2" />
      {tiles.map((x) => (
        <g key={x} transform={`translate(${x} 250)`}>
          <rect x="-17" y="-17" width="34" height="34" fill="#fffaf0" stroke="var(--t-accent)" strokeWidth="1.2" />
          <path d="M0-14C6-6 6 6 0 14-6 6-6-6 0-14zM-14 0C-6-6 6-6 14 0 6 6-6 6-14 0z" fill="var(--t-accent)" opacity=".85" />
          <circle r="4" fill="#f2c230" />
          {[[-17, -17], [17, -17], [-17, 17], [17, 17]].map(([a, b], i) => <path key={i} d={`M${a} ${b}l${a > 0 ? -6 : 6} 0 0 ${b > 0 ? -6 : 6}z`} fill="#f2c230" />)}
        </g>
      ))}
      <path d="M0 230H640M0 270H640" stroke="var(--t-accent)" strokeWidth="1.4" opacity=".7" />
      {/* cake stand + lemon drizzle cake */}
      <g transform="translate(320 0)">
        <path d="M-70 150h140l-8 8h-124z" fill="#fffaf0" stroke="#d9c9a6" strokeWidth="1.2" />
        <path d="M-6 158h12l6 36h-24z" fill="#fffaf0" stroke="#d9c9a6" strokeWidth="1.2" />
        <path d="M-56 104h112v46h-112z" fill="#fbe7a8" stroke="#e0b74a" strokeWidth="1" />
        <path d="M-56 104h112v10c-8 8-12-2-20 6s-12-4-20 4-12-2-20 6-14-4-20 4-14-2-20 4-12-6-12-6z" fill="#fffdf7" />
        <path d="M-56 126h112" stroke="#e0b74a" strokeWidth="1" opacity=".6" />
        <Lemon x={-18} y={98} r={-10} s={.7} u={u} />
        <Blossom x={10} y={96} s={1.1} /><Blossom x={28} y={100} s={.8} />
        <path d="M4 100c8-4 16-4 24 2" stroke="#4d7a3a" strokeWidth="1.4" fill="none" />
      </g>
      {/* pitcher of orange juice */}
      <g transform="translate(150 0)">
        <path d="M-30 84h52l-4 108h-44z" fill={`url(#oj${u})`} opacity=".92" />
        <path d="M-34 74h60l-4 120h-52z" fill={`url(#gl${u})`} stroke="#c9b48c" strokeWidth="1.4" />
        <path d="M-34 74c-8-2-14 2-12 8l10 4" fill="none" stroke="#c9b48c" strokeWidth="1.4" />
        <path d="M26 96c18 0 18 40 0 44" fill="none" stroke="#c9b48c" strokeWidth="4" />
        <circle cx="-6" cy="120" r="9" fill="#ffd27a" stroke="#f6a23b" strokeWidth="1" opacity=".9" />
      </g>
      {/* mimosas */}
      {[[230, -6], [410, 6]].map(([x, r]) => (
        <g key={x} transform={`translate(${x} 0) rotate(${r} 0 194)`}>
          <path d="M-18 120h36c0 18-8 28-18 28s-18-10-18-28z" fill="#ffc861" opacity=".9" />
          <path d="M-20 114h40c0 26-9 36-20 36s-20-10-20-36z" fill={`url(#gl${u})`} stroke="#c9b48c" strokeWidth="1.2" />
          <path d="M0 150v38M-14 192h28" stroke="#c9b48c" strokeWidth="2" />
          {[[-6, 132], [4, 126], [8, 138]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="1.4" fill="#fff" className="eubb-bub" style={{ animationDelay: `${i * 0.5}s` }} />)}
        </g>
      ))}
      {/* bowl of lemons */}
      <g transform="translate(500 0)">
        <Lemon x={-24} y={150} r={-14} u={u} /><Lemon x={20} y={146} r={12} u={u} /><Lemon x={-2} y={134} r={-4} u={u} />
        <Leaf x={22} y={130} r={-40} u={u} /><Leaf x={-30} y={136} r={200} s={.9} u={u} />
        <path d="M-54 156h108c-6 26-26 38-54 38s-48-12-54-38z" fill="var(--t-accent)" />
        <path d="M-54 156h108" stroke="#fffaf0" strokeWidth="2" />
        <path d="M-40 170c10 6 20 6 28 0M8 170c10 6 20 6 28 0" stroke="#fffaf0" strokeWidth="1.6" fill="none" />
      </g>
      {/* blossom vase */}
      <g transform="translate(70 0)">
        <path d="M-12 150h24l-4 44h-16z" fill="#fffaf0" stroke="var(--t-accent)" strokeWidth="1.4" />
        <path d="M-6 150c-6-20-14-30-22-36M0 150c0-24 2-40 6-52M6 150c8-18 16-26 24-30" stroke="#4d7a3a" strokeWidth="1.6" fill="none" />
        <Blossom x={-28} y={112} /><Blossom x={6} y={96} s={1.2} /><Blossom x={30} y={118} />
        <Leaf x={-14} y={128} r={200} s={.6} u={u} /><Leaf x={14} y={124} r={-30} s={.6} u={u} />
      </g>
    </svg>
  );
}

/** A single majolica tile (blue quatrefoil with a lemon heart). viewBox 40×40. */
export function Tile({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" className={className} style={style} aria-hidden>
      <rect x="1" y="1" width="38" height="38" fill="#fffaf0" stroke="var(--t-accent)" strokeWidth="1.4" />
      <path d="M20 4C27 12 27 28 20 36 13 28 13 12 20 4zM4 20C12 13 28 13 36 20 28 27 12 27 4 20z" fill="var(--t-accent)" opacity=".85" />
      <circle cx="20" cy="20" r="5" fill="#f2c230" />
    </svg>
  );
}

/** A tumbling lemon (for the opening). */
export function FallingLemon({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const u = useUid();
  return (
    <svg viewBox="-30 -30 60 60" className={className} style={style} aria-hidden overflow="visible">
      <defs><LemonDefs u={u} /></defs>
      <Leaf x={8} y={-10} r={-50} s={.6} u={u} />
      <Lemon u={u} s={1.2} />
    </svg>
  );
}

/** Wavy hand-drawn divider with a blossom. viewBox 180×24. */
export function Squiggle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 24" className={className} aria-hidden>
      <path d="M4 12c10-8 20-8 30 0s20 8 30 0 14-6 16-2M176 12c-10-8-20-8-30 0s-20 8-30 0-14-6-16-2" stroke="var(--t-accent)" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <Blossom x={90} y={12} s={1.1} />
    </svg>
  );
}

export const BB_CSS = `
.eubb-root{background-color:#fff8ec;background-image:radial-gradient(70% 50% at 50% 30%,rgba(255,236,170,.45),transparent 70%),radial-gradient(50% 40% at 100% 100%,rgba(42,94,168,.07),transparent 70%)}
.eubb-ink{color:var(--t-accent)}
.eubb-awning{position:absolute;left:0;right:0;top:0;height:var(--aw,110px);transform-origin:50% 0;background:repeating-linear-gradient(90deg,#f2c230 0 var(--st,44px),#fffaf0 var(--st,44px) calc(var(--st,44px) * 2));-webkit-mask:radial-gradient(circle calc(var(--st,44px) / 2) at 50% 0,#000 98%,transparent) 0 100%/var(--st,44px) calc(var(--st,44px) / 2) repeat-x,linear-gradient(#000,#000) 0 0/100% calc(100% - var(--st,44px) / 2 + 1px) no-repeat;mask:radial-gradient(circle calc(var(--st,44px) / 2) at 50% 0,#000 98%,transparent) 0 100%/var(--st,44px) calc(var(--st,44px) / 2) repeat-x,linear-gradient(#000,#000) 0 0/100% calc(100% - var(--st,44px) / 2 + 1px) no-repeat;filter:drop-shadow(0 10px 8px rgba(120,80,10,.18))}
.eubb-awning::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.08),transparent 30%,rgba(255,255,255,.18) 60%,rgba(0,0,0,.06))}
.eubb-unroll{animation:eubbUnroll 1.2s cubic-bezier(.3,1.3,.5,1) both;animation-delay:calc(var(--hd,0s) + var(--d,0s))}
@keyframes eubbUnroll{from{transform:scaleY(0)}to{transform:scaleY(1)}}
.eubb-swing{transform-origin:0 0;animation:eubbSwing 7s ease-in-out infinite}
.eubb-swing-r{transform-origin:100% 0}
@keyframes eubbSwing{0%,100%{transform:rotate(0)}50%{transform:rotate(1.6deg)}}
.eubb-bub{animation:eubbBub 3s ease-in infinite}
@keyframes eubbBub{0%{transform:translateY(0);opacity:0}30%{opacity:.9}100%{transform:translateY(-18px);opacity:0}}
.eubb-tile{background:#fffdf7;border:1.5px solid var(--t-accent);border-radius:18px;box-shadow:6px 6px 0 #f2c230}
.eubb-band{background-color:#fdf1d8;background-image:radial-gradient(circle at 10px 10px,rgba(242,194,48,.35) 2px,transparent 2.5px);background-size:28px 28px}
.eubb-ostripes{position:absolute;inset:0;background:repeating-linear-gradient(90deg,#f2c230 0 60px,#fffaf0 60px 120px);animation:eubbRollUp 1.1s cubic-bezier(.7,0,.3,1) 1.05s forwards}
.eubb-ostripes::after{content:"";position:absolute;left:0;right:0;bottom:-30px;height:30px;background:inherit;-webkit-mask:radial-gradient(circle 30px at 50% 0,#000 98%,transparent) 0 0/60px 30px repeat-x;mask:radial-gradient(circle 30px at 50% 0,#000 98%,transparent) 0 0/60px 30px repeat-x}
@keyframes eubbRollUp{to{transform:translateY(-112%)}}
.eubb-medal{position:absolute;left:50%;top:46%;width:min(46vw,200px);transform:translate(-50%,-50%);animation:eubbMedal 1.1s ease .1s both}
@keyframes eubbMedal{0%{opacity:0;transform:translate(-50%,-50%) scale(.6) rotate(-20deg)}35%{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(0)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-70%) scale(.9)}}
.eubb-fall{position:absolute;top:-12%;width:min(16vw,80px);animation:eubbFall 1.9s cubic-bezier(.45,0,.7,1) both}
@keyframes eubbFall{0%{transform:translateY(0) rotate(0)}100%{transform:translateY(125vh) rotate(var(--rot,360deg))}}
@media (prefers-reduced-motion: reduce){.eubb-unroll,.eubb-swing,.eubb-bub{animation:none!important}}
`;
