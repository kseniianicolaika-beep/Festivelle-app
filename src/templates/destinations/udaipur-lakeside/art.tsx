// Udaipur Lakeside — a carved ivory jharokha with a cusped arch looks out over a lake at dusk: a white palace with
// domes and chhatris floats on rose-gold water, the Aravalli hills behind, lamps along the ghat steps below.
// Opening (CSS-first): the jharokha settles in, the dusk deepens, the palace's reflection starts to ripple and the
// ghat lamps light one by one from left to right.

export const UL = { ivory: "#fbf4ee", rose: "#b8506a", ink: "#4a2232", muted: "#957480", gold: "#c59a55", blush: "#f3dcdc" };

export const UL_VARS = { "--t-bg": UL.ivory, "--t-surface": "#fffaf6", "--t-ink": UL.ink, "--t-muted": UL.muted, "--t-accent": UL.rose, "--t-gold": UL.gold };

const r2 = (n: number) => Math.round(n * 100) / 100;

const jaaliSvg = `<svg xmlns='http://www.w3.org/2000/svg' width='36' height='36' viewBox='0 0 36 36'><g fill='none' stroke='#b8506a' stroke-opacity='.13' stroke-width='1'><path d='M18 2 L22 14 L34 18 L22 22 L18 34 L14 22 L2 18 L14 14Z'/><circle cx='18' cy='18' r='4'/><path d='M0 0 L6 6 M36 0 L30 6 M0 36 L6 30 M36 36 L30 30'/></g></svg>`;
/** Faint jaali lattice as a repeating background. */
export const JAALI = `url("data:image/svg+xml,${encodeURIComponent(jaaliSvg)}")`;

export const UL_CSS = `
.ul-paper{background-color:var(--t-bg);background-image:${JAALI},radial-gradient(110% 70% at 50% 0%,#f8e4e1 0%,transparent 60%);background-size:36px 36px,100% 100%}
.ul-live .ul-win,.ul-site .ul-win{animation:ulWin 1.6s cubic-bezier(.16,1,.3,1) both}
.ul-live .ul-dusk,.ul-site .ul-dusk{animation:ulDusk 3.6s ease-out .4s both}
.ul-live .ul-wave,.ul-site .ul-wave{animation:ulWave 4.5s ease-in-out 1s infinite alternate}
.ul-live .ul-rip,.ul-site .ul-rip{animation:ulRip 3s ease-in-out infinite alternate}
.ul-live .ul-lamp,.ul-site .ul-lamp{animation:ulLamp .6s ease-out both}
.ul-live .ul-flk,.ul-site .ul-flk{animation:ulFlk 1.8s ease-in-out infinite alternate}
.ul-live .ul-glow,.ul-site .ul-glow{animation:ulDusk 2.4s ease-out 1.2s both}
.ul-live .ul-up,.ul-site .ul-up{animation:ulUp 1.3s cubic-bezier(.2,.7,.2,1) both}
.ul-wave{transform-box:fill-box;transform-origin:50% 0}
.ul-flk{transform-box:fill-box;transform-origin:50% 100%}
@keyframes ulWin{from{opacity:0;transform:translateY(16px) scale(.97)}}
@keyframes ulDusk{from{opacity:0}}
@keyframes ulWave{from{transform:scaleY(1) skewX(0deg)}to{transform:scaleY(1.04) skewX(-1.5deg)}}
@keyframes ulRip{from{transform:translateX(-3px);opacity:.35}to{transform:translateX(3px);opacity:.8}}
@keyframes ulLamp{from{opacity:0}}
@keyframes ulFlk{from{transform:scale(.88)}to{transform:scale(1.08)}}
@keyframes ulUp{from{opacity:0;transform:translateY(14px)}}
`;

