// Jazz Supper Club — midnight blue, brushed brass, a spotlight that swings onto a saxophone and a row of piano keys
// that ripple as the band counts in. Hand-built SVG, no assets. CSS-first opening: every keyframe animates FROM the
// hidden state; the element's own style is the final frame.

export const JS = { night: "#0b1736", deep: "#060d22", ink2: "#13234d", brass: "#c08a3e", pale: "#e9c47c", cream: "#f3e9d6", muted: "#93a0bf" };

export const JS_VARS = { "--t-bg": JS.night, "--t-surface": "#101f45", "--t-ink": JS.cream, "--t-muted": JS.muted, "--t-accent": JS.brass, "--t-gold": JS.pale };

export const JS_CSS = `
.js-bg{background:radial-gradient(90% 60% at 50% 0%,#1a2c5e 0%,var(--t-bg) 55%,#050b1e 100%)}
.js-beam{position:absolute;left:50%;top:-6%;width:120%;height:118%;transform-origin:50% 0;translate:-50% 0;clip-path:polygon(46% 0,54% 0,84% 100%,16% 100%);background:linear-gradient(180deg,rgba(255,230,170,.30),rgba(255,230,170,.07) 70%,rgba(255,230,170,0));pointer-events:none;mix-blend-mode:screen}
.js-pool{position:absolute;left:50%;bottom:-8%;width:80%;height:22%;translate:-50% 0;border-radius:50%;background:radial-gradient(closest-side,rgba(255,226,160,.22),rgba(255,226,160,0));pointer-events:none}
.js-draw{stroke-dasharray:1;stroke-dashoffset:0}
.js-key,.js-note{transform-box:fill-box;transform-origin:50% 0}
.js-live .js-beam,.js-site .js-beam{animation:jsSweep 2.1s cubic-bezier(.65,0,.35,1) .1s both}
.js-live .js-pool,.js-site .js-pool{animation:jsFade 1.2s ease-out 1.6s both}
.js-live .js-draw,.js-site .js-draw{animation:jsDraw 2.2s cubic-bezier(.2,.7,.2,1) .9s both}
.js-live .js-fill,.js-site .js-fill{animation:jsFade 1s ease-out 2.4s both}
.js-live .js-key,.js-site .js-key{animation:jsKey .42s ease-in-out both}
.js-live .js-note,.js-site .js-note{animation:jsNote 5.5s ease-in-out infinite}
.js-live .js-up,.js-site .js-up{animation:jsUp 1.1s cubic-bezier(.2,.7,.2,1) both}
.js-live .js-bokeh,.js-site .js-bokeh{animation:jsGlow 4s ease-in-out infinite}
@keyframes jsSweep{0%{transform:rotate(38deg);opacity:0}25%{opacity:1}70%{transform:rotate(-6deg)}100%{transform:rotate(0)}}
@keyframes jsFade{from{opacity:0}}
@keyframes jsDraw{from{stroke-dashoffset:1}}
@keyframes jsKey{0%,100%{transform:none}50%{transform:scaleY(.93);filter:brightness(.82)}}
@keyframes jsNote{0%{transform:translate(0,0) rotate(0);opacity:0}15%{opacity:.85}100%{transform:translate(18px,-90px) rotate(14deg);opacity:0}}
@keyframes jsUp{from{opacity:0;transform:translateY(14px);filter:blur(4px)}}
@keyframes jsGlow{0%,100%{opacity:.25}50%{opacity:.7}}
`;

