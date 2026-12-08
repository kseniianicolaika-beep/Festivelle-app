// Milestone Soirée — deep emerald, gold foil and two champagne coupes that clink. Hand-built SVG, no assets.
// Opening (CSS-first): the coupes swing in and clink, a spark flares, gold foil wipes across the big number,
// the bubbles start to rise. Every keyframe animates FROM the hidden state; the base style is the final frame.

export const MS = { emerald: "#0d3a2d", deep: "#072219", jade: "#145340", gold: "#c9a24a", pale: "#f1d98a", cream: "#f4ead2", muted: "#a7b9a8" };

export const MS_VARS = { "--t-bg": MS.emerald, "--t-surface": "#104636", "--t-ink": MS.cream, "--t-muted": MS.muted, "--t-accent": MS.gold, "--t-gold": MS.pale };

/** Gold foil as a text fill (background-clip). The highlight band travels across slowly. */
export const FOIL = "linear-gradient(100deg,#7d5f22 0%,#e9cf86 18%,#b98f36 34%,#fff4c8 50%,#c39a40 64%,#f0d488 82%,#7d5f22 100%)";

export const MS_CSS = `
.ms-bg{background:radial-gradient(120% 80% at 50% 30%,#155a45 0%,var(--t-bg) 55%,#06201a 100%)}
.ms-pin{background-image:repeating-linear-gradient(90deg,rgba(241,217,138,.035) 0 1px,transparent 1px 13px)}
.ms-foil{background-image:${FOIL};background-size:260% 100%;background-position:50% 0;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}
.ms-live .ms-foil,.ms-site .ms-foil{animation:msWipe 1.6s cubic-bezier(.16,1,.3,1) .9s both,msShine 7s ease-in-out 2.6s infinite}
.ms-live .ms-coupe-l,.ms-site .ms-coupe-l{animation:msInL 1.3s cubic-bezier(.2,.7,.2,1) .1s both}
.ms-live .ms-coupe-r,.ms-site .ms-coupe-r{animation:msInR 1.3s cubic-bezier(.2,.7,.2,1) .1s both}
.ms-live .ms-spark,.ms-site .ms-spark{animation:msSpark 1.1s ease-out 1.15s both}
.ms-live .ms-bub,.ms-site .ms-bub{animation:msBub 3.2s ease-in infinite}
.ms-live .ms-tw,.ms-site .ms-tw{animation:msTw 2.8s ease-in-out infinite}
.ms-live .ms-up,.ms-site .ms-up{animation:msUp 1.2s cubic-bezier(.2,.7,.2,1) both}
.ms-live .ms-frame,.ms-site .ms-frame{animation:msFrame 1.4s cubic-bezier(.16,1,.3,1) .05s both}
.ms-coupe-l,.ms-coupe-r{transform-box:fill-box;transform-origin:50% 100%}
.ms-spark,.ms-tw{transform-box:fill-box;transform-origin:50% 50%}
@keyframes msWipe{from{clip-path:inset(0 100% 0 0);background-position:100% 0}to{clip-path:inset(0 0 0 0);background-position:50% 0}}
@keyframes msShine{0%,100%{background-position:50% 0}50%{background-position:0% 0}}
@keyframes msInL{from{transform:translateX(-60%) rotate(-28deg);opacity:0}70%{transform:translateX(4%) rotate(4deg);opacity:1}}
@keyframes msInR{from{transform:translateX(60%) rotate(28deg);opacity:0}70%{transform:translateX(-4%) rotate(-4deg);opacity:1}}
@keyframes msSpark{from{transform:scale(0) rotate(-45deg);opacity:0}40%{transform:scale(1.6) rotate(0);opacity:1}}
@keyframes msBub{0%{transform:translateY(0) scale(.5);opacity:0}15%{opacity:.9}100%{transform:translateY(-46px) scale(1);opacity:0}}
@keyframes msTw{0%,100%{opacity:.25;transform:scale(.7)}50%{opacity:1;transform:scale(1)}}
@keyframes msUp{from{opacity:0;transform:translateY(14px);filter:blur(4px)}}
@keyframes msFrame{from{opacity:0;transform:scale(1.04)}}
`;

const star = "M0 -10 L2.2 -2.2 L10 0 L2.2 2.2 L0 10 L-2.2 2.2 L-10 0 L-2.2 -2.2Z";

