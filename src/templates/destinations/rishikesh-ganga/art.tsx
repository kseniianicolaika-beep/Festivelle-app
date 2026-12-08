// Rishikesh Ganga — an intimate riverside wedding: layered Himalayan foothills in sage, a pale-saffron dawn, the
// river widening towards us and clay diyas drifting downstream. Calm and minimal. Hand-built SVG, no assets.
// Opening (CSS-first): the mist lifts off the ridges, the sun rises a little, the diyas light one by one and
// start to drift. Keyframes animate FROM the misty state; the base style is the clear morning.
import type { CSSProperties } from "react";

export const RG = { paper: "#f1f3ea", surface: "#f8f9f3", ink: "#2e3a32", muted: "#6c7a6d", saffron: "#d9822b", sun: "#f2b46a", sage1: "#c3cfbd", sage2: "#a5b8a2", sage3: "#86a086", sage4: "#6c8a70", river: "#c9d8d4" };
export const RG_VARS = { "--t-bg": RG.paper, "--t-surface": RG.surface, "--t-ink": RG.ink, "--t-muted": RG.muted, "--t-accent": RG.saffron, "--t-gold": "#c98a3c" };

export const RG_CSS = `
.rg-mist,.rg-sun,.rg-diya,.rg-flame,.rg-ridge{transform-box:fill-box}
.rg-flame{transform-origin:50% 100%}
.rg-live .rg-mist,.rg-site .rg-mist{animation:rgMist 3.4s cubic-bezier(.3,.6,.2,1) .2s both,rgDrift 14s ease-in-out 3.6s infinite alternate}
.rg-live .rg-sun,.rg-site .rg-sun{animation:rgSun 3.2s cubic-bezier(.2,.7,.2,1) .3s both}
.rg-live .rg-ridge,.rg-site .rg-ridge{animation:rgRidge 2.6s ease-out both}
.rg-live .rg-diya,.rg-site .rg-diya{animation:rgFloat 11s linear infinite}
.rg-live .rg-flame,.rg-site .rg-flame{animation:rgFlick 1.6s ease-in-out infinite}
.rg-live .rg-up,.rg-site .rg-up{animation:rgUp 1.4s cubic-bezier(.2,.7,.2,1) both}
.rg-live .rg-bird,.rg-site .rg-bird{animation:rgBird 18s linear infinite}
@keyframes rgMist{from{opacity:.98;transform:translateY(26px) scaleY(1.6)}}
@keyframes rgDrift{to{transform:translateX(18px)}}
@keyframes rgSun{from{transform:translateY(34px);opacity:.3}}
@keyframes rgRidge{from{opacity:0}}
@keyframes rgFloat{0%{transform:translate(-14px,-22px);opacity:0}12%{opacity:1}50%{transform:translate(0,0)}88%{opacity:1}100%{transform:translate(14px,22px);opacity:0}}
@keyframes rgFlick{0%,100%{transform:scale(1,1)}30%{transform:scale(.9,1.15)}60%{transform:scale(1.08,.92)}}
@keyframes rgUp{from{opacity:0;transform:translateY(12px);filter:blur(5px)}}
@keyframes rgBird{from{transform:translateX(-80px)}to{transform:translateX(80px)}}
`;

/** A clay diya with a flame, centred on (0,0). */
export function Diya({ id }: { id: string }) {
  return (
    <g>
      <circle cx="0" cy="-6" r="16" fill={`url(#${id}-dg)`} />
      <path className="rg-flame" d="M0 -16 C3 -11 3.5 -7 0 -4 C-3.5 -7 -3 -11 0 -16Z" fill="#ffcf7a" />
      <path d="M0 -12 C1.4 -9 1.4 -7 0 -5.5 C-1.4 -7 -1.4 -9 0 -12Z" fill="#fff6d6" />
      <path d="M-11 -4 Q0 -1 11 -4 Q9 5 0 6 Q-9 5 -11 -4Z" fill="#b5642a" />
      <path d="M-11 -4 Q0 -1 11 -4" fill="none" stroke="#e0a36a" strokeWidth="1" />
      <ellipse cx="0" cy="8" rx="13" ry="2.4" fill="#ffd28a" opacity=".35" />
    </g>
  );
}

const DIYAS: [number, number, number, number][] = [
  // x, y (base scene coords), scale, delay
  [292, 292, 0.55, 0],
  [318, 318, 0.7, 3.6],
  [276, 344, 0.85, 7.2],
  [336, 368, 1, 1.8],
  [298, 392, 1.1, 5.4],
];

/**
 * The valley. viewBox 600 × h (h ≥ 400): extra height becomes sky above the ridges (for hero text).
 * `diyas` false hides the lamps (tiny previews).
 */
