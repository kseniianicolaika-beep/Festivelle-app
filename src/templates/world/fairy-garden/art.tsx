// Fairy Garden — a woodland glade at dusk: a crescent moon, tree silhouettes, a mossy bank with rose-capped
// toadstools, a stump with a tiny lit door, and fireflies. Opening (CSS-first): the moonlight rises, the toadstools
// grow out of the moss one by one, then the fireflies light up in turn and start to drift.

export const FG = { night: "#1c3633", deep: "#10231f", sky: "#2c4c5c", ink: "#f4ecd9", muted: "#b6c4b2", rose: "#e8939a", cap: "#d76f78", glow: "#ffd97a", moss: "#4f6f43", moss2: "#3d5a35", stem: "#f2e6cf" };

export const FG_VARS = { "--t-bg": FG.night, "--t-surface": "#24433f", "--t-ink": FG.ink, "--t-muted": FG.muted, "--t-accent": FG.rose, "--t-gold": FG.glow };

export const FG_CSS = `
.fg-sky{background:linear-gradient(180deg,#2c4c5c 0%,#24433f 38%,var(--t-bg) 70%,#132823 100%)}
.fg-grow{transform-box:fill-box;transform-origin:50% 100%}
.fg-live .fg-grow,.fg-site .fg-grow{animation:fgGrow 1.1s cubic-bezier(.34,1.56,.64,1) both}
.fg-live .fg-moon,.fg-site .fg-moon{animation:fgMoon 2s cubic-bezier(.2,.7,.2,1) both}
.fg-fly{position:absolute;border-radius:9999px;background:radial-gradient(circle,#fffbe0 0%,#ffd97a 28%,rgba(255,217,122,.35) 48%,transparent 70%);pointer-events:none}
.fg-live .fg-fly,.fg-site .fg-fly{animation:fgLight 1.2s ease-out both,fgDrift 6s ease-in-out infinite}
.fg-live .fg-copy>*,.fg-site .fg-up{animation:fgUp 1.3s cubic-bezier(.2,.7,.2,1) both}
.fg-copy>*:nth-child(1){animation-delay:.5s}.fg-copy>*:nth-child(2){animation-delay:.65s}.fg-copy>*:nth-child(3){animation-delay:.8s}
.fg-copy>*:nth-child(4){animation-delay:.95s}.fg-copy>*:nth-child(5){animation-delay:1.1s}.fg-copy>*:nth-child(6){animation-delay:1.25s}
.fg-copy>*:nth-child(7){animation-delay:1.4s}.fg-copy>*:nth-child(8){animation-delay:1.55s}
@keyframes fgGrow{from{transform:scaleY(0) scaleX(.6);opacity:0}}
@keyframes fgMoon{from{opacity:0;transform:translateY(20px)}}
@keyframes fgLight{from{opacity:0;transform:scale(.2)}}
@keyframes fgDrift{0%,100%{translate:0 0}25%{translate:6px -9px}50%{translate:-4px -14px}75%{translate:-8px -4px}}
@keyframes fgUp{from{opacity:0;transform:translateY(14px);filter:blur(5px)}}
`;

/** Fireflies: HTML dots positioned in % of their positioned parent; each lights up after `start` + i·step. */
export function Fireflies({ n = 14, seed = 1, start = 1.6, step = 0.18, size = "1.8cqw", area = [0, 0, 100, 70] }: { n?: number; seed?: number; start?: number; step?: number; size?: string; area?: [number, number, number, number] }) {
  const [x0, y0, x1, y1] = area;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = (i * 7919 + seed * 104729) % 1000, b = (i * 6151 + seed * 3301) % 1000;
        const s = 0.55 + ((a + b) % 9) / 16;
        return (
          <span key={i} aria-hidden className="fg-fly" style={{ left: `${(x0 + (a / 1000) * (x1 - x0)).toFixed(2)}%`, top: `${(y0 + (b / 1000) * (y1 - y0)).toFixed(2)}%`, width: `calc(${size} * ${s.toFixed(2)})`, height: `calc(${size} * ${s.toFixed(2)})`, animationDelay: `${(start + i * step).toFixed(2)}s, ${(start + i * step + (i % 5) * 0.7).toFixed(2)}s` }} />
        );
      })}
    </>
  );
}