/** Line-drawn alto saxophone. viewBox 0 0 160 300. */
export function Sax({ id, className = "", style }: { id: string; className?: string; style?: React.CSSProperties }) {
  const upper = "M60 30 C68 22 78 26 81 36 L88 70 L94 196";
  const lower = "M94 196 C96 246 110 272 130 268 C146 265 150 246 146 222";
  return (
    <svg viewBox="0 0 160 300" className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6d797" />
          <stop offset=".5" stopColor="#c08a3e" />
          <stop offset="1" stopColor="#7c5420" />
        </linearGradient>
      </defs>
      <path className="js-draw" pathLength={1} d="M22 20 L44 26 C52 28 56 30 60 30" fill="none" stroke="#1a1208" strokeWidth="5" strokeLinecap="round" />
      <path className="js-draw" pathLength={1} d={upper} fill="none" stroke={`url(#${id}-b)`} strokeWidth="13" strokeLinecap="round" />
      <path className="js-draw" pathLength={1} d={lower} fill="none" stroke={`url(#${id}-b)`} strokeWidth="19" strokeLinecap="round" />
      <path className="js-draw" pathLength={1} d="M84 44 L90 120" fill="none" stroke="#fff3d0" strokeOpacity=".45" strokeWidth="2.5" strokeLinecap="round" />
      <g className="js-fill">
        <ellipse cx="146" cy="216" rx="20" ry="8" fill="#5a3b14" stroke="#f0cf8a" strokeWidth="3" transform="rotate(-10 146 216)" />
        {[72, 94, 116, 138, 160, 182].map((y, i) => (
          <g key={y}>
            <circle cx={i % 2 ? 97 : 83} cy={y} r="5.5" fill="#2a1a08" stroke="#f0cf8a" strokeWidth="2" />
          </g>
        ))}
        <path d="M100 86 C114 94 114 134 101 146" fill="none" stroke="#f0cf8a" strokeWidth="2" />
        <path d="M102 230 C108 248 118 256 128 256" fill="none" stroke="#fff3d0" strokeOpacity=".4" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Two octaves of piano keys; each key presses in turn (a ripple). viewBox 0 0 280 60. */
export function Keys({ className = "", style, delay = 1.2 }: { className?: string; style?: React.CSSProperties; delay?: number }) {
  const whites = Array.from({ length: 14 }, (_, i) => i);
  const blacks = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12];
  return (
    <svg viewBox="0 0 280 60" preserveAspectRatio="none" className={className} style={style} aria-hidden>
      {whites.map((i) => <rect key={i} className="js-key" x={i * 20 + 0.5} y="0" width="19" height="60" rx="1.5" fill="#f3e9d6" style={{ animationDelay: `${(delay + i * 0.07).toFixed(2)}s` }} />)}
      {blacks.map((i) => <rect key={`b${i}`} className="js-key" x={i * 20 + 13.5} y="0" width="12" height="36" rx="1.5" fill="#0a0f1f" style={{ animationDelay: `${(delay + i * 0.07 + 0.035).toFixed(2)}s` }} />)}
      <rect x="0" y="0" width="280" height="3" fill="#c08a3e" />
    </svg>
  );
}

/** A few eighth notes drifting up. Absolute, fills its parent. */
export function Notes({ n = 5, className = "" }: { n?: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden>
      {Array.from({ length: n }, (_, i) => {
        const x = i % 2 ? 6 + ((i * 7) % 12) : 82 + ((i * 5) % 12), y = 30 + ((i * 23) % 55);
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(.17)`}>
            <path className="js-note" d={i % 2 ? "M0 0 C-4 0 -6 3 -4 5 C-2 7 3 6 4 2 V-14 L12 -11 V-4 C8 -5 6 -2 8 0 C10 2 14 1 14 -3 V-18 L4 -21 Z" : "M0 0 C-4 0 -6 3 -4 5 C-2 7 3 6 4 2 V-16 C8 -14 11 -11 10 -6"} fill={i % 2 ? "#e9c47c" : "none"} stroke="#e9c47c" strokeWidth="1.4" style={{ animationDelay: `${(i * 1.1).toFixed(1)}s` }} />
          </g>
        );
      })}
    </svg>
  );
}

/** Soft out-of-focus club lights. */
export function Bokeh({ className = "" }: { className?: string }) {
  const pts = [[8, 16, 9], [22, 7, 5], [82, 10, 8], [93, 30, 5], [70, 24, 4], [12, 40, 4]];
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden>
      {pts.map(([x, y, r], i) => <span key={i} className="js-bokeh absolute rounded-full" style={{ left: `${x}%`, top: `${y}%`, width: `${r}cqw`, height: `${r}cqw`, minWidth: 18, minHeight: 18, translate: "-50% -50%", background: "radial-gradient(closest-side,rgba(233,196,124,.55),rgba(233,196,124,0))", animationDelay: `${i * 0.6}s` }} />)}
    </div>
  );
}

/** Brass rule with a small treble clef-like flourish. */
export function Flourish({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 220 20" className={className} style={style} aria-hidden>
      <path d="M0 10 H88 M132 10 H220" stroke="var(--t-accent)" strokeWidth="1" />
      <path d="M96 14 C96 6 106 4 110 10 C114 16 124 14 124 6" fill="none" stroke="var(--t-accent)" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="96" cy="15" r="2.4" fill="var(--t-accent)" />
      <circle cx="124" cy="5" r="2.4" fill="var(--t-accent)" />
    </svg>
  );
}
