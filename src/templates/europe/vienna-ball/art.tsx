import { useId, type CSSProperties } from "react";

// Vienna Ball — a crystal chandelier, gilded ballroom arches, a waltzing couple on a mirror-polished floor and
// black velvet curtains. Hand-drawn SVG; trig coordinates are rounded so server and client markup match.

const r1 = (n: number) => Math.round(n * 10) / 10;
const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");

function Gold({ u }: { u: string }) {
  return (
    <linearGradient id={`g${u}`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#7d5f2a" /><stop offset=".3" stopColor="#f0d79a" /><stop offset=".55" stopColor="#a88340" /><stop offset=".8" stopColor="#f5e2b0" /><stop offset="1" stopColor="#7d5f2a" />
    </linearGradient>
  );
}

/** Points along a quadratic swag from (x0,y) to (x1,y) sagging by `sag`. */
function swag(x0: number, x1: number, y: number, sag: number, n: number) {
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / (n + 1);
    return { x: r1(x0 + (x1 - x0) * t), y: r1(y + 4 * sag * t * (1 - t)) };
  });
}

/** Crystal chandelier. viewBox 400×330. `lit` adds per-crystal light-up animation (class euvb-drop). */
export function Chandelier({ className = "", style, lit = false }: { className?: string; style?: CSSProperties; lit?: boolean }) {
  const u = useUid();
  const cx = 200;
  const arms = [-150, -100, -50, 50, 100, 150];
  const upper = [-90, -45, 0, 45, 90];
  let k = 0;
  const drop = (x: number, y: number, s = 1) => {
    const i = k++;
    return (
      <g key={`d${i}`} className={lit ? "euvb-drop" : undefined} style={lit ? ({ "--i": i } as CSSProperties) : undefined}>
        <path d={`M${x} ${y}l${r1(3.2 * s)} ${r1(6 * s)}-${r1(3.2 * s)} ${r1(8 * s)}-${r1(3.2 * s)}-${r1(8 * s)}z`} fill={`url(#c${u})`} stroke="#fff6dc" strokeWidth=".4" />
      </g>
    );
  };
  return (
    <svg viewBox="0 0 400 330" className={className} style={style} aria-hidden overflow="visible">
      <defs>
        <Gold u={u} />
        <linearGradient id={`c${u}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset=".5" stopColor="#f6e9c8" /><stop offset="1" stopColor="#c9a45c" /></linearGradient>
        <radialGradient id={`h${u}`} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffe6a8" stopOpacity=".55" /><stop offset=".45" stopColor="#d6b36a" stopOpacity=".16" /><stop offset="1" stopColor="#d6b36a" stopOpacity="0" /></radialGradient>
        <radialGradient id={`f${u}`} cx=".5" cy=".6" r=".5"><stop offset="0" stopColor="#fff" /><stop offset=".4" stopColor="#ffe08a" /><stop offset="1" stopColor="#ffb340" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse className={lit ? "euvb-halo" : undefined} cx={cx} cy="190" rx="200" ry="150" fill={`url(#h${u})`} />
      {/* chain + canopy */}
      <path d={`M${cx} 0v52`} stroke={`url(#g${u})`} strokeWidth="2" strokeDasharray="5 3" />
      <path d={`M${cx - 18} 6h36l-6 8h-24z`} fill={`url(#g${u})`} />
      {/* stem */}
      <path d={`M${cx} 52c-8 12-8 22 0 30 8-8 8-18 0-30zM${cx - 5} 82h10l-3 70h-4zM${cx} 150c-14 8-14 26 0 34 14-8 14-26 0-34z`} fill={`url(#g${u})`} />
      {/* upper tier */}
      {upper.map((a) => {
        const x = cx + a;
        return <path key={`u${a}`} d={`M${cx} 112C${cx + a * 0.3} 128 ${r1(x - a * 0.05)} 128 ${x} 104`} fill="none" stroke={`url(#g${u})`} strokeWidth="2.4" />;
      })}
      {upper.map((a) => {
        const x = cx + a;
        return (
          <g key={`uc${a}`}>
            <path d={`M${x - 6} 104h12l-3 5h-6z`} fill={`url(#g${u})`} />
            <rect x={x - 2.5} y="88" width="5" height="16" rx="1.5" fill="#fbf3e2" />
            <ellipse className={lit ? "euvb-flame" : undefined} cx={x} cy="82" rx="7" ry="10" fill={`url(#f${u})`} />
          </g>
        );
      })}
      {/* lower tier arms */}
      {arms.map((a) => {
        const x = cx + a;
        return <path key={`a${a}`} d={`M${cx} 170C${r1(cx + a * 0.4)} 210 ${r1(x - a * 0.12)} 214 ${x} 178`} fill="none" stroke={`url(#g${u})`} strokeWidth="2.8" />;
      })}
      {arms.map((a) => {
        const x = cx + a;
        return (
          <g key={`ac${a}`}>
            <path d={`M${x - 8} 178h16l-4 6h-8z`} fill={`url(#g${u})`} />
            <rect x={x - 3} y="158" width="6" height="20" rx="2" fill="#fbf3e2" />
            <ellipse className={lit ? "euvb-flame" : undefined} cx={x} cy="151" rx="8" ry="12" fill={`url(#f${u})`} />
          </g>
        );
      })}
      {/* crystal swags */}
      {[[-150, -100], [-100, -50], [-50, 50], [50, 100], [100, 150]].map(([a, b]) =>
        swag(cx + a, cx + b, 186, a === -50 ? 46 : 24, a === -50 ? 9 : 5).map((p) => <circle key={`s${a}${p.x}`} cx={p.x} cy={p.y} r="1.6" fill="#f6e9c8" />),
      )}
      {[[-150, -100], [-100, -50], [-50, 50], [50, 100], [100, 150]].flatMap(([a, b]) => swag(cx + a, cx + b, 186, a === -50 ? 46 : 24, 2).map((p) => drop(p.x, p.y + 2, 1.1)))}
      {arms.map((a) => drop(cx + a, 186, 1.6))}
      {upper.map((a) => drop(cx + a, 110, 1.1))}
      {/* central cascade */}
      {[0, 1, 2, 3, 4].map((i) => drop(cx, 196 + i * 18, 1.6 - i * 0.12))}
      {[-1, 1].flatMap((s) => [0, 1, 2].map((i) => drop(cx + s * (16 + i * 4), 196 + i * 16, 1.2)))}
      <circle cx={cx} cy="300" r="5" fill={`url(#c${u})`} stroke="#fff6dc" strokeWidth=".5" />
    </svg>
  );
}

/** Gilded ballroom arcade (five arched windows + pilasters). viewBox 1200×600, anchored to the bottom. */
export function Arcade({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const u = useUid();
  const xs = [0, 240, 480, 720, 960];
  return (
    <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className={className} style={style} aria-hidden>
      <defs>
        <Gold u={u} />
        <linearGradient id={`w${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d1a22" /><stop offset="1" stopColor="#0e0d10" /></linearGradient>
      </defs>
      {xs.map((x, i) => (
        <g key={x} opacity={i === 2 ? 0.35 : 0.75}>
          <path d={`M${x + 20} 600V230A100 100 0 0 1 ${x + 220} 230V600`} fill={`url(#w${u})`} stroke={`url(#g${u})`} strokeWidth="2" />
          <path d={`M${x + 34} 600V234A86 86 0 0 1 ${x + 206} 234V600`} fill="none" stroke={`url(#g${u})`} strokeWidth=".8" />
          <path d={`M${x + 120} 148V600M${x + 34} 330H${x + 206}M${x + 34} 460H${x + 206}`} stroke="#c9a45c" strokeOpacity=".25" strokeWidth="1" />
          <path d={`M${x + 108} 136l12-14 12 14-12 10z`} fill={`url(#g${u})`} />
        </g>
      ))}
      {[0, 240, 480, 720, 960, 1200].map((x) => (
        <g key={`p${x}`} opacity=".7">
          <rect x={x - 12} y="170" width="24" height="430" fill="#131116" stroke={`url(#g${u})`} strokeWidth="1" />
          <path d={`M${x - 18} 170h36l-4-10h-28z`} fill={`url(#g${u})`} />
        </g>
      ))}
      <path d="M0 120H1200" stroke={`url(#g${u})`} strokeWidth="2" opacity=".6" />
      <path d="M0 132H1200" stroke={`url(#g${u})`} strokeWidth=".7" opacity=".5" />
    </svg>
  );
}

/** A waltzing couple in silhouette (tailcoat + ball gown). viewBox 220×280. */
export function Waltz({ className = "", style, fill }: { className?: string; style?: CSSProperties; fill?: string }) {
  const u = useUid();
  const f = fill ?? `url(#g${u})`;
  return (
    <svg viewBox="0 0 220 280" className={className} style={style} aria-hidden overflow="visible">
      <defs><Gold u={u} /></defs>
      <g fill={f}>
        {/* gentleman */}
        <circle cx="128" cy="40" r="12" />
        <path d="M120 52c-6 3-12 10-14 22l-4 40c0 6 4 8 8 6l6-30 6 52-4 60-4 66h12l10-64 6 64h12l-4-68-2-60 6-50c6 10 10 20 18 24l4-6c-8-10-12-26-18-36-3-10-11-18-21-20z" />
        <path d="M151 70c10-14 24-26 34-34l3 4c-10 10-22 24-31 37z" />
        {/* lady */}
        <circle cx="92" cy="58" r="10.5" />
        <path d="M84 50c-6-4-8-12-2-16 5 2 6 8 2 16z" />
        <path d="M86 70c-8 4-12 12-12 22l2 30c-14 24-34 70-46 150h168c-10-34-24-60-44-84-14-16-22-34-26-56l-2-30c4 2 10 4 16 2l-2-6c-10 0-18-6-24-12-8 6-20 8-30 14z" />
        <path d="M80 80c-12-8-26-12-40-12l-2 5c14 2 28 6 38 14z" />
        <path d="M36 66c-3-3-2-7 2-7s5 4 2 7z" />
      </g>
      <path d="M66 156c16 22 36 36 70 42M54 196c26 22 58 32 100 30M40 240c36 20 80 24 136 16" fill="none" stroke="#0e0d10" strokeOpacity=".35" strokeWidth="1.4" />
    </svg>
  );
}

/** Polished parquet floor in perspective with the chandelier's reflection. viewBox 1200×200. */
export function Floor({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const u = useUid();
  return (
    <svg viewBox="0 0 1200 200" preserveAspectRatio="none" className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id={`fl${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1612" /><stop offset="1" stopColor="#0b0a0c" /></linearGradient>
        <radialGradient id={`rf${u}`} cx=".5" cy=".2" r=".6"><stop offset="0" stopColor="#e9c983" stopOpacity=".32" /><stop offset="1" stopColor="#e9c983" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1200" height="200" fill={`url(#fl${u})`} />
      {Array.from({ length: 25 }, (_, i) => { const x = i * 50; return <path key={i} d={`M600 -40L${r1(600 + (x - 600) * 3.2)} 200`} stroke="#c9a45c" strokeOpacity=".14" strokeWidth="1" />; })}
      {[18, 44, 80, 128, 190].map((y) => <path key={y} d={`M0 ${y}H1200`} stroke="#c9a45c" strokeOpacity=".12" strokeWidth="1" />)}
      <ellipse cx="600" cy="40" rx="520" ry="120" fill={`url(#rf${u})`} />
      <path d="M0 1H1200" stroke="#c9a45c" strokeOpacity=".55" strokeWidth="1.5" />
    </svg>
  );
}

/** Velvet curtain (one side). Pure CSS folds; the gold fringe hems the bottom. */
export function Curtain({ side }: { side: "l" | "r" }) {
  return (
    <div className={`euvb-curtain euvb-curtain-${side}`}>
      <div className="euvb-fringe" />
      <div className={`euvb-tie euvb-tie-${side}`} />
    </div>
  );
}

/** Gold scroll divider. viewBox 200×24. */
export function Flourish({ className = "" }: { className?: string }) {
  const u = useUid();
  return (
    <svg viewBox="0 0 200 24" className={className} aria-hidden>
      <defs><Gold u={u} /></defs>
      <g fill="none" stroke={`url(#g${u})`} strokeWidth="1.2" strokeLinecap="round">
        <path d="M4 12h60c10 0 14-8 8-10s-8 6 0 8M196 12h-60c-10 0-14-8-8-10s8 6 0 8" />
        <path d="M84 12c6-8 12-8 16 0 4-8 10-8 16 0-6 8-12 8-16 0-4 8-10 8-16 0z" />
      </g>
      <circle cx="100" cy="12" r="2.2" fill="var(--t-accent)" />
    </svg>
  );
}

/** Corner bracket for black-and-gold cards. viewBox 60×60 (top-left). */
export function Bracket({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const u = useUid();
  return (
    <svg viewBox="0 0 60 60" className={className} style={style} aria-hidden fill="none">
      <defs><Gold u={u} /></defs>
      <path d="M2 40V8q0-6 6-6h32" stroke={`url(#g${u})`} strokeWidth="1.6" />
      <path d="M8 34V14q0-6 6-6h20" stroke={`url(#g${u})`} strokeWidth=".8" />
      <path d="M14 14l6 6M20 14c4 0 6 2 6 6" stroke={`url(#g${u})`} strokeWidth="1" />
      <circle cx="14" cy="14" r="2.4" fill={`url(#g${u})`} />
    </svg>
  );
}

export const VB_CSS = `
.euvb-root{background-color:#0e0d10;background-image:radial-gradient(70% 50% at 50% 0%,rgba(214,179,106,.16),transparent 70%),radial-gradient(60% 40% at 50% 100%,rgba(120,20,40,.18),transparent 70%)}
.euvb-foil{background:linear-gradient(100deg,#9a7637 0%,#f3dca2 25%,#b48d45 48%,#fbeac0 70%,#9a7637 100%);background-size:240% 100%;-webkit-background-clip:text;background-clip:text;color:transparent}
.euvb-shine{animation:euvbShine 8s ease-in-out infinite}
@keyframes euvbShine{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
.euvb-tile{background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,.015));border:1px solid rgba(214,179,106,.55);box-shadow:inset 0 0 0 5px #0e0d10,inset 0 0 0 6px rgba(214,179,106,.25)}
.euvb-band{background:#141216;box-shadow:inset 0 1px 0 rgba(214,179,106,.35),inset 0 -1px 0 rgba(214,179,106,.35)}
.euvb-drop{animation:euvbLight .5s ease both;animation-delay:calc(var(--hd,0s) + .25s + var(--i) * .045s)}
@keyframes euvbLight{0%{opacity:.15;filter:none}60%{opacity:1;filter:drop-shadow(0 0 6px #fff3c4)}100%{opacity:1;filter:drop-shadow(0 0 2px #fff3c4)}}
.euvb-flame{transform-box:fill-box;transform-origin:50% 90%;animation:euvbFlicker 2.6s ease-in-out infinite,euvbIgnite .8s ease both;animation-delay:0s,calc(var(--hd,0s) + .2s)}
@keyframes euvbFlicker{0%,100%{transform:scale(1)}40%{transform:scale(.9,1.08)}70%{transform:scale(1.06,.94)}}
@keyframes euvbIgnite{from{opacity:0}to{opacity:1}}
.euvb-halo{animation:euvbHalo 1.8s ease both;animation-delay:calc(var(--hd,0s) + .3s)}
@keyframes euvbHalo{from{opacity:0}to{opacity:1}}
.euvb-sway{transform-origin:50% 0;animation:euvbSway 9s ease-in-out infinite}
@keyframes euvbSway{0%,100%{transform:rotate(-.5deg)}50%{transform:rotate(.5deg)}}
.euvb-spin{transform-origin:50% 100%;animation:euvbWaltz 6s ease-in-out infinite}
@keyframes euvbWaltz{0%,100%{transform:rotate(-2deg) translateX(-4px)}50%{transform:rotate(2deg) translateX(4px)}}
.euvb-curtain{position:absolute;top:0;bottom:0;width:51%;background:repeating-linear-gradient(90deg,#1a0a10 0,#3b1220 22px,#5a1b2e 36px,#2a0c16 52px,#14070c 64px);box-shadow:inset 0 -40px 60px rgba(0,0,0,.6)}
.euvb-curtain-l{left:0;transform-origin:0 0;animation:euvbCurtL 1.9s cubic-bezier(.7,0,.25,1) .9s forwards}
.euvb-curtain-r{right:0;transform-origin:100% 0;animation:euvbCurtR 1.9s cubic-bezier(.7,0,.25,1) .9s forwards}
@keyframes euvbCurtL{to{transform:translateX(-100%) skewX(6deg) scaleX(.6)}}
@keyframes euvbCurtR{to{transform:translateX(100%) skewX(-6deg) scaleX(.6)}}
.euvb-fringe{position:absolute;left:0;right:0;bottom:0;height:26px;background:repeating-linear-gradient(90deg,#d6b36a 0 2px,transparent 2px 6px),linear-gradient(#b48d45,#6e5223);-webkit-mask:linear-gradient(#000 30%,rgba(0,0,0,.6));mask:linear-gradient(#000 30%,rgba(0,0,0,.6))}
.euvb-tie{position:absolute;top:58%;width:90px;height:14px;border-radius:7px;background:linear-gradient(90deg,#7d5f2a,#f0d79a,#7d5f2a)}
.euvb-tie-l{right:-10px}.euvb-tie-r{left:-10px}
.euvb-pelmet{position:absolute;left:0;right:0;top:0;height:84px;background:radial-gradient(ellipse 62px 50px at 50% 0,#5a1b2e 96%,#c9a45c 97%,#c9a45c 99%,transparent 100%) 0 18px/124px 66px repeat-x,linear-gradient(180deg,#3b1220,#2a0c16) 0 0/100% 26px no-repeat;animation:euvbGone .8s ease 2.4s forwards}
@keyframes euvbGone{to{transform:translateY(-110%)}}
@media (prefers-reduced-motion: reduce){.euvb-shine,.euvb-drop,.euvb-flame,.euvb-halo,.euvb-sway,.euvb-spin{animation:none!important}}
`;