/** A toadstool, base at (0,0), ~60 tall at s=1. */
function Toadstool({ s = 1, d = 0, cap = FG.cap }: { s?: number; d?: number; cap?: string }) {
  return (
    <g transform={`scale(${s})`}>
      <g className="fg-grow" style={{ animationDelay: `${d}s` }}>
        <path d="M-7 0 C -8 -14 -6 -26 -5 -34 L 5 -34 C 6 -26 8 -14 7 0Z" fill={FG.stem} />
        <path d="M-5 -24 Q 0 -20 5 -24" fill="none" stroke="#d9c7a7" strokeWidth="1.2" />
        <path d="M-30 -32 C -30 -54 -14 -66 0 -66 C 14 -66 30 -54 30 -32 C 18 -28 -18 -28 -30 -32Z" fill={cap} />
        <path d="M-30 -32 C 18 -28 -18 -28 30 -32" fill="none" stroke="#a9505a" strokeWidth="1.2" opacity=".6" />
        <path d="M-20 -52 C -16 -60 -8 -63 -2 -63" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2.5" strokeLinecap="round" />
        {([[-16, -44, 4], [2, -54, 4.5], [16, -42, 3.5], [-4, -40, 2.8], [10, -60, 2.5], [-24, -36, 2.4]] as const).map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={FG.stem} />)}
      </g>
    </g>
  );
}

/** The mossy bank: ferns, grass, a stump with a lit fairy door and a ring of toadstools. viewBox 0 0 500 200. */
export function Glade({ className = "", style, delay = 0.4, slice = false }: { className?: string; style?: React.CSSProperties; delay?: number; slice?: boolean }) {
  const grass = Array.from({ length: 34 }, (_, i) => {
    const x = 6 + i * 14.6;
    const h = 10 + ((i * 37) % 17);
    const lean = ((i * 13) % 9) - 4;
    return `M${x.toFixed(1)} 200 Q ${(x + lean / 2).toFixed(1)} ${200 - h / 2} ${(x + lean).toFixed(1)} ${200 - h}`;
  });
  return (
    <svg viewBox="0 0 500 200" preserveAspectRatio={slice ? "xMidYMax slice" : "xMidYMax meet"} className={className} style={style} aria-hidden>
      <defs>
        <radialGradient id="fg-door" cx="50%" cy="60%" r="60%"><stop offset="0" stopColor="#fff2b0" /><stop offset="1" stopColor="#f3b64c" /></radialGradient>
      </defs>
      {/* tree line */}
      <g transform="translate(0 46) scale(1 .7)">
        <path d={TREES} fill="#17302b" />
      </g>
      {/* far bank */}
      <path d="M0 150 C 80 120 160 140 250 128 C 340 116 420 136 500 124 V200 H0Z" fill={FG.moss2} opacity=".75" />
      {/* stump with a door */}
      <g transform="translate(96 160)">
        <path d="M-34 10 C -30 -20 -32 -50 -28 -62 L 28 -62 C 32 -50 30 -20 34 10Z" fill="#6b4c37" />
        <ellipse cx="0" cy="-62" rx="28" ry="7" fill="#9c7656" />
        <ellipse cx="0" cy="-62" rx="18" ry="4.4" fill="none" stroke="#6b4c37" strokeWidth="1.4" />
        <path d="M-12 8 V-14 A12 12 0 0 1 12 -14 V8Z" fill="url(#fg-door)" />
        <path d="M-12 8 V-14 A12 12 0 0 1 12 -14 V8" fill="none" stroke="#3f2b1f" strokeWidth="2" />
        <circle cx="7" cy="-4" r="1.6" fill="#3f2b1f" />
        <circle cx="16" cy="-40" r="5" fill="url(#fg-door)" stroke="#3f2b1f" strokeWidth="1.6" />
        <circle cx="0" cy="-30" r="34" fill="#ffd97a" opacity=".08" />
      </g>
      {/* near bank */}
      <path d="M0 176 C 70 150 150 170 230 158 C 320 146 400 170 500 152 V200 H0Z" fill={FG.moss} />
      {/* ferns */}
      {[[30, 184, -30], [470, 176, 30], [420, 182, 18]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M0 0 Q 4 -30 -2 -58" fill="none" stroke="#6f9160" strokeWidth="2" />
          {Array.from({ length: 7 }, (_, k) => <g key={k} transform={`translate(${k % 2 ? 1 : 0} ${-8 - k * 7})`}><ellipse cx="-7" cy="0" rx="8" ry="2.6" transform="rotate(-22)" fill="#6f9160" /><ellipse cx="7" cy="0" rx="8" ry="2.6" transform="rotate(22)" fill="#6f9160" /></g>)}
        </g>
      ))}
      {/* toadstool ring */}
      <g transform="translate(250 176)"><Toadstool s={1.25} d={delay} /></g>
      <g transform="translate(204 180)"><Toadstool s={0.8} d={delay + 0.25} cap={FG.rose} /></g>
      <g transform="translate(300 178)"><Toadstool s={0.95} d={delay + 0.45} /></g>
      <g transform="translate(336 184)"><Toadstool s={0.55} d={delay + 0.65} cap={FG.rose} /></g>
      <g transform="translate(176 188)"><Toadstool s={0.5} d={delay + 0.8} /></g>
      <g transform="translate(398 170)"><Toadstool s={0.7} d={delay + 0.9} cap={FG.rose} /></g>
      {grass.map((d, i) => <path key={i} d={d} fill="none" stroke={i % 3 ? "#5f8550" : "#7aa064"} strokeWidth="1.8" strokeLinecap="round" />)}
    </svg>
  );
}

