// Annual Awards — a black stage, two spotlights that swing in and cross, a gold trophy inside a laurel wreath that
// catches a travelling shine, and gold flecks drifting down. Hand-built SVG, no assets.
// CSS-first opening: keyframes animate FROM the dark state; base styles are the final frame.

export const AA = { black: "#0a0a0b", stage: "#141312", gold: "#d4af37", pale: "#f3dc93", ink: "#f2ecdf", muted: "#9b927f" };

export const AA_VARS = { "--t-bg": AA.black, "--t-surface": "#151412", "--t-ink": AA.ink, "--t-muted": AA.muted, "--t-accent": AA.gold, "--t-gold": AA.pale };

export const AA_FOIL = "linear-gradient(180deg,#fff1bf 0%,#e6c25a 38%,#a97d1f 62%,#f1d27c 100%)";

export const AA_CSS = `
.aa-bg{background:radial-gradient(70% 50% at 50% 100%,#2a2416 0%,rgba(10,10,11,0) 70%),var(--t-bg)}
.aa-beam{position:absolute;top:-10%;width:60%;height:125%;transform-origin:50% 0;clip-path:polygon(47% 0,53% 0,90% 100%,10% 100%);background:linear-gradient(180deg,rgba(255,240,200,.34),rgba(255,240,200,.05) 75%,rgba(255,240,200,0));mix-blend-mode:screen;pointer-events:none}
.aa-beam-l{left:-8%;transform:rotate(-24deg)}
.aa-beam-r{right:-8%;transform:rotate(24deg)}
.aa-foil{background-image:${AA_FOIL};-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}
.aa-leaf,.aa-fleck{transform-box:fill-box;transform-origin:50% 50%}
.aa-live .aa-beam-l,.aa-site .aa-beam-l{animation:aaBeamL 1.8s cubic-bezier(.65,0,.35,1) .1s both}
.aa-live .aa-beam-r,.aa-site .aa-beam-r{animation:aaBeamR 1.8s cubic-bezier(.65,0,.35,1) .1s both}
.aa-live .aa-cup,.aa-site .aa-cup{animation:aaRise 1.4s cubic-bezier(.16,1,.3,1) .9s both}
.aa-live .aa-shine,.aa-site .aa-shine{animation:aaShine 4.5s ease-in-out 2s infinite}
.aa-live .aa-leaf,.aa-site .aa-leaf{animation:aaLeaf .6s cubic-bezier(.34,1.56,.64,1) both}
.aa-live .aa-fleck,.aa-site .aa-fleck{animation:aaFall 7s linear infinite}
.aa-live .aa-up,.aa-site .aa-up{animation:aaUp 1.1s cubic-bezier(.2,.7,.2,1) both}
.aa-shine{transform:translateX(-200px)}
@keyframes aaBeamL{from{transform:rotate(-70deg);opacity:0}30%{opacity:1}}
@keyframes aaBeamR{from{transform:rotate(70deg);opacity:0}30%{opacity:1}}
@keyframes aaRise{from{opacity:0;transform:translateY(8%) scale(.94);filter:brightness(.3)}}
@keyframes aaShine{0%{transform:translateX(-200px)}45%,100%{transform:translateX(220px)}}
@keyframes aaLeaf{from{transform:scale(0);opacity:0}}
@keyframes aaFall{0%{transform:translateY(-20px) rotate(0);opacity:0}10%{opacity:.9}100%{transform:translateY(60px) rotate(260deg);opacity:0}}
@keyframes aaUp{from{opacity:0;transform:translateY(14px);filter:blur(4px)}}
`;

const r1 = (n: number) => Math.round(n * 10) / 10;

