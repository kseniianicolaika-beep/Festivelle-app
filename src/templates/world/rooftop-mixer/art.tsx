// Rooftop Mixer — a city skyline at dusk seen from a rooftop terrace. Opening (CSS-first): the sky deepens from
// gold to violet, the office windows light up one by one, the festoon wire drops in, swings, and its bulbs flicker on.

export const RM = { navy: "#15122f", night: "#211c4a", violet: "#5a3a8c", rose: "#d65f7c", amber: "#ffad6b", bulb: "#ffd49a", ink: "#fff4ea", muted: "#c7b8d6" };

export const RM_VARS = { "--t-bg": RM.navy, "--t-surface": "#1e1a42", "--t-ink": RM.ink, "--t-muted": RM.muted, "--t-accent": RM.amber, "--t-gold": RM.bulb };

export const RM_CSS = `
.rm-sky{background:linear-gradient(180deg,#221d55 0%,#4a3286 30%,#a04f86 55%,#e27a72 72%,#ffb36e 86%,#ffd39a 100%)}
.rm-dusk{background:linear-gradient(180deg,rgba(14,10,40,.55),rgba(14,10,40,0) 70%)}
.rm-live .rm-dusk,.rm-site .rm-dusk{animation:rmDusk 3s ease-out both}
.rm-live .rm-win,.rm-site .rm-win{animation:rmWin .5s steps(2,end) both}
.rm-live .rm-drop,.rm-site .rm-drop{animation:rmDrop 1.6s cubic-bezier(.34,1.56,.64,1) .5s both}
.rm-live .rm-swing,.rm-site .rm-swing{animation:rmSwing 5s ease-in-out 2.1s infinite alternate}
.rm-live .rm-bulb,.rm-site .rm-bulb{animation:rmBulb .35s steps(2,end) both}
.rm-live .rm-glow,.rm-site .rm-glow{animation:rmGlow 2.6s ease-in-out infinite alternate}
.rm-live .rm-up,.rm-site .rm-up{animation:rmUp 1.2s cubic-bezier(.2,.7,.2,1) both}
.rm-live .rm-sun,.rm-site .rm-sun{animation:rmSun 3.2s cubic-bezier(.2,.7,.2,1) both}
.rm-swing{transform-box:view-box;transform-origin:50% 0}
.rm-drop{transform-box:view-box;transform-origin:50% 0}
@keyframes rmDusk{from{opacity:0}}
@keyframes rmWin{from{opacity:0}}
@keyframes rmDrop{from{transform:translateY(-60px)}}
@keyframes rmSwing{from{transform:rotate(-0.7deg)}to{transform:rotate(0.7deg)}}
@keyframes rmBulb{from{opacity:.08}}
@keyframes rmGlow{from{opacity:.55}to{opacity:1}}
@keyframes rmUp{from{opacity:0;transform:translateY(16px)}}
@keyframes rmSun{from{transform:translateY(-30px)}}
`;

// [x, width, height] of the front and back rows (viewBox 400 × 160, ground at y = 160).
const BACK: [number, number, number][] = [[0, 34, 70], [30, 26, 96], [52, 40, 62], [88, 22, 112], [106, 36, 80], [138, 30, 124], [164, 44, 74], [204, 20, 104], [220, 38, 88], [254, 28, 132], [278, 42, 70], [316, 24, 98], [336, 34, 84], [366, 34, 108]];
const FRONT: [number, number, number][] = [[-4, 40, 56], [34, 30, 82], [62, 44, 48], [104, 28, 92], [130, 38, 60], [166, 26, 100], [190, 46, 66], [234, 32, 86], [264, 26, 58], [288, 40, 94], [326, 30, 64], [354, 50, 78]];