/** Cusped (multifoil) pointed arch from (x0,yS) to (x1,yS), apex ≈ y=apex. Returns the path of the opening. */
function cuspedArch(x0: number, x1: number, yS: number, bottom: number, lobes = 5) {
  const w = x1 - x0;
  const R = w * 0.82; // pointed arch radius
  const cxL = x0 + R; // centre of the left-side circle
  const xm = (x0 + x1) / 2;
  const thEnd = Math.acos((xm - cxL) / R); // angle at the apex
  const pts: [number, number][] = [];
  for (let k = 0; k <= lobes; k++) {
    const th = Math.PI - ((Math.PI - thEnd) * k) / lobes;
    pts.push([r2(cxL + R * Math.cos(th)), r2(yS - R * Math.sin(th))]);
  }
  const right = pts.slice(0, -1).reverse().map(([x, y]) => [r2(2 * xm - x), y] as [number, number]);
  const seg = (a: [number, number], b: [number, number]) => {
    const ch = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return `A${r2(ch * 0.56)} ${r2(ch * 0.56)} 0 0 0 ${b[0]} ${b[1]}`;
  };
  let d = `M${x0} ${bottom} V${yS}`;
  for (let k = 1; k < pts.length; k++) d += ` ${seg(pts[k - 1], pts[k])}`;
  let prev = pts[pts.length - 1];
  for (const p of right) { d += ` ${seg(prev, p)}`; prev = p; }
  d += ` ${seg(prev, [x1, yS])} V${bottom} Z`;
  return d;
}

function Palace({ glow = true }: { glow?: boolean }) {
  const white = "#fffaf6", shade = "#ead9df", win = glow ? "#ffd9a0" : "#d9c3cd";
  const chhatri = (x: number, y: number, s: number) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-8 0 Q-8 -10 0 -12 Q8 -10 8 0Z" fill={white} />
      <path d="M0 -12 V-16" stroke={white} strokeWidth="1.2" />
      <rect x="-9" y="0" width="18" height="2" fill={shade} />
      <rect x="-7" y="2" width="2" height="8" fill={white} />
      <rect x="5" y="2" width="2" height="8" fill={white} />
      <rect x="-9" y="10" width="18" height="1.6" fill={white} />
    </g>
  );
  return (
    <g>
      {/* lower terrace wall */}
      <rect x="54" y="128" width="92" height="22" fill={white} />
      <rect x="54" y="128" width="92" height="2" fill={shade} />
      {Array.from({ length: 9 }, (_, k) => <path key={k} d={`M${59 + k * 10} 147 v-9 q3 -4 6 0 v9z`} fill={win} />)}
      {/* upper storey */}
      <rect x="66" y="108" width="68" height="20" fill={white} />
      <rect x="64" y="106" width="72" height="2.4" fill={shade} />
      {Array.from({ length: 6 }, (_, k) => <path key={k} d={`M${71 + k * 10.6} 125 v-8 q2.6 -4 5.2 0 v8z`} fill={win} />)}
      {/* central dome */}
      <rect x="88" y="96" width="24" height="10" fill={white} />
      <path d="M86 96 Q86 78 100 74 Q114 78 114 96Z" fill={white} />
      <path d="M100 74 V66" stroke={white} strokeWidth="1.6" />
      <circle cx="100" cy="65" r="1.6" fill={white} />
      <path d="M100 76 Q94 84 92 96" fill="none" stroke={shade} strokeWidth="1" />
      {chhatri(72, 96, 0.8)}
      {chhatri(128, 96, 0.8)}
      {chhatri(58, 118, 0.6)}
      {chhatri(142, 118, 0.6)}
    </g>
  );
}

