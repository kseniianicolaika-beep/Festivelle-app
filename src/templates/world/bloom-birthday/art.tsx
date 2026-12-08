// Pressed Bloom — pansies, cosmos, ferns and forget-me-nots pressed onto watercolour paper, held with washi tape.
// Opening (CSS-first): the watercolour washes bloom, then each flower is "pressed" down onto the sheet (from a
// slightly larger, blurred, lifted state) one after another. Keyframes animate FROM the lifted state.

export const BB = { paper: "#fbf6ee", ink: "#4a3b47", muted: "#8c7b84", rose: "#c77d8e", lav: "#b7a6d6", violet: "#7d5ba6", butter: "#f2d98b", sage: "#9fb593", blush: "#f2bcc3", sky: "#8fb3de" };

export const BB_VARS = { "--t-bg": BB.paper, "--t-surface": "#fffbf5", "--t-ink": BB.ink, "--t-muted": BB.muted, "--t-accent": BB.rose, "--t-gold": "#b99a5b" };

export const BB_CSS = `
.bb-paper{background-color:var(--t-bg);background-image:radial-gradient(90% 60% at 15% 10%,rgba(242,188,195,.18),transparent 60%),radial-gradient(80% 60% at 90% 95%,rgba(183,166,214,.2),transparent 60%)}
.bb-press,.bb-wash{transform-box:fill-box;transform-origin:50% 50%}
.bb-live .bb-wash,.bb-site .bb-wash{animation:bbWash 2.2s cubic-bezier(.2,.7,.2,1) both}
.bb-live .bb-press,.bb-site .bb-press{animation:bbPress 1.3s cubic-bezier(.2,.7,.2,1) both}
.bb-live .bb-tape,.bb-site .bb-tape{animation:bbTape .7s cubic-bezier(.2,.7,.2,1) both}
.bb-live .bb-copy>*,.bb-site .bb-up{animation:bbUp 1.1s cubic-bezier(.2,.7,.2,1) both}
.bb-copy>*:nth-child(1){animation-delay:.9s}.bb-copy>*:nth-child(2){animation-delay:1.05s}.bb-copy>*:nth-child(3){animation-delay:1.2s}
.bb-copy>*:nth-child(4){animation-delay:1.35s}.bb-copy>*:nth-child(5){animation-delay:1.5s}.bb-copy>*:nth-child(6){animation-delay:1.65s}
.bb-copy>*:nth-child(7){animation-delay:1.8s}.bb-copy>*:nth-child(8){animation-delay:1.95s}
.bb-live .bb-ink,.bb-site .bb-ink{animation:bbInk 1.8s cubic-bezier(.16,1,.3,1) .7s both}
@keyframes bbWash{from{opacity:0;transform:scale(.7)}}
@keyframes bbPress{from{opacity:0;transform:scale(1.14) rotate(-6deg);filter:blur(5px) drop-shadow(0 18px 14px rgba(74,59,71,.25))}60%{opacity:1;filter:blur(0) drop-shadow(0 4px 4px rgba(74,59,71,.15))}}
@keyframes bbTape{from{opacity:0;transform:translateY(-10px) scale(1.1)}}
@keyframes bbUp{from{opacity:0;transform:translateY(12px);filter:blur(3px)}}
@keyframes bbInk{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 -10% 0 0)}}
`;

/** Watercolour wash blob with a torn, bleeding edge. Coordinates in the parent SVG's units. */
export function Wash({ id, cx, cy, rx, ry, color, o = 0.45, delay = 0 }: { id: string; cx: number; cy: number; rx: number; ry: number; color: string; o?: number; delay?: number }) {
  return (
    <g>
      <filter id={id} x="-30%" y="-30%" width="160%" height="160%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="3" seed={Math.round(cx + cy) % 97} />
        <feDisplacementMap in="SourceGraphic" scale={Math.round(Math.min(rx, ry) * 0.5)} />
        <feGaussianBlur stdDeviation={Math.round(Math.min(rx, ry) * 0.06 * 10) / 10} />
      </filter>
      <g filter={`url(#${id})`}>
        <ellipse className="bb-wash" cx={cx} cy={cy} rx={rx} ry={ry} fill={color} opacity={o} style={{ animationDelay: `${delay}s` }} />
      </g>
    </g>
  );
}