export function Valley({ id, h = 400, stretch = 1, className = "", style, diyas = true, preserve = "xMidYMax slice" }: { id: string; h?: number; stretch?: number; className?: string; style?: CSSProperties; diyas?: boolean; preserve?: string }) {
  const o = h - 400;
  const x0 = 300 - 300 * stretch;
  const X = (x: number) => Math.round((300 + (x - 300) * stretch) * 100) / 100;
  return (
    <svg viewBox={`${x0} 0 ${600 * stretch} ${h}`} preserveAspectRatio={preserve} className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e4eadf" />
          <stop offset={`${(0.3 + (o / h) * 0.5).toFixed(2)}`} stopColor="#eef0e4" />
          <stop offset="1" stopColor="#f7dcc0" />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="#f7c98a" stopOpacity=".9" />
          <stop offset=".45" stopColor="#f7c98a" stopOpacity=".35" />
          <stop offset="1" stopColor="#f7c98a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-rv`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3dcc2" />
          <stop offset=".35" stopColor="#d4e0da" />
          <stop offset="1" stopColor="#a9c0ba" />
        </linearGradient>
        <radialGradient id={`${id}-dg`}>
          <stop offset="0" stopColor="#ffd890" stopOpacity=".8" />
          <stop offset="1" stopColor="#ffd890" stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}-blur`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <rect x={x0} width={600 * stretch} height={h} fill={`url(#${id}-sky)`} />
      <g transform={`translate(0 ${o})`}>
        <circle cx="300" cy="168" r="90" fill={`url(#${id}-sun)`} />
        <circle className="rg-sun" cx="300" cy="168" r="30" fill={RG.sun} opacity=".85" />
        {/* birds */}
        <g transform={`translate(${X(360)} 92)`}><g className="rg-bird"><path d="M0 0 q5 -5 10 0 q5 -5 10 0 M26 10 q4 -4 8 0 q4 -4 8 0" fill="none" stroke={RG.sage4} strokeWidth="1.2" strokeLinecap="round" /></g></g>
        <g transform={`translate(300 0) scale(${stretch} 1) translate(-300 0)`}>
        {/* ridges, far to near */}
        <path className="rg-ridge" d="M0 168 C40 150 70 142 110 150 C150 158 170 128 210 124 C250 120 270 150 300 158 C330 150 360 118 400 120 C440 122 470 150 510 146 C545 142 575 150 600 156 V400 H0Z" fill={RG.sage1} />
        <rect className="rg-mist" x="-40" y="150" width="680" height="34" rx="17" fill="#fbfbf6" opacity=".7" filter={`url(#${id}-blur)`} />
        <path className="rg-ridge" style={{ animationDelay: ".2s" }} d="M0 206 C50 186 90 176 140 188 C180 198 210 178 248 190 C275 199 290 214 300 218 C312 212 330 196 360 188 C400 178 440 196 480 188 C530 178 570 190 600 198 V400 H0Z" fill={RG.sage2} />
        <rect className="rg-mist" style={{ animationDelay: ".5s" }} x="-60" y="196" width="720" height="30" rx="15" fill="#fbfbf6" opacity=".6" filter={`url(#${id}-blur)`} />
        <path className="rg-ridge" style={{ animationDelay: ".4s" }} d="M0 236 C40 220 90 214 140 226 C190 238 240 238 282 252 L300 258 L318 252 C360 238 410 236 460 226 C510 216 560 222 600 232 V400 H0Z" fill={RG.sage3} />
        {/* the river */}
        <path d="M300 250 C292 268 270 282 268 300 C264 328 230 348 214 372 C204 386 196 394 190 400 H420 C404 390 390 376 376 360 C352 332 330 312 330 290 C330 272 312 262 300 250Z" fill={`url(#${id}-rv)`} />
        {[[300, 276, 12], [286, 310, 20], [318, 330, 22], [262, 362, 28], [352, 380, 30]].map(([x, y, w], k) => <path key={k} d={`M${x - w / 2} ${y} H${x + w / 2}`} stroke="#fff" strokeOpacity=".7" strokeWidth="1.3" strokeLinecap="round" />)}
        {/* near banks */}
        <path className="rg-ridge" style={{ animationDelay: ".6s" }} d="M0 262 C60 262 120 276 170 300 C210 320 232 350 214 372 C200 390 192 396 188 400 H0Z" fill={RG.sage4} />
        <path className="rg-ridge" style={{ animationDelay: ".6s" }} d="M600 270 C540 266 470 280 420 304 C380 324 362 344 378 362 C392 380 408 392 422 400 H600Z" fill={RG.sage4} />
        <path d="M0 312 C40 318 80 332 110 352 C130 366 140 384 138 400 H0Z" fill="#5a7760" />
        <path d="M600 318 C560 324 520 338 494 358 C476 372 468 388 470 400 H600Z" fill="#5a7760" />
        {/* grasses */}
        {stretch === 1 && [18, 34, 52, 548, 566, 584].map((x, k) => <path key={k} d={`M${x} 400 Q${x + (k % 2 ? 6 : -6)} 370 ${x + (k % 2 ? 2 : -2)} ${352 + (k % 3) * 8}`} fill="none" stroke="#4b6651" strokeWidth="1.6" strokeLinecap="round" />)}
        </g>
        {diyas && DIYAS.map(([x, y, s, d], k) => (
          <g key={k} transform={`translate(${X(x)} ${y}) scale(${s})`}>
            <g className="rg-diya" style={{ animationDelay: `${d}s` }}><Diya id={id} /></g>
          </g>
        ))}
      </g>
    </svg>
  );
}

/** A single small diya on a hairline — the template's ornament. */
export function DiyaRule({ id, className = "", style }: { id: string; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 200 30" className={className} style={style} aria-hidden>
      <defs>
        <radialGradient id={`${id}-dg`}>
          <stop offset="0" stopColor="#ffd890" stopOpacity=".8" />
          <stop offset="1" stopColor="#ffd890" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M0 22 H80 M120 22 H200" stroke="var(--t-accent)" strokeOpacity=".55" strokeWidth="1" />
      <g transform="translate(100 20) scale(.9)"><Diya id={id} /></g>
    </svg>
  );
}