/** Crescent moon with a soft halo, as its own small SVG. */
export function Moon({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="-60 -60 120 120" className={`fg-moon ${className}`} style={style} aria-hidden>
      <circle r="58" fill="#fff4cf" opacity=".06" />
      <circle r="40" fill="#fff4cf" opacity=".08" />
      <path d="M4 -28 A28 28 0 0 0 4 28 A36 36 0 0 1 4 -28Z" fill="#fbf0cf" />
    </svg>
  );
}

const TREES = "M0 160 V90 l14 -30 l10 24 l12 -46 l14 40 l10 -20 l16 34 l12 -50 l14 44 l18 -26 l10 30 l14 -58 l16 52 l12 -18 l18 30 l14 -44 l14 38 l16 -24 l12 28 l14 -60 l16 54 l12 -20 l16 26 l14 -40 l16 36 l12 -22 l14 30 l16 -54 l14 48 l12 -18 l16 26 l14 -36 l18 40 V160Z";
/** Tree-line silhouettes behind the glade. viewBox 0 0 500 160, stretched. */
export function Trees({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 500 160" preserveAspectRatio="none" className={className} aria-hidden>
      <path d="M0 160 V90 l14 -30 l10 24 l12 -46 l14 40 l10 -20 l16 34 l12 -50 l14 44 l18 -26 l10 30 l14 -58 l16 52 l12 -18 l18 30 l14 -44 l14 38 l16 -24 l12 28 l14 -60 l16 54 l12 -20 l16 26 l14 -40 l16 36 l12 -22 l14 30 l16 -54 l14 48 l12 -18 l16 26 l14 -36 l18 40 V160Z" fill="#17302b" />
      <path d="M0 160 V120 C 60 104 120 126 190 112 C 260 98 330 124 400 108 C 450 98 480 110 500 104 V160Z" fill="#132823" />
    </svg>
  );
}

/** A single toadstool as an inline ornament. */
export function Mushroom({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <svg viewBox="-34 -70 68 74" className={className} style={style} aria-hidden><Toadstool /></svg>;
}
