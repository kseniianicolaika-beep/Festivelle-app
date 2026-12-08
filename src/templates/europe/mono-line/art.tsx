import type { CSSProperties } from "react";

// Mono Line — two faces in profile, drawn as ONE unbroken stroke (hair, brow, nose, lips, chin, the sweep of the
// shoulders, and back up the other face), monochrome ink with a single accent: a sun / ring between them.

// The left face is drawn forwards; the right face is its mirror (x' = 460 − x), traced backwards, so the
// whole portrait is a single path. viewBox 460×320.
export const FACES = [
  "M20 300C40 290 56 276 58 250",
  "C36 170 56 70 132 58",
  "C178 52 200 84 196 112",
  "C194 124 198 132 204 138",
  "C200 142 200 146 204 150",
  "L222 176C224 181 219 184 211 184",
  "C214 190 216 195 210 198",
  "C206 199 206 201 210 203",
  "C214 207 212 212 205 213",
  "C208 222 200 232 188 232",
  "C180 240 178 262 180 284",
  "C186 314 274 314 280 284",
  "C282 262 280 240 272 232",
  "C260 232 252 222 255 213",
  "C248 212 246 207 250 203",
  "C254 201 254 199 250 198",
  "C244 195 246 190 249 184",
  "C241 184 236 181 238 176",
  "L256 150C260 146 260 142 256 138",
  "C262 132 266 124 264 112",
  "C260 84 282 52 328 58",
  "C404 70 424 170 402 250",
  "C404 276 420 290 440 300",
].join("");

/** The one-line portrait. `draw` animates the stroke (site only — cards stay static). */
export function Faces({ className = "", style, draw = false, width = 1.6 }: { className?: string; style?: CSSProperties; draw?: boolean; width?: number }) {
  return (
    <svg viewBox="0 0 460 320" className={className} style={style} aria-hidden fill="none" overflow="visible">
      <circle cx="230" cy="104" r="50" fill="var(--t-accent)" className={draw ? "euml-sun" : undefined} opacity=".9" />
      <g className={draw ? "eu-draw" : undefined} style={{ "--len": 1700, "--dur": "2.8s" } as CSSProperties}>
        <path d={FACES} stroke="var(--t-ink)" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** A small ring drawn in one line, with the accent as the stone. viewBox 80×80. */
export function Ring({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 80 80" className={className} style={style} aria-hidden fill="none">
      <path d="M22 52a18 18 0 1 0 36 0 18 18 0 1 0-36 0" stroke="var(--t-ink)" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M34 26l6-8 6 8-6 6z" fill="var(--t-accent)" />
    </svg>
  );
}

/** Hand-drawn wavy underline. viewBox 200×16. */
export function Squiggle({ className = "", style, accent = false }: { className?: string; style?: CSSProperties; accent?: boolean }) {
  return (
    <svg viewBox="0 0 200 16" className={className} style={style} aria-hidden fill="none">
      <path d="M2 10C24 2 36 14 58 8s34-6 50 0 30 4 46-2 30-2 44 4" stroke={accent ? "var(--t-accent)" : "currentColor"} strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/** Opening stroke: one looping line written across the screen. viewBox 1000×300. */
export const LOOP = "M-20 190C120 190 180 180 240 150s70-90 20-90-60 120 40 130 160-40 220-40 80 70 140 40 40-100 0-90-20 110 80 110 210-20 300-20";

export const ML_CSS = `
.euml-root{background:#fbfaf7}
.euml-band{background:#f4f2ed}
.euml-tile{background:#fff;border:1px solid #e3dfd7}
.euml-op{position:absolute;inset:0;background:#fbfaf7;animation:eumlOp .8s ease 1.7s forwards}
@keyframes eumlOp{to{opacity:0}}
.euml-loop path{stroke-dasharray:2000;stroke-dashoffset:2000;animation:eumlLoop 1.6s cubic-bezier(.5,0,.3,1) .15s forwards}
@keyframes eumlLoop{to{stroke-dashoffset:0}}
.euml-dot{transform-box:fill-box;transform-origin:center;transform:scale(0);animation:eumlDot .5s cubic-bezier(.3,1.6,.5,1) 1.45s forwards}
@keyframes eumlDot{to{transform:scale(1)}}
.euml-sun{transform-box:fill-box;transform-origin:center;animation:eumlSun 1.4s cubic-bezier(.3,1.3,.5,1) both;animation-delay:calc(var(--hd,0s) + 1.4s)}
@keyframes eumlSun{from{transform:scale(0)}to{transform:none}}
@media (prefers-reduced-motion: reduce){.euml-sun{animation:none!important}}
`;