const PETAL = "M0 0 C -10 -14 -11 -34 -7 -44 L -2.5 -40 L 0 -46 L 2.5 -40 L 7 -44 C 11 -34 10 -14 0 0Z";

/** Cosmos — eight notched petals, a golden button. ~90 units across. */
export function Cosmos({ c = BB.blush, edge = BB.rose }: { c?: string; edge?: string }) {
  return (
    <g>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
        <path key={r} d={PETAL} transform={`rotate(${r})`} fill={c} stroke={edge} strokeOpacity=".35" strokeWidth=".8" opacity=".92" />
      ))}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
        <path key={`v${r}`} d="M0 -6 L0 -30" transform={`rotate(${r})`} stroke={edge} strokeOpacity=".35" strokeWidth=".7" />
      ))}
      <circle r="9" fill="#e7b94a" />
      <circle r="9" fill="none" stroke="#b9852a" strokeDasharray="1.5 2" strokeWidth="1.4" />
    </g>
  );
}

/** Pansy — two violet back petals, two lavender wings and a butter-yellow face with dark rays. */
export function Pansy() {
  return (
    <g>
      <ellipse cx="-13" cy="-18" rx="16" ry="21" transform="rotate(-22 -13 -18)" fill={BB.violet} opacity=".92" />
      <ellipse cx="13" cy="-18" rx="16" ry="21" transform="rotate(22 13 -18)" fill={BB.violet} opacity=".92" />
      <ellipse cx="-20" cy="2" rx="15" ry="13" fill={BB.lav} opacity=".95" />
      <ellipse cx="20" cy="2" rx="15" ry="13" fill={BB.lav} opacity=".95" />
      <path d="M-22 10 C -22 32 22 32 22 10 C 14 4 -14 4 -22 10Z" fill={BB.butter} />
      <path d="M-22 10 C -22 32 22 32 22 10" fill="none" stroke={BB.violet} strokeWidth="3" opacity=".6" />
      {[-12, -6, 0, 6, 12].map((x) => <path key={x} d={`M0 8 L${x} ${18 + Math.abs(x) * -0.3}`} stroke="#3b2747" strokeWidth="1.3" strokeLinecap="round" />)}
      <circle cx="0" cy="7" r="3" fill="#e9c24a" />
    </g>
  );
}

/** A fern frond pointing up from (0,0). ~150 tall. */
export function Fern({ c = BB.sage }: { c?: string }) {
  const n = 11;
  return (
    <g>
      <path d="M0 0 Q 6 -70 -4 -150" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" />
      {Array.from({ length: n }, (_, i) => {
        const y = -12 - i * 12.5;
        const x = Math.round((y < -70 ? -((-y - 70) / 80) * 4 : (-y / 70) * 5) * 10) / 10;
        const len = Math.round((26 - i * 1.9) * 10) / 10;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <ellipse cx={-len / 2} cy="0" rx={len / 2} ry={Math.max(2.4, 5 - i * 0.25)} transform="rotate(-28)" fill={c} opacity=".85" />
            <ellipse cx={len / 2} cy="0" rx={len / 2} ry={Math.max(2.4, 5 - i * 0.25)} transform="rotate(28)" fill={c} opacity=".85" />
          </g>
        );
      })}
    </g>
  );
}

/** Forget-me-not sprig: a stem with five tiny sky-blue flowers. */
export function Forget() {
  const heads: [number, number][] = [[0, -70], [-14, -58], [12, -54], [-4, -44], [16, -76]];
  return (
    <g>
      <path d="M0 0 Q -3 -30 0 -66 M0 -40 Q 8 -46 12 -54 M -1 -52 Q -8 -54 -14 -58 M 1 -62 Q 10 -70 16 -76" fill="none" stroke="#7d9a73" strokeWidth="1.6" />
      <ellipse cx="-6" cy="-16" rx="8" ry="3.4" transform="rotate(-30 -6 -16)" fill="#93ad86" />
      {heads.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((r) => <circle key={r} cx="0" cy="-4" r="3.6" transform={`rotate(${r})`} fill={BB.sky} />)}
          <circle r="1.9" fill="#f2d98b" />
        </g>
      ))}
    </g>
  );
}