/** One laurel branch: leaves along an arc on the left; mirrored for the right. */
function Branch({ flip = false, delay = 1.2 }: { flip?: boolean; delay?: number }) {
  const leaves = Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI * (0.62 + i * 0.075);
    const x = r1(100 + Math.cos(a) * 82), y = r1(118 + Math.sin(a) * 82);
    const deg = r1((a * 180) / Math.PI + 90 + (i % 2 ? 28 : -28));
    return { x, y, deg, i };
  });
  return (
    <g transform={flip ? "translate(200 0) scale(-1 1)" : undefined}>
      <path d={`M${r1(100 + Math.cos(Math.PI * 0.62) * 82)} ${r1(118 + Math.sin(Math.PI * 0.62) * 82)} A82 82 0 0 1 ${r1(100 + Math.cos(Math.PI * 1.22) * 82)} ${r1(118 + Math.sin(Math.PI * 1.22) * 82)}`} fill="none" stroke="var(--t-accent)" strokeWidth="1.6" />
      {leaves.map((l) => (
        <g key={l.i} transform={`translate(${l.x} ${l.y}) rotate(${l.deg})`}>
          <ellipse className="aa-leaf" cx="0" cy="-8" rx="4.2" ry="10" fill="var(--t-accent)" style={{ animationDelay: `${(delay + l.i * 0.06).toFixed(2)}s` }} />
        </g>
      ))}
    </g>
  );
}

/** Trophy cup inside a laurel wreath, with a travelling shine. viewBox 0 0 200 210. */
export function Trophy({ id, className = "", style, wreath = true }: { id: string; className?: string; style?: React.CSSProperties; wreath?: boolean }) {
  const cup = "M62 40 H138 C138 92 122 118 100 124 C78 118 62 92 62 40 Z";
  return (
    <svg viewBox="0 0 200 210" className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a6418" />
          <stop offset=".3" stopColor="#f3dc93" />
          <stop offset=".55" stopColor="#d4af37" />
          <stop offset="1" stopColor="#7a5612" />
        </linearGradient>
        <linearGradient id={`${id}-s`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-c`}>
          <path d={cup} />
          <rect x="92" y="122" width="16" height="30" />
          <rect x="72" y="150" width="56" height="14" rx="2" />
          <rect x="64" y="164" width="72" height="18" rx="2" />
        </clipPath>
      </defs>
      {wreath && <><Branch /><Branch flip /></>}
      <g className="aa-cup">
        <path d="M64 50 C40 50 38 82 70 92 M136 50 C160 50 162 82 130 92" fill="none" stroke={`url(#${id}-g)`} strokeWidth="6" strokeLinecap="round" />
        <path d={cup} fill={`url(#${id}-g)`} />
        <ellipse cx="100" cy="40" rx="38" ry="5" fill="#f8e6a8" />
        <rect x="92" y="122" width="16" height="30" fill={`url(#${id}-g)`} />
        <rect x="72" y="150" width="56" height="14" rx="2" fill={`url(#${id}-g)`} />
        <rect x="64" y="164" width="72" height="18" rx="2" fill="#1d1a14" stroke="var(--t-accent)" strokeWidth="1.5" />
        <path d="M100 58 L104 70 L117 70 L106.5 77.5 L110.5 90 L100 82.5 L89.5 90 L93.5 77.5 L83 70 L96 70 Z" fill="#7a5612" opacity=".55" />
        <g clipPath={`url(#${id}-c)`}><rect className="aa-shine" x="40" y="20" width="40" height="180" fill={`url(#${id}-s)`} /></g>
      </g>
    </svg>
  );
}

/** Gold flecks drifting down. Fills its positioned parent. */
export function Flecks({ n = 14 }: { n?: number }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      {Array.from({ length: n }, (_, i) => {
        const x = 4 + ((i * 53) % 92), y = (i * 37) % 70;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect className="aa-fleck" x="-0.5" y="-0.3" width="1" height="0.6" fill={i % 3 ? "#d4af37" : "#f3dc93"} style={{ animationDelay: `${((i * 0.7) % 7).toFixed(1)}s`, animationDuration: `${6 + (i % 4)}s` }} />
          </g>
        );
      })}
    </svg>
  );
}

/** A thin gold rule with a centred star. */
export function StarRule({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 200 12" className={className} style={style} aria-hidden>
      <path d="M0 6 H84 M116 6 H200" stroke="var(--t-accent)" strokeWidth="1" />
      <path d="M100 0 L101.8 4.2 L106 6 L101.8 7.8 L100 12 L98.2 7.8 L94 6 L98.2 4.2 Z" fill="var(--t-accent)" />
    </svg>
  );
}