/** The jharokha window with the lake scene inside. viewBox 0 0 200 270. */
export function Jharokha({ id, className = "", style }: { id: string; className?: string; style?: React.CSSProperties }) {
  const open = cuspedArch(38, 162, 104, 232);
  const lamps = [44, 58, 72, 86, 100, 114, 128, 142, 156];
  return (
    <svg viewBox="0 0 200 270" className={`ul-win ${className}`} style={style} aria-hidden>
      <defs>
        <clipPath id={`${id}-c`}><path d={open} /></clipPath>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6c5a9b" />
          <stop offset=".5" stopColor="#d68aa2" />
          <stop offset="1" stopColor="#f8c8a8" />
        </linearGradient>
        <linearGradient id={`${id}-lake`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2b8a8" />
          <stop offset=".6" stopColor="#b77f9e" />
          <stop offset="1" stopColor="#6c5a8f" />
        </linearGradient>
        <radialGradient id={`${id}-lamp`}>
          <stop offset="0" stopColor="#ffe6b0" stopOpacity=".95" />
          <stop offset="1" stopColor="#ffb86b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${id}-c)`}>
        <rect x="0" y="0" width="200" height="150" fill={`url(#${id}-sky)`} />
        <rect className="ul-dusk" x="0" y="0" width="200" height="150" fill="#2c2350" opacity=".3" />
        <circle cx="140" cy="60" r="1.4" fill="#fff6e6" />
        <circle cx="66" cy="48" r="1" fill="#fff6e6" opacity=".8" />
        <path d="M0 145 V122 Q22 110 44 118 Q64 102 88 114 Q110 104 130 112 Q156 98 176 114 Q190 110 200 116 V145Z" fill="#9b7aa6" opacity=".75" />
        <rect x="0" y="145" width="200" height="125" fill={`url(#${id}-lake)`} />
        <g transform="translate(30 40) scale(.7)"><Palace /></g>
        <g className="ul-wave" opacity=".42">
          <g transform="translate(30 250) scale(.7 -.7)"><Palace glow={false} /></g>
        </g>
        {[158, 166, 175, 186].map((y, k) => (
          <path key={y} className="ul-rip" d={`M${60 - k * 6} ${y} H${140 + k * 6}`} stroke="#fff3ea" strokeOpacity=".7" strokeWidth=".9" strokeDasharray="10 7" style={{ animationDelay: `${(k * 0.4).toFixed(1)}s` }} />
        ))}
        {/* ghat steps */}
        <path d="M0 214 H200 V232 H0Z" fill="#e8cdbf" />
        <path d="M0 206 H200 V214 H0Z" fill="#f3e0d4" />
        <path d="M0 222 H200" stroke="#d6b6a8" strokeWidth="1" />
        {lamps.map((x, k) => (
          <g key={x} className="ul-lamp" style={{ animationDelay: `${(1.6 + k * 0.16).toFixed(2)}s` }}>
            <circle cx={x} cy="200" r="9" fill={`url(#${id}-lamp)`} />
            <path d={`M${x - 3} 205 h6 q-1 3 -3 3 q-2 0 -3 -3z`} fill="#b86a4a" />
            <path className="ul-flk" d={`M${x} 198 q2 3 0 6 q-2 -3 0 -6z`} fill="#ffcf7a" />
          </g>
        ))}
      </g>
      {/* carved frame */}
      <path d={`M14 270 V96 Q14 40 100 12 Q186 40 186 96 V270 Z ${open}`} fill="#fdf7f1" fillRule="evenodd" stroke="#d8b8bd" strokeWidth="1" />
      <path d={open} fill="none" stroke="var(--t-accent)" strokeWidth="1.6" />
      <path d="M100 2 V10" stroke="var(--t-gold)" strokeWidth="1.4" />
      <circle cx="100" cy="3" r="2.4" fill="var(--t-gold)" />
      {/* pilaster lotus-free rosettes */}
      {[[26, 150], [174, 150], [26, 200], [174, 200]].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r="4.5" fill="none" stroke="var(--t-accent)" strokeOpacity=".6" strokeWidth=".9" />
          <circle cx={x} cy={y} r="1.6" fill="var(--t-gold)" />
        </g>
      ))}
      {/* balcony ledge + brackets */}
      <rect x="20" y="232" width="160" height="7" fill="#fdf7f1" stroke="#d8b8bd" strokeWidth="1" />
      <path d="M20 239 H180" stroke="var(--t-accent)" strokeWidth=".8" />
      {[40, 80, 120, 160].map((x) => <path key={x} d={`M${x - 6} 239 h12 q-2 12 -6 18 q-4 -6 -6 -18z`} fill="#fdf7f1" stroke="#d8b8bd" strokeWidth=".8" />)}
    </svg>
  );
}

/** A small ornamental divider: rose rule with a gold bud. */
export function Bud({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 160 16" className={className} style={style} aria-hidden>
      <path d="M0 8 H66 M94 8 H160" stroke="var(--t-accent)" strokeOpacity=".6" strokeWidth="1" />
      <path d="M80 1 Q87 8 80 15 Q73 8 80 1Z" fill="var(--t-gold)" />
      <path d="M70 8 Q75 4 78 8 Q75 12 70 8Z M90 8 Q85 4 82 8 Q85 12 90 8Z" fill="var(--t-accent)" opacity=".8" />
    </svg>
  );
}
