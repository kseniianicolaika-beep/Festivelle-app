// Kerala Backwaters — ivory handloom with a kasavu border (gold band, a fine maroon thread), a still backwater at
// dusk, leaning coconut palms and a kettuvallam houseboat. Opening (CSS-first): the kasavu threads draw themselves
// around the sheet, the sun settles and the houseboat glides in, then bobs on the still water. Keyframes animate FROM
// the hidden state; animated classes never sit on an element that also carries an SVG transform attribute.
import type { CSSProperties } from "react";

export const KB = { ivory: "#fbf6ea", gold: "#c9a04c", gold2: "#a88330", maroon: "#8a2f2b", palm: "#2f5a3b", palm2: "#46784f", water: "#8db3aa", ink: "#2c2a22", muted: "#7b725f", straw: "#c99d5e", wood: "#6d4528" };

export const KB_VARS = { "--t-bg": KB.ivory, "--t-surface": "#fffdf6", "--t-ink": KB.ink, "--t-muted": KB.muted, "--t-accent": KB.gold2, "--t-gold": KB.gold };

export const KB_CSS = `
.kb-paper{background:radial-gradient(120% 90% at 50% 0%,#fffdf5 0%,var(--t-bg) 60%,#f3ead3 100%)}
.kb-live .kb-x,.kb-site .kb-x{animation:kbX .7s cubic-bezier(.65,0,.35,1) both}
.kb-live .kb-y,.kb-site .kb-y{animation:kbY .7s cubic-bezier(.65,0,.35,1) both}
.kb-live .kb-boat,.kb-site .kb-boat{animation:kbGlide 3.4s cubic-bezier(.2,.7,.2,1) .5s both}
.kb-live .kb-bob,.kb-site .kb-bob{animation:kbBob 4.2s ease-in-out 3.9s infinite}
.kb-live .kb-sun,.kb-site .kb-sun{animation:kbSun 2.6s cubic-bezier(.2,.7,.2,1) .2s both}
.kb-live .kb-frond,.kb-site .kb-frond{animation:kbSway 6s ease-in-out infinite}
.kb-live .kb-rip,.kb-site .kb-rip{animation:kbRip 5s ease-in-out infinite}
.kb-live .kb-up,.kb-site .kb-up{animation:kbUp 1.2s cubic-bezier(.2,.7,.2,1) both}
.kb-frond{transform-box:fill-box;transform-origin:50% 60%}
.kb-scene{-webkit-mask-image:linear-gradient(180deg,#000 72%,transparent);mask-image:linear-gradient(180deg,#000 72%,transparent)}
@keyframes kbX{from{transform:scaleX(0)}}
@keyframes kbY{from{transform:scaleY(0)}}
@keyframes kbGlide{from{transform:translateX(-150px);opacity:0}25%{opacity:1}}
@keyframes kbBob{0%,100%{transform:translateY(0)}50%{transform:translateY(1.6px)}}
@keyframes kbSun{from{transform:translateY(26px);opacity:0}}
@keyframes kbSway{0%,100%{transform:rotate(0)}50%{transform:rotate(1.4deg)}}
@keyframes kbRip{0%,100%{opacity:.25}50%{opacity:.6}}
@keyframes kbUp{from{opacity:0;transform:translateY(12px);filter:blur(3px)}}
`;

/**
 * The kasavu border as nested threads (gold, gold band, maroon, gold). Each thread is four edges that draw clockwise
 * from the top-left corner. `u` is the unit ("cqw" on cards, "px" on sites); sizes are multiples of `k`.
 */
export function Kasavu({ u = "cqw", k = 1, delay = 0 }: { u?: string; k?: number; delay?: number }) {
  const lines = [
    { inset: 2.6, w: 0.45, c: KB.gold },
    { inset: 3.7, w: 1.9, c: KB.gold },
    { inset: 6.2, w: 0.5, c: KB.maroon },
    { inset: 7.2, w: 0.35, c: KB.gold2 },
  ];
  const v = (n: number) => `${(n * k).toFixed(2)}${u}`;
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {lines.map((l, i) => {
        const d = delay + i * 0.16;
        const edge = (cls: string, st: CSSProperties, j: number) => <span key={j} className={`kb-edge absolute ${cls}`} style={{ background: l.c, animationDelay: `${(d + j * 0.45).toFixed(2)}s`, ...st }} />;
        return (
          <div key={i} className="absolute" style={{ inset: v(l.inset) }}>
            {edge("kb-x left-0 right-0 top-0", { height: v(l.w), transformOrigin: "0 50%" }, 0)}
            {edge("kb-y right-0 top-0 bottom-0", { width: v(l.w), transformOrigin: "50% 0" }, 1)}
            {edge("kb-x left-0 right-0 bottom-0", { height: v(l.w), transformOrigin: "100% 50%" }, 2)}
            {edge("kb-y left-0 top-0 bottom-0", { width: v(l.w), transformOrigin: "50% 100%" }, 3)}
          </div>
        );
      })}
    </div>
  );
}

