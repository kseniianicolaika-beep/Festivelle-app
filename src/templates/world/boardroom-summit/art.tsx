// Boardroom Summit — navy and teal on a precise twelve-column grid. Opening (CSS-first): the column lines draw down,
// a growth line traces itself through its data nodes, the bars rise and the headline settles. Every keyframe
// animates FROM the empty state; base styles are the final frame.

export const BS = { navy: "#0b1f3a", navy2: "#122b4d", teal: "#16a99c", mint: "#7fe0d4", paper: "#f6f8fb", slate: "#6f849d", line: "#d5dde7" };

export const BS_VARS = { "--t-bg": BS.paper, "--t-surface": "#ffffff", "--t-ink": BS.navy, "--t-muted": BS.slate, "--t-accent": BS.teal, "--t-gold": BS.mint };

export const BS_CSS = `
.bs-navy{background:linear-gradient(160deg,#10294b 0%,#0b1f3a 60%,#081830 100%)}
.bs-col{transform-origin:50% 0}
.bs-draw{stroke-dasharray:1;stroke-dashoffset:0}
.bs-bar{transform-box:fill-box;transform-origin:50% 100%}
.bs-node{transform-box:fill-box;transform-origin:50% 50%}
.bs-live .bs-col,.bs-site .bs-col{animation:bsCol 1.1s cubic-bezier(.65,0,.35,1) both}
.bs-live .bs-draw,.bs-site .bs-draw{animation:bsDraw 1.8s cubic-bezier(.65,0,.35,1) .7s both}
.bs-live .bs-bar,.bs-site .bs-bar{animation:bsBar .9s cubic-bezier(.16,1,.3,1) both}
.bs-live .bs-node,.bs-site .bs-node{animation:bsNode .5s cubic-bezier(.34,1.56,.64,1) both}
.bs-live .bs-up,.bs-site .bs-up{animation:bsUp 1s cubic-bezier(.16,1,.3,1) both}
.bs-live .bs-rule,.bs-site .bs-rule{animation:bsRule 1.2s cubic-bezier(.65,0,.35,1) .5s both}
.bs-rule{transform-origin:0 50%}
@keyframes bsCol{from{transform:scaleY(0)}}
@keyframes bsDraw{from{stroke-dashoffset:1}}
@keyframes bsBar{from{transform:scaleY(0)}}
@keyframes bsNode{from{transform:scale(0)}}
@keyframes bsUp{from{opacity:0;transform:translateY(16px)}}
@keyframes bsRule{from{transform:scaleX(0)}}
`;

/** Twelve hairline columns that draw down. Fills its positioned parent. */
export function Columns({ n = 12, className = "", tone = "rgba(255,255,255,.09)" }: { n?: number; className?: string; tone?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 grid ${className}`} style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }} aria-hidden>
      {Array.from({ length: n }, (_, i) => <span key={i} className="bs-col border-l last:border-r" style={{ borderColor: tone, animationDelay: `${(i * 0.04).toFixed(2)}s` }} />)}
    </div>
  );
}

const PTS: [number, number][] = [[20, 150], [70, 128], [120, 136], [170, 96], [220, 104], [270, 62], [320, 40]];

/** Growth chart: bars, a traced line and nodes. viewBox 0 0 340 190. */
export function Signal({ className = "", style, delay = 0.9 }: { className?: string; style?: React.CSSProperties; delay?: number }) {
  const d = PTS.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
  return (
    <svg viewBox="0 0 340 190" className={className} style={style} aria-hidden>
      {PTS.map(([x, y], i) => (
        <rect key={x} className="bs-bar" x={x - 11} y={y + 18} width="22" height={172 - y} fill={i === PTS.length - 1 ? "var(--t-accent)" : "rgba(127,224,212,.16)"} style={{ animationDelay: `${(delay + i * 0.07).toFixed(2)}s` }} />
      ))}
      <path className="bs-draw" pathLength={1} d={d} fill="none" stroke="var(--t-gold)" strokeWidth="2.6" strokeLinejoin="round" style={{ animationDelay: `${delay}s` }} />
      {PTS.map(([x, y], i) => (
        <circle key={`n${x}`} className="bs-node" cx={x} cy={y} r={i === PTS.length - 1 ? 7 : 4} fill={i === PTS.length - 1 ? "#fff" : "#0b1f3a"} stroke="var(--t-gold)" strokeWidth="2.4" style={{ animationDelay: `${(delay + 0.3 + i * 0.2).toFixed(2)}s` }} />
      ))}
      <path d="M0 190 H340" stroke="rgba(255,255,255,.3)" strokeWidth="1" />
    </svg>
  );
}

/** Concentric quarter arcs — the summit mark. viewBox 0 0 100 100. */
export function Mark({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden>
      {[90, 66, 42].map((r, i) => <path key={r} className="bs-draw" pathLength={1} d={`M${100 - r} 100 A${r} ${r} 0 0 1 100 ${100 - r}`} fill="none" stroke={i === 0 ? "var(--t-accent)" : "currentColor"} strokeWidth="9" style={{ animationDelay: `${(0.4 + i * 0.2).toFixed(1)}s` }} />)}
      <rect x="82" y="82" width="18" height="18" fill="var(--t-accent)" />
    </svg>
  );
}
