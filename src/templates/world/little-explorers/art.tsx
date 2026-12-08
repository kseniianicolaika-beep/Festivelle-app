// Little Explorers — an old explorer's chart: a parchment island, a compass rose, a dotted route to X and
// striped hot-air balloons. Opening (CSS-first): the compass needle spins and settles on north, the route draws
// itself across the sea to the X, and the balloons lift into view and start to bob.

export const LE = { parch: "#f3e6c8", land: "#e7d3a6", ink: "#3b2f24", muted: "#7d6a52", coral: "#d0573a", teal: "#2f7f7a", mustard: "#e0a83a", sea: "#a9d2c9", cream: "#fff7e6" };

export const LE_VARS = { "--t-bg": LE.parch, "--t-surface": LE.cream, "--t-ink": LE.ink, "--t-muted": LE.muted, "--t-accent": LE.coral, "--t-gold": LE.mustard };

export const LE_CSS = `
.le-chart{background-color:var(--t-bg);background-image:linear-gradient(rgba(59,47,36,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(59,47,36,.06) 1px,transparent 1px),radial-gradient(120% 90% at 50% 40%,transparent 55%,rgba(125,92,48,.22));background-size:9% 9%,9% 9%,100% 100%}
.le-needle,.le-x{transform-box:fill-box;transform-origin:50% 50%}
.le-live .le-needle,.le-site .le-needle{animation:leSpin 2.6s cubic-bezier(.2,.7,.2,1) .2s both}
.le-live .le-draw,.le-site .le-draw{animation:leDraw 2.6s cubic-bezier(.65,0,.35,1) .5s both}
.le-live .le-x,.le-site .le-x{animation:lePop .7s cubic-bezier(.34,1.56,.64,1) 2.9s both}
.le-live .le-rise,.le-site .le-rise{animation:leRise 2.2s cubic-bezier(.2,.7,.2,1) both}
.le-live .le-bob,.le-site .le-bob{animation:leBob 4.5s ease-in-out 2.4s infinite}
.le-live .le-copy>*,.le-site .le-up{animation:leUp .9s cubic-bezier(.34,1.3,.64,1) both}
.le-copy>*:nth-child(1){animation-delay:.6s}.le-copy>*:nth-child(2){animation-delay:.75s}.le-copy>*:nth-child(3){animation-delay:.9s}
.le-copy>*:nth-child(4){animation-delay:1.05s}.le-copy>*:nth-child(5){animation-delay:1.2s}.le-copy>*:nth-child(6){animation-delay:1.35s}
.le-copy>*:nth-child(7){animation-delay:1.5s}.le-copy>*:nth-child(8){animation-delay:1.65s}
@keyframes leSpin{from{transform:rotate(-900deg)}80%{transform:rotate(14deg)}90%{transform:rotate(-6deg)}}
@keyframes leDraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes lePop{from{transform:scale(0) rotate(-90deg);opacity:0}}
@keyframes leRise{from{transform:translateY(90%);opacity:0}}
@keyframes leBob{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-7%) rotate(1.5deg)}}
@keyframes leUp{from{opacity:0;transform:translateY(14px) scale(.96)}}
`;

/** Compass rose centred on (0,0), ~136 units across. The needle spins in on load. */
export function Compass() {
  const pt = (r: number, a: string, b: string, len: number, w: number) => (
    <g transform={`rotate(${r})`}>
      <path d={`M0 ${-len} L${w} ${-w} L0 0Z`} fill={a} />
      <path d={`M0 ${-len} L${-w} ${-w} L0 0Z`} fill={b} />
    </g>
  );
  return (
    <g>
      <circle r="60" fill={LE.cream} stroke={LE.ink} strokeWidth="1.6" />
      <circle r="53" fill="none" stroke={LE.ink} strokeWidth=".8" strokeDasharray="2 4" />
      <circle r="46" fill="none" stroke={LE.ink} strokeOpacity=".4" strokeWidth=".8" />
      {[45, 135, 225, 315].map((r) => <g key={r}>{pt(r, LE.mustard, "#b98425", 30, 6)}</g>)}
      {[0, 90, 180, 270].map((r) => <g key={r}>{pt(r, LE.teal, "#1f5753", 46, 8)}</g>)}
      {([["N", 0, -64], ["E", 66, 0], ["S", 0, 68], ["W", -66, 0]] as const).map(([l, x, y]) => (
        <text key={l} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="12" fontWeight="700" fill={LE.ink} fontFamily="Georgia, serif">{l}</text>
      ))}
      <path className="le-needle" d="M0 -40 L5 0 L0 40 L-5 0Z" fill={LE.ink} style={{ fill: "var(--t-accent)" }} />
      <circle r="4" fill={LE.cream} stroke={LE.ink} strokeWidth="1.4" />
    </g>
  );
}