function Palm({ lean = 1 }: { lean?: 1 | -1 }) {
  // Trunk rises from (0,0) curving toward +x (lean 1) or -x; crown at its tip.
  const tx = 70 * lean;
  const fr = [
    "M0 0 Q30 -22 64 -6 Q34 -14 0 0Z",
    "M0 0 Q36 -4 58 22 Q30 2 0 0Z",
    "M0 0 Q-30 -22 -62 -8 Q-32 -14 0 0Z",
    "M0 0 Q-34 -2 -56 24 Q-28 4 0 0Z",
    "M0 0 Q8 -30 34 -40 Q12 -26 0 0Z",
    "M0 0 Q-10 -30 -36 -38 Q-14 -24 0 0Z",
    "M0 0 Q4 18 14 42 Q-2 20 0 0Z",
  ];
  return (
    <g>
      <path d={`M-5 0 Q${20 * lean} -90 ${tx} -150 L${tx + 4 * lean} -148 Q${26 * lean} -88 5 0Z`} fill={KB.wood} opacity=".85" />
      {[30, 60, 90, 118].map((y, i) => <path key={i} d={`M${(-4 + (y / 150) * tx * 0.55).toFixed(1)} ${-y} l${(8).toFixed(1)} 2`} stroke="#4b2f1b" strokeWidth="1" opacity=".5" />)}
      <g transform={`translate(${tx} -150)`}>
        <g className="kb-frond">
          {fr.map((d, i) => <path key={i} d={d} fill={i % 2 ? KB.palm : KB.palm2} />)}
          <circle cx="0" cy="4" r="4" fill="#7a5a2a" /><circle cx="6" cy="6" r="3.5" fill="#86652f" />
        </g>
      </g>
    </g>
  );
}

function Houseboat() {
  return (
    <g>
      <path d="M-98 -4 Q-110 -16 -118 -34 Q-104 -16 -84 -9 L84 -9 Q104 -16 118 -34 Q110 -16 98 -4 Q60 8 0 8 Q-60 8 -98 -4Z" fill={KB.wood} />
      <path d="M-86 -9 H86" stroke="#9a6a3c" strokeWidth="1.6" />
      <path d="M-72 -10 V-26 Q-72 -36 -60 -37 Q-6 -42 50 -37 Q62 -36 62 -26 V-10Z" fill={KB.straw} />
      <path d="M-72 -26 Q-6 -33 62 -26" stroke="#a97f45" strokeWidth="1" fill="none" />
      {[-60, -44, -28, -12, 4, 20, 36, 50].map((x) => <path key={x} d={`M${x} -11 V-36`} stroke="#a97f45" strokeWidth=".8" />)}
      {[-64, -48, -32, -16, 0, 16, 32].map((x) => <rect key={x} x={x + 3} y={-22} width="9" height="8" rx="1.5" fill="#3b2a1a" opacity=".7" />)}
      <path d="M62 -10 V-20 H80 V-10" fill="none" stroke="#7a5230" strokeWidth="1.4" />
      <circle cx="-66" cy="-16" r="2" fill="#ffd27a" />
    </g>
  );
}

/** The backwater at dusk. viewBox 600×300; `id` scopes gradients. */
export function Backwater({ id, className = "", style, preserve = "xMidYMid slice" }: { id: string; className?: string; style?: CSSProperties; preserve?: string }) {
  return (
    <svg viewBox="0 0 600 300" preserveAspectRatio={preserve} className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3d9b6" />
          <stop offset=".6" stopColor="#f9ead2" />
          <stop offset="1" stopColor="#fbf3e2" />
        </linearGradient>
        <linearGradient id={`${id}-w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe0d6" />
          <stop offset="1" stopColor={KB.water} />
        </linearGradient>
      </defs>
      <rect width="600" height="180" fill={`url(#${id}-sky)`} />
      <g transform="translate(300 160)"><circle className="kb-sun" r="34" fill="#f6c27a" opacity=".85" /></g>
      <path d="M0 172 Q40 160 80 166 Q140 156 200 164 Q260 154 330 163 Q400 152 470 162 Q540 155 600 164 V180 H0Z" fill="#7e9c79" opacity=".7" />
      <rect y="174" width="600" height="126" fill={`url(#${id}-w)`} />
      <rect x="282" y="186" width="36" height="3" fill="#f6c27a" opacity=".55" />
      <rect x="270" y="196" width="60" height="2" fill="#f6c27a" opacity=".35" />
      {[200, 214, 232, 252, 276].map((y, i) => <path key={y} className="kb-rip" d={`M${40 + i * 23} ${y} H${170 + i * 31} M${330 - i * 9} ${y + 4} H${540 - i * 14}`} stroke="#fff" strokeWidth="1.2" opacity=".35" style={{ animationDelay: `${i * 0.7}s` }} />)}
      {/* palms + reflections */}
      <g transform="translate(64 196)"><Palm lean={1} /></g>
      <g transform="translate(108 194) scale(.78)"><Palm lean={1} /></g>
      <g transform="translate(548 194)"><Palm lean={-1} /></g>
      <g transform="translate(64 196) scale(1 -.45)" opacity=".18"><Palm lean={1} /></g>
      <g transform="translate(548 194) scale(1 -.45)" opacity=".18"><Palm lean={-1} /></g>
      {/* the houseboat glides in and bobs, its reflection with it */}
      <g transform="translate(318 214) scale(.95)">
        <g className="kb-boat">
          <g className="kb-bob">
            <Houseboat />
            <g transform="translate(0 14) scale(1 -.5)" opacity=".2"><Houseboat /></g>
          </g>
        </g>
      </g>
      <path d="M0 250 Q20 236 60 240 L120 300 H0Z" fill="#3f6a46" opacity=".9" />
      <path d="M600 246 Q570 236 530 242 L470 300 H600Z" fill="#3f6a46" opacity=".9" />
    </svg>
  );
}

/** A little gold kasavu rule: band with a lozenge. */
export function KRule({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 200 14" className={className} style={style} aria-hidden>
      <rect x="0" y="5" width="84" height="4" fill={KB.gold} />
      <rect x="116" y="5" width="84" height="4" fill={KB.gold} />
      <path d="M0 11 H84 M116 11 H200" stroke={KB.maroon} strokeWidth=".8" />
      <path d="M100 1 L108 7 L100 13 L92 7Z" fill={KB.gold} />
      <path d="M100 4 L104 7 L100 10 L96 7Z" fill={KB.maroon} />
    </svg>
  );
}
