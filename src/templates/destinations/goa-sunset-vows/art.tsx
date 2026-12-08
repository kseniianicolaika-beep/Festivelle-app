// Goa Sunset Vows — a lime-washed Indo-Portuguese balcão: a round arch with white mouldings and a balustrade,
// framed in hand-painted azulejo tiles, looking west over the Arabian Sea. Opening (CSS-first): the tile border
// wipes in, the sun sinks toward the horizon while the sky deepens, light shimmers on the water, the palms sway.

export const GS = { wall: "#f5ead9", laterite: "#b5532f", ink: "#3b2a22", muted: "#8b7262", sunset: "#c4572e", azul: "#1e4d9b", gold: "#d9a441" };

export const GS_VARS = { "--t-bg": GS.wall, "--t-surface": "#fbf5ea", "--t-ink": GS.ink, "--t-muted": GS.muted, "--t-accent": GS.sunset, "--t-gold": GS.gold };

const tileSvg = `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><rect width='40' height='40' fill='#f8f4ec'/><path d='M0 0h11a11 11 0 0 1-11 11z M40 0v11a11 11 0 0 1-11-11z M0 40v-11a11 11 0 0 1 11 11z M40 40h-11a11 11 0 0 1 11-11z' fill='#1e4d9b'/><path d='M20 5 C23 14 26 17 35 20 C26 23 23 26 20 35 C17 26 14 23 5 20 C14 17 17 14 20 5Z' fill='none' stroke='#1e4d9b' stroke-width='1.7'/><path d='M20 12 L28 20 L20 28 L12 20Z' fill='#5b86c9' fill-opacity='.35'/><circle cx='20' cy='20' r='3.4' fill='#1e4d9b'/><circle cx='20' cy='3' r='1.3' fill='#5b86c9'/><circle cx='20' cy='37' r='1.3' fill='#5b86c9'/><circle cx='3' cy='20' r='1.3' fill='#5b86c9'/><circle cx='37' cy='20' r='1.3' fill='#5b86c9'/><rect width='40' height='40' fill='none' stroke='#cdd8ea' stroke-width='.7'/></svg>`;
/** Azulejo tile as a repeating CSS background. */
export const TILE = `url("data:image/svg+xml,${encodeURIComponent(tileSvg)}")`;

export const GS_CSS = `
.gs-wall{background-color:var(--t-bg);background-image:radial-gradient(120% 70% at 50% 10%,rgba(255,255,255,.55),transparent 60%),radial-gradient(80% 60% at 100% 100%,rgba(181,83,47,.08),transparent 70%)}
.gs-live .gs-band,.gs-site .gs-band{animation:gsBand 1.4s cubic-bezier(.16,1,.3,1) both}
.gs-live .gs-sun,.gs-site .gs-sun{animation:gsSun 4.2s cubic-bezier(.3,.6,.3,1) .3s both}
.gs-live .gs-dusk,.gs-site .gs-dusk{animation:gsDusk 4.2s ease-out .3s both}
.gs-live .gs-shim,.gs-site .gs-shim{animation:gsShim 2.4s ease-in-out infinite alternate}
.gs-live .gs-palm,.gs-site .gs-palm{animation:gsPalm 6s ease-in-out infinite alternate}
.gs-live .gs-up,.gs-site .gs-up{animation:gsUp 1.3s cubic-bezier(.2,.7,.2,1) both}
.gs-live .gs-arch,.gs-site .gs-arch{animation:gsArch 1.6s cubic-bezier(.16,1,.3,1) .1s both}
.gs-live .gs-bird,.gs-site .gs-bird{animation:gsBird 14s linear 1s infinite}
.gs-palm{transform-box:fill-box;transform-origin:0% 100%}
@keyframes gsBand{from{clip-path:inset(0 50% 0 50%);opacity:0}}
@keyframes gsSun{from{transform:translateY(-62px)}}
@keyframes gsDusk{from{opacity:0}}
@keyframes gsShim{from{opacity:.35}to{opacity:1}}
@keyframes gsPalm{from{transform:rotate(-1.6deg)}to{transform:rotate(1.4deg)}}
@keyframes gsUp{from{opacity:0;transform:translateY(14px)}}
@keyframes gsArch{from{opacity:0;transform:translateY(18px) scale(.97)}}
@keyframes gsBird{from{transform:translateX(-30px)}to{transform:translateX(230px)}}
`;

/** One palm, foot at (0,0), leaning right; the sway lives on the inner group (no transform attribute there). */
function Palm({ x, y, s = 1, flip = false, c = "#3a2238" }: { x: number; y: number; s?: number; flip?: boolean; c?: string }) {
  const leaf = (r: number, l = 1) => <path key={r} d={`M0 0 C ${16 * l} -10 ${34 * l} -8 ${50 * l} 8 C ${34 * l} 0 ${18 * l} -2 0 0Z`} fill={c} transform={`rotate(${r})`} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g className="gs-palm">
        <path d="M0 0 C 3 -40 12 -82 30 -118" fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" />
        <g transform="translate(30 -118)">
          {[-160, -120, -75, -35, 0, 30].map((r) => leaf(r))}
          {[-140, -10].map((r) => leaf(r, 0.75))}
          <circle cx="2" cy="6" r="3.2" fill={c} />
          <circle cx="-3" cy="5" r="2.8" fill={c} />
        </g>
      </g>
    </g>
  );
}