/** A leafy sage sprig. */
export function Sprig({ c = "#a7bd98" }: { c?: string }) {
  return (
    <g>
      <path d="M0 0 Q 4 -40 0 -90" fill="none" stroke="#86a07a" strokeWidth="1.6" />
      {[[-1, -18, -40], [2, -34, 40], [-1, -50, -38], [2, -64, 36], [0, -80, -30]].map(([x, y, r], i) => (
        <ellipse key={i} cx={x + (r < 0 ? -9 : 9)} cy={y} rx="11" ry="5" transform={`rotate(${r} ${x} ${y})`} fill={c} opacity=".9" />
      ))}
    </g>
  );
}

/** A strip of translucent washi tape centred on (0,0). */
export function Tape({ w = 70, r = 0, c = "#f2d98b" }: { w?: number; r?: number; c?: string }) {
  const h = 16;
  const zig = (x: number, dir: number) => Array.from({ length: 5 }, (_, i) => `${x + (i % 2 ? dir * 2.5 : 0)} ${-h / 2 + (i * h) / 4}`).join(" L ");
  return (
    <g transform={`rotate(${r})`}>
      <path className="bb-tape" d={`M ${zig(-w / 2, -1)} L ${zig(w / 2, 1).split(" L ").reverse().join(" L ")} Z`} fill={c} opacity=".62" />
    </g>
  );
}

type Item = { k: "cosmos" | "pansy" | "fern" | "forget" | "sprig"; x: number; y: number; r: number; s: number; c?: string; d: number };
function Flower({ it }: { it: Item }) {
  const shape = it.k === "cosmos" ? <Cosmos c={it.c} /> : it.k === "pansy" ? <Pansy /> : it.k === "fern" ? <Fern /> : it.k === "forget" ? <Forget /> : <Sprig />;
  return (
    <g transform={`translate(${it.x} ${it.y}) rotate(${it.r}) scale(${it.s})`}>
      <g className="bb-press" style={{ animationDelay: `${it.d}s` }}>{shape}</g>
    </g>
  );
}

/** Corner arrangement: an L of pressed flowers anchored at the top-left of a W×H box (mirror for other corners). */
export function Corner({ id, w, h, flip = false, scale = 1, delay = 0 }: { id: string; w: number; h: number; flip?: boolean; scale?: number; delay?: number }) {
  const items: Item[] = [
    { k: "fern", x: 30, y: 210, r: 28, s: 1, d: 0.15 },
    { k: "sprig", x: 120, y: 60, r: 70, s: 1, d: 0.3 },
    { k: "forget", x: 40, y: 150, r: -20, s: 1.05, d: 0.45 },
    { k: "cosmos", x: 58, y: 62, r: 12, s: 0.95, d: 0.6 },
    { k: "pansy", x: 128, y: 120, r: -18, s: 0.8, d: 0.75 },
    { k: "cosmos", x: 186, y: 34, r: -30, s: 0.55, c: BB.lav, d: 0.9 },
  ];
  return (
    <g transform={`${flip ? `translate(${w} ${h}) rotate(180)` : ""} scale(${scale})`}>
      <Wash id={`${id}-w1`} cx={70} cy={70} rx={110} ry={80} color={BB.blush} o={0.4} delay={0} />
      <Wash id={`${id}-w2`} cx={150} cy={40} rx={70} ry={45} color={BB.butter} o={0.35} delay={0.2} />
      {items.map((it, i) => <Flower key={i} it={{ ...it, d: it.d + delay }} />)}
      <g transform="translate(62 150)"><Tape w={64} r={-38} c="#d9cdea" /></g>
    </g>
  );
}

/** A single pressed flower as a small inline ornament (viewBox around the flower). */
export function Bloom({ kind = "cosmos", className = "", style }: { kind?: "cosmos" | "pansy" | "forget"; className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="-55 -60 110 110" className={className} style={style} aria-hidden>
      {kind === "pansy" ? <Pansy /> : kind === "forget" ? <g transform="translate(0 40)"><Forget /></g> : <Cosmos />}
    </svg>
  );
}

/** A horizontal sprig divider. */
export function SprigRule({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 220 40" className={className} style={style} aria-hidden>
      <path d="M10 20 H90 M130 20 H210" stroke="var(--t-accent)" strokeOpacity=".5" strokeWidth="1" />
      <g transform="translate(110 20) scale(.32)"><Cosmos /></g>
      <g transform="translate(92 22) rotate(-100) scale(.25)"><Sprig /></g>
      <g transform="translate(128 18) rotate(100) scale(.25)"><Sprig /></g>
    </svg>
  );
}