/** Skyline with windows that light in sequence + a slim antenna or two. Fills its box (slice, bottom-aligned). */
export function Skyline({ className = "", style, lit = 0.42, repeat = 1 }: { className?: string; style?: React.CSSProperties; lit?: number; repeat?: number }) {
  const wins: { x: number; y: number; d: number }[] = [];
  const shift = (rows: [number, number, number][]) => Array.from({ length: repeat }, (_, k) => rows.map(([x, w, h], j): [number, number, number] => [x + k * 400, w, k % 2 && j % 3 === 1 ? h - 14 : h])).flat();
  const BACKS = shift(BACK), FRONTS = shift(FRONT);
  FRONTS.forEach(([x, w, h], b) => {
    const cols = Math.max(2, Math.floor((w - 6) / 7));
    const rows = Math.floor((h - 10) / 9);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const k = (b * 131 + r * 17 + c * 29) % 100;
        if (k / 100 < lit) wins.push({ x: x + 4 + c * 7, y: 160 - h + 6 + r * 9, d: ((b * 7 + r * 3 + c * 5) % 23) * 0.09 });
      }
  });
  return (
    <svg viewBox={`0 0 ${400 * repeat} 160`} preserveAspectRatio="xMidYMax slice" className={className} style={style} aria-hidden>
      {BACKS.map(([x, w, h], i) => <rect key={`b${i}`} x={x} y={160 - h} width={w} height={h} fill="#3b2b6e" opacity=".85" />)}
      <path d="M269 28 V6" stroke="#3b2b6e" strokeWidth="2" />
      <circle cx="269" cy="6" r="2" fill="#ff6b6b" className="rm-glow" />
      {FRONTS.map(([x, w, h], i) => <rect key={`f${i}`} x={x} y={160 - h} width={w} height={h} fill="#1b1640" />)}
      {wins.map((p, i) => <rect key={i} className="rm-win" x={p.x} y={p.y} width="4" height="5" fill="#ffd49a" style={{ animationDelay: `${(0.8 + p.d).toFixed(2)}s` }} />)}
    </svg>
  );
}

/** Rooftop parapet rail in the foreground. viewBox 400 × 24. */
export function Parapet({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 24" preserveAspectRatio="none" className={className} aria-hidden>
      <rect x="0" y="6" width="400" height="18" fill="#100d26" />
      <rect x="0" y="4" width="400" height="3" fill="#2c2457" />
      {Array.from({ length: 21 }, (_, i) => <rect key={i} x={i * 20 - 1} y="0" width="2" height="6" fill="#2c2457" />)}
      <path d="M0 0.5 H400" stroke="#4a3d85" strokeWidth="1" />
    </svg>
  );
}

const q = (t: number, a: number, b: number, c: number) => Math.round(((1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c) * 10) / 10;

/** Festoon lights: a sagging wire with bulbs that switch on in sequence. viewBox 400 × 110. */
export function Festoon({ id, className = "", style, sag = 70, y0 = 6, y1 = 18, n = 13, delay = 1.6 }: { id: string; className?: string; style?: React.CSSProperties; sag?: number; y0?: number; y1?: number; n?: number; delay?: number }) {
  const cy = sag * 2 - (y0 + y1) / 2; // control point so the curve's lowest point ≈ sag
  const pts = Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    return { x: q(t, -10, 200, 410), y: q(t, y0, cy, y1) };
  });
  return (
    <svg viewBox="0 0 400 110" preserveAspectRatio="xMidYMin slice" className={className} style={style} aria-hidden>
      <defs>
        <radialGradient id={`${id}-g`}>
          <stop offset="0" stopColor="#ffe2b0" stopOpacity=".9" />
          <stop offset="1" stopColor="#ffb36e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="rm-drop">
        <g className="rm-swing">
          <path d={`M-10 ${y0} Q200 ${cy} 410 ${y1}`} fill="none" stroke="#120f2c" strokeWidth="1.4" />
          {pts.map((p, i) => (
            <g key={i}>
              <path d={`M${p.x} ${p.y} V${(p.y + 6).toFixed(1)}`} stroke="#120f2c" strokeWidth="1.2" />
              <g className="rm-bulb" style={{ animationDelay: `${(delay + i * 0.11).toFixed(2)}s` }}>
                <circle cx={p.x} cy={p.y + 12} r="11" fill={`url(#${id}-g)`} />
                <ellipse cx={p.x} cy={p.y + 10} rx="3.2" ry="4.2" fill="#ffe7bd" />
              </g>
              <rect x={p.x - 1.8} y={p.y + 4.5} width="3.6" height="2.6" rx=".6" fill="#2a2450" />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}