/** One coupe, drawn upright with its foot at (0,0). */
function Coupe({ id }: { id: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-wine`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e3a4" stopOpacity=".95" />
          <stop offset="1" stopColor="#c9a24a" stopOpacity=".75" />
        </linearGradient>
      </defs>
      {/* bowl */}
      <path d="M-46 -112 Q-44 -80 0 -76 Q44 -80 46 -112 Z" fill={`url(#${id}-wine)`} />
      <path d="M-50 -116 Q-48 -78 0 -72 Q48 -78 50 -116" fill="none" stroke="var(--t-gold)" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="0" cy="-116" rx="50" ry="6.5" fill="none" stroke="var(--t-gold)" strokeWidth="1.8" />
      <path d="M-30 -106 Q-24 -88 -6 -84" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
      {/* stem + knot + foot */}
      <path d="M-2.5 -73 L-2 -8 M2.5 -73 L2 -8" stroke="var(--t-gold)" strokeWidth="2" />
      <ellipse cx="0" cy="-40" rx="5" ry="3.5" fill="var(--t-gold)" />
      <path d="M-30 0 Q0 -14 30 0 Z" fill="var(--t-gold)" fillOpacity=".25" stroke="var(--t-gold)" strokeWidth="2" strokeLinejoin="round" />
      {/* fizz */}
      {[-30, -18, -6, 8, 20, 32].map((x, i) => (
        <circle key={i} className="ms-bub" cx={x} cy={-92 + (i % 2) * 6} r={1.6 + (i % 3) * 0.6} fill="#fff8dc" style={{ animationDelay: `${(i * 0.53) % 3}s` }} />
      ))}
    </g>
  );
}

/** Two coupes clinking with a spark at the rims. viewBox 0 0 300 180. */
export function Coupes({ id, className = "", style }: { id: string; className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 300 180" className={className} style={style} aria-hidden>
      <g transform="translate(104 172)"><g className="ms-coupe-l"><g transform="rotate(14)"><Coupe id={`${id}l`} /></g></g></g>
      <g transform="translate(196 172)"><g className="ms-coupe-r"><g transform="rotate(-14)"><Coupe id={`${id}r`} /></g></g></g>
      <g transform="translate(150 50) scale(1.3)"><path className="ms-spark" d={star} fill="#fff4c8" /></g>
      <circle cx="150" cy="50" r="22" fill="#fff4c8" opacity=".12" />
    </svg>
  );
}

/** Scattered twinkling sparkles. Positions in % of the box. */
export function Sparkles({ n = 9, seed = 3, className = "" }: { n?: number; seed?: number; className?: string }) {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i * 7919 + seed * 104729) % 1000;
    const b = (i * 6151 + seed * 3301) % 1000;
    return { x: 4 + (a / 1000) * 92, y: 4 + (b / 1000) * 92, s: 0.35 + ((a + b) % 7) / 14, d: ((i * 0.37) % 2.8).toFixed(2) };
  });
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden>
      {pts.map((p, i) => (
        <g key={i} transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${(p.s * 0.1).toFixed(3)} ${(p.s * 0.075).toFixed(3)})`}>
          <path className="ms-tw" d={star} fill="#f1d98a" style={{ animationDelay: `${p.d}s` }} />
        </g>
      ))}
    </svg>
  );
}

/** Double gold rule with stepped corners — a soirée card's frame. Fills its positioned parent. */
export function Frame({ inset = "4.5%" }: { inset?: string }) {
  const corner = (r: number) => (
    <g transform={`rotate(${r} 12 12)`}>
      <path d="M2 22 V2 H22" fill="none" stroke="var(--t-accent)" strokeWidth="1.4" />
      <path d="M6 22 V6 H22" fill="none" stroke="var(--t-accent)" strokeWidth=".7" />
      <path d="M12 9 L15 12 L12 15 L9 12Z" fill="var(--t-accent)" />
    </g>
  );
  return (
    <div className="ms-frame pointer-events-none absolute" style={{ inset }} aria-hidden>
      <div className="absolute inset-0 border border-[var(--t-accent)]/70" />
      <div className="absolute inset-[1.4cqw] border border-[var(--t-accent)]/35" />
      {[["left-0 top-0", 0], ["right-0 top-0", 90], ["right-0 bottom-0", 180], ["left-0 bottom-0", 270]].map(([pos, r]) => (
        <svg key={r as number} viewBox="0 0 24 24" className={`absolute h-[7cqw] w-[7cqw] ${pos}`} style={{ margin: "-0.6cqw" }}>
          <rect x="0" y="0" width="24" height="24" fill="var(--t-bg)" opacity="0" />
          {corner(r as number)}
        </svg>
      ))}
    </div>
  );
}

/** A small gold rule with a lozenge, for between lines. */
export function Rule({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 200 12" className={className} style={style} aria-hidden>
      <path d="M0 6 H86 M114 6 H200" stroke="var(--t-accent)" strokeWidth="1" />
      <path d="M100 1 L105 6 L100 11 L95 6Z" fill="var(--t-accent)" />
      <circle cx="90" cy="6" r="1.4" fill="var(--t-accent)" />
      <circle cx="110" cy="6" r="1.4" fill="var(--t-accent)" />
    </svg>
  );
}