/** The balcão arch with the sunset sea inside. viewBox 0 0 200 260. */
export function ArchView({ id, className = "", style }: { id: string; className?: string; style?: React.CSSProperties }) {
  const arch = "M28 260 V112 A72 72 0 0 1 172 112 V260 Z";
  return (
    <svg viewBox="0 0 200 260" className={`gs-arch ${className}`} style={style} aria-hidden>
      <defs>
        <clipPath id={`${id}-c`}><path d={arch} /></clipPath>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5d4a8f" />
          <stop offset=".45" stopColor="#d96f73" />
          <stop offset=".78" stopColor="#ffaa6a" />
          <stop offset="1" stopColor="#ffd29a" />
        </linearGradient>
        <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e58a74" />
          <stop offset=".5" stopColor="#8a5a86" />
          <stop offset="1" stopColor="#3f3a74" />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="#fff6d8" />
          <stop offset=".55" stopColor="#ffd07a" />
          <stop offset="1" stopColor="#ff9a52" />
        </radialGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor="#ffe3a6" stopOpacity=".8" />
          <stop offset="1" stopColor="#ffb070" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${id}-c)`}>
        <rect x="0" y="0" width="200" height="190" fill={`url(#${id}-sky)`} />
        <rect className="gs-dusk" x="0" y="0" width="200" height="190" fill="#2d2350" opacity=".28" />
        <circle cx="100" cy="182" r="58" fill={`url(#${id}-halo)`} />
        <circle className="gs-sun" cx="100" cy="186" r="22" fill={`url(#${id}-sun)`} />
        <path d="M40 92 Q70 86 96 92 M118 70 Q146 64 168 72 M30 130 Q52 126 72 131" stroke="#ffd6b0" strokeOpacity=".55" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <rect x="0" y="186" width="200" height="74" fill={`url(#${id}-sea)`} />
        {[0, 1, 2, 3, 4, 5, 6].map((k) => (
          <rect key={k} className="gs-shim" x={100 - (22 - k * 2.6)} y={190 + k * 6} width={(22 - k * 2.6) * 2} height="1.6" rx=".8" fill="#ffe0b0" opacity=".85" style={{ animationDelay: `${(k * 0.27).toFixed(2)}s` }} />
        ))}
        <g className="gs-bird"><path d="M40 58 q4 -4 8 0 q4 -4 8 0" stroke="#3a2238" strokeWidth="1.3" fill="none" /><path d="M58 66 q3 -3 6 0 q3 -3 6 0" stroke="#3a2238" strokeWidth="1.1" fill="none" /></g>
        <Palm x={34} y={238} s={1} />
        <Palm x={168} y={246} s={0.82} flip />
        <Palm x={182} y={232} s={0.6} flip c="#4a2a44" />
      </g>
      {/* white moulding + laterite reveal */}
      <path d="M28 260 V112 A72 72 0 0 1 172 112 V260" fill="none" stroke="#fbf6ee" strokeWidth="11" />
      <path d="M22.5 260 V112 A77.5 77.5 0 0 1 177.5 112 V260" fill="none" stroke="#b5532f" strokeWidth="1.6" />
      <path d="M33.5 260 V112 A66.5 66.5 0 0 1 166.5 112 V260" fill="none" stroke="#e7d6bf" strokeWidth="1" />
      {/* capitals + keystone */}
      <rect x="18" y="106" width="20" height="7" fill="#fbf6ee" stroke="#b5532f" strokeWidth="1" />
      <rect x="162" y="106" width="20" height="7" fill="#fbf6ee" stroke="#b5532f" strokeWidth="1" />
      <path d="M93 33 H107 L104 46 H96 Z" fill="#fbf6ee" stroke="#b5532f" strokeWidth="1" />
      {/* balcão balustrade */}
      <rect x="28" y="222" width="144" height="5" fill="#fbf6ee" />
      <rect x="28" y="252" width="144" height="8" fill="#fbf6ee" />
      {Array.from({ length: 12 }, (_, k) => {
        const x = 34 + k * 12;
        return <path key={k} d={`M${x} 227 h4 q2 5 -0.5 9 q4 4 0.5 9 l1 7 h-6 l1 -7 q-3.5 -5 0.5 -9 q-2.5 -4 -0.5 -9Z`} fill="#fbf6ee" stroke="#e2cfb4" strokeWidth=".5" />;
      })}
      <path d="M28 222 H172" stroke="#b5532f" strokeWidth=".8" />
    </svg>
  );
}

/** A single azulejo tile medallion (section marks). */
export function Tile({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <span aria-hidden className={`inline-block ${className}`} style={{ backgroundImage: TILE, backgroundSize: "100% 100%", ...style }} />;
}

/** A band of tiles (horizontal strip); `size` is the tile size (CSS length). */
export function TileBand({ size, className = "", style }: { size: string; className?: string; style?: React.CSSProperties }) {
  return <div aria-hidden className={`gs-band ${className}`} style={{ backgroundImage: TILE, backgroundSize: `${size} ${size}`, backgroundPosition: "center", height: size, ...style }} />;
}