/** A striped hot-air balloon, envelope top at (0,-70), basket ~ (0,38). */
export function Balloon({ a = LE.coral, b = LE.mustard }: { a?: string; b?: string }) {
  return (
    <g>
      <path d="M0 -70 C 32 -70 44 -46 40 -26 C 36 -8 14 6 8 14 L -8 14 C -14 6 -36 -8 -40 -26 C -44 -46 -32 -70 0 -70Z" fill={a} />
      <path d="M0 -70 C 13 -70 17 -46 15 -26 C 13 -8 6 6 4 14 L -4 14 C -6 6 -13 -8 -15 -26 C -17 -46 -13 -70 0 -70Z" fill={b} />
      <path d="M0 -70 C 25 -70 33 -46 30 -26 C 27 -8 11 6 6 14 M0 -70 C -25 -70 -33 -46 -30 -26 C -27 -8 -11 6 -6 14" fill="none" stroke={LE.ink} strokeOpacity=".25" strokeWidth="1" />
      <path d="M-40 -28 Q0 -18 40 -28" fill="none" stroke={LE.cream} strokeOpacity=".7" strokeWidth="3" />
      <ellipse cx="-20" cy="-50" rx="6" ry="12" transform="rotate(20 -20 -50)" fill="#fff" opacity=".28" />
      <path d="M-8 14 L-7 27 M8 14 L7 27 M0 14 L0 27" stroke={LE.ink} strokeWidth="1.1" />
      <rect x="-9" y="27" width="18" height="12" rx="2" fill="#a0703a" stroke={LE.ink} strokeWidth="1.1" />
      <path d="M-9 31 H9 M-9 35 H9" stroke={LE.ink} strokeOpacity=".4" strokeWidth=".8" />
    </g>
  );
}

/** A balloon as its own absolutely positioned element that rises then bobs. */
export function FloatBalloon({ a, b, className = "", style, delay = 0, bobDelay = 0 }: { a?: string; b?: string; className?: string; style?: React.CSSProperties; delay?: number; bobDelay?: number }) {
  return (
    <div className={`le-rise pointer-events-none absolute ${className}`} style={{ animationDelay: `${delay}s`, ...style }} aria-hidden>
      <div className="le-bob" style={{ animationDelay: `${2.4 + bobDelay}s` }}>
        <svg viewBox="-46 -74 92 116" className="block h-auto w-full"><Balloon a={a} b={b} /></svg>
      </div>
    </div>
  );
}

const ISLAND = "M70 250 C 60 200 110 170 160 175 C 200 150 240 120 300 135 C 360 150 380 120 425 150 C 465 178 450 230 430 260 C 410 295 440 330 395 350 C 345 372 290 340 240 360 C 190 380 120 370 95 330 C 80 305 78 280 70 250Z";
const ROUTE = "M14 392 C 60 372 36 330 92 312 C 140 296 156 336 204 318 C 252 300 228 258 276 266 C 314 272 306 300 334 298";

/** The chart: sea marks, an island with peaks, a palm, the route and the X. viewBox 0 0 500 400. */
export function Chart({ id, className = "", style, compass = true }: { id: string; className?: string; style?: React.CSSProperties; compass?: boolean }) {
  const waves: [number, number][] = [[40, 60], [120, 110], [460, 90], [430, 380], [300, 390], [470, 300], [30, 200], [170, 60], [360, 70]];
  return (
    <svg viewBox="0 0 500 400" className={className} style={style} aria-hidden>
      <defs>
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse">
          <path className="le-draw" d={ROUTE} fill="none" stroke="#fff" strokeWidth="9" pathLength={1} strokeDasharray="1" strokeDashoffset="0" strokeLinecap="round" />
        </mask>
      </defs>
      {waves.map(([x, y], i) => <path key={i} d={`M${x} ${y} q6 -6 12 0 t12 0`} fill="none" stroke={LE.teal} strokeOpacity=".5" strokeWidth="1.6" strokeLinecap="round" />)}
      <path d={ISLAND} fill={LE.sea} opacity=".55" transform="translate(250 255) scale(1.1) translate(-250 -255)" />
      <path d={ISLAND} fill={LE.land} stroke={LE.ink} strokeWidth="2" />
      <path d={ISLAND} fill="none" stroke={LE.ink} strokeOpacity=".35" strokeWidth="1" strokeDasharray="3 5" transform="translate(250 255) scale(.9) translate(-250 -255)" />
      {/* peaks */}
      <path d="M170 262 L205 200 L240 262Z M215 262 L250 186 L290 262Z" fill="#c9b07a" stroke={LE.ink} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M198 213 L205 200 L213 214 L206 210Z M241 205 L250 186 L260 206 L250 200Z" fill={LE.cream} />
      {/* pines */}
      {[[140, 280], [152, 290], [300, 330], [314, 322]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l7 -20 l7 20Z`} fill={LE.teal} />)}
      {/* palm */}
      <g transform="translate(386 246)">
        <path d="M0 40 Q 4 18 -2 0" fill="none" stroke="#7a5a33" strokeWidth="3" strokeLinecap="round" />
        {[-150, -110, -60, -20, 20].map((r) => <path key={r} d="M-2 0 q 14 -10 26 2 q -14 -4 -26 -2Z" transform={`rotate(${r} -2 0)`} fill="#5e8b4f" />)}
      </g>
      {/* route + X */}
      <path d={ROUTE} fill="none" stroke="var(--t-accent)" strokeWidth="3" strokeDasharray="7 7" strokeLinecap="round" mask={`url(#${id}-m)`} />
      <g transform="translate(334 298)"><g className="le-x"><path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke="var(--t-accent)" strokeWidth="4.5" strokeLinecap="round" /></g></g>
      {compass && <g transform="translate(84 92) scale(.82)"><Compass /></g>}
      {/* little ship */}
      <g transform="translate(450 214)"><path d="M-16 0 H16 L10 8 H-10Z" fill="#7a5a33" /><path d="M0 0 V-26 L14 -6Z" fill={LE.cream} stroke={LE.ink} strokeWidth="1" /><path d="M0 -26 V-30 l7 2 l-7 2" fill="var(--t-accent)" /></g>
    </svg>
  );
}

/** A small compass as an inline ornament. */
export function MiniCompass({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <svg viewBox="-70 -70 140 140" className={className} style={style} aria-hidden><Compass /></svg>;
}
