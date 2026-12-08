import { useId, type CSSProperties } from "react";

// English Garden — white trellis panels with climbing roses, a garland across the top, a clipped hedge and a
// tea table: china teapot, cup and saucer and a lace cloth. Hand-drawn SVG; trig coordinates are rounded.

const r1 = (n: number) => Math.round(n * 10) / 10;
const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");

const TONES: Record<string, [string, string, string]> = {
  pink: ["#f6c7cf", "#e48f9f", "#b9506a"],
  blush: ["#fde6e2", "#f4b9b6", "#c97a7e"],
  deep: ["#e892a3", "#c0617a", "#8e3150"],
  cream: ["#fff4e4", "#f2d6b4", "#c39a6c"],
};

/** A garden rose seen from above: outer petals, a cupped centre and a spiral. */
export function Rose({ x, y, r, tone = "pink", bloom = false, delay = 0 }: { x: number; y: number; r: number; tone?: keyof typeof TONES; bloom?: boolean; delay?: number }) {
  const [c1, c2, c3] = TONES[tone];
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={bloom ? "eueg-bloom" : ""} style={bloom ? ({ "--bd": `${delay}s` } as CSSProperties) : undefined}>
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy={r1(-r * 0.52)} rx={r1(r * 0.56)} ry={r1(r * 0.5)} transform={`rotate(${a})`} fill={c1} stroke={c2} strokeWidth=".7" />)}
        <circle r={r1(r * 0.62)} fill={c2} />
        <path d={`M${r1(-r * 0.42)} ${r1(r * 0.05)}a${r1(r * 0.42)} ${r1(r * 0.42)} 0 0 1 ${r1(r * 0.84)} 0`} fill="none" stroke={c1} strokeWidth={r1(r * 0.12)} strokeLinecap="round" />
        <path d={`M${r1(-r * 0.3)} 0a${r1(r * 0.3)} ${r1(r * 0.28)} 0 1 1 ${r1(r * 0.5)} ${r1(r * 0.12)}a${r1(r * 0.18)} ${r1(r * 0.16)} 0 1 1 ${r1(-r * 0.28)} ${r1(-r * 0.16)}`} fill="none" stroke={c3} strokeWidth={r1(Math.max(0.8, r * 0.07))} strokeLinecap="round" />
      </g>
    </g>
  );
}

/** A pointed rose leaf. */
export function Leaf({ x, y, s = 1, a = 0, fill = "#7e9a6e" }: { x: number; y: number; s?: number; a?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <path d="M0 0C6-6 7-14 0-22C-7-14-6-6 0 0Z" fill={fill} />
      <path d="M0-1V-19" stroke="#5d7a52" strokeWidth=".6" />
    </g>
  );
}

/** A white trellis panel with a climbing rose. viewBox 200×600. */
export function Trellis({ className = "", style, bloom = false, flip = false }: { className?: string; style?: CSSProperties; bloom?: boolean; flip?: boolean }) {
  const u = useUid();
  const roses: [number, number, number, keyof typeof TONES][] = [[118, 70, 20, "pink"], [82, 118, 15, "blush"], [130, 190, 17, "deep"], [70, 250, 22, "pink"], [124, 318, 14, "blush"], [86, 392, 19, "deep"], [132, 460, 16, "pink"], [76, 520, 18, "blush"], [150, 112, 11, "blush"], [52, 330, 12, "pink"]];
  return (
    <svg viewBox="0 0 200 600" preserveAspectRatio="xMidYMax slice" className={className} style={{ ...style, transform: flip ? "scaleX(-1)" : undefined }} aria-hidden>
      <defs>
        <pattern id={`l${u}`} width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect x="0" y="0" width="4.5" height="40" fill="#fffdfb" />
          <rect x="0" y="0" width="40" height="4.5" fill="#fffdfb" />
          <rect x="4.5" y="0" width="1.2" height="40" fill="#d9c3c3" />
          <rect x="0" y="4.5" width="40" height="1.2" fill="#d9c3c3" />
        </pattern>
      </defs>
      <rect x="12" y="10" width="176" height="590" fill={`url(#l${u})`} />
      <rect x="12" y="10" width="176" height="590" fill="none" stroke="#fffdfb" strokeWidth="9" />
      <rect x="18" y="16" width="164" height="584" fill="none" stroke="#dcc6c6" strokeWidth="1" />
      <path d="M100 600C60 540 140 500 96 440S60 340 110 290 150 180 100 120 120 40 150 20" fill="none" stroke="#6f6046" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M96 440C130 420 150 400 160 380M110 290C80 270 60 250 50 230M100 120C80 100 70 90 60 70" fill="none" stroke="#6f6046" strokeWidth="1.8" strokeLinecap="round" />
      {Array.from({ length: 26 }, (_, i) => {
        const y = 580 - i * 22, x = r1(100 + Math.sin(i * 0.9) * 34);
        return <Leaf key={i} x={x} y={y} s={0.9 + (i % 3) * 0.15} a={i % 2 ? 60 : -70} fill={i % 3 ? "#7e9a6e" : "#93ad80"} />;
      })}
      {roses.map(([x, y, r, t], i) => <Rose key={i} x={x} y={y} r={r} tone={t} bloom={bloom} delay={0.2 + i * 0.12} />)}
    </svg>
  );
}

/** A clipped box hedge with a lawn in front. viewBox 1200×160 (slice). */
export function Hedge({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const bumps = Array.from({ length: 25 }, (_, i) => ({ x: i * 50, r: 30 + (i % 3) * 5 }));
  return (
    <svg viewBox="0 0 1200 160" preserveAspectRatio="xMidYMax slice" className={className} style={style} aria-hidden>
      {bumps.map((b, i) => <circle key={i} cx={b.x} cy={52} r={b.r} fill="#6a8b5c" />)}
      <rect x="0" y="50" width="1200" height="80" fill="#6a8b5c" />
      {bumps.map((b, i) => <circle key={`h${i}`} cx={b.x - 8} cy={44} r={b.r * 0.55} fill="#7d9d6c" opacity=".7" />)}
      {Array.from({ length: 60 }, (_, i) => <circle key={`d${i}`} cx={(i * 97) % 1200} cy={60 + ((i * 37) % 60)} r={2 + (i % 3)} fill="#5a7a4e" opacity=".6" />)}
      <rect x="0" y="122" width="1200" height="38" fill="#9db58a" />
      <rect x="0" y="122" width="1200" height="4" fill="#577a4c" opacity=".4" />
    </svg>
  );
}

/** Rose garland swag across the top. viewBox 1200×160, fills width. */
export function Garland({ className = "", style, bloom = false }: { className?: string; style?: CSSProperties; bloom?: boolean }) {
  const pts = Array.from({ length: 23 }, (_, i) => {
    const t = i / 22;
    return { x: r1(t * 1200), y: r1(30 + Math.sin(t * Math.PI) * 70 + Math.sin(t * Math.PI * 6) * 8) };
  });
  return (
    <svg viewBox="0 0 1200 160" preserveAspectRatio="xMidYMin slice" className={className} style={style} aria-hidden>
      <path d={`M${pts.map((p) => `${p.x} ${p.y}`).join("L")}`} fill="none" stroke="#6f6046" strokeWidth="2.4" />
      {pts.map((p, i) => <Leaf key={`a${i}`} x={p.x + 8} y={p.y + 4} a={i % 2 ? 120 : -130} s={1.1} fill={i % 2 ? "#7e9a6e" : "#93ad80"} />)}
      {pts.map((p, i) => <Leaf key={`b${i}`} x={p.x - 6} y={p.y - 2} a={i % 2 ? -40 : 30} s={0.9} />)}
      {pts.filter((_, i) => i % 2 === 0).map((p, i) => <Rose key={i} x={p.x} y={p.y} r={i % 3 === 1 ? 17 : 13} tone={(["pink", "blush", "deep", "cream"] as const)[i % 4]} bloom={bloom} delay={0.1 + Math.abs(i - 6) * 0.1} />)}
    </svg>
  );
}

/** Fine bone-china teapot, cup and saucer on a lace cloth. viewBox 420×230. */
export function TeaSet({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const u = useUid();
  return (
    <svg viewBox="0 0 420 230" className={className} style={style} aria-hidden overflow="visible">
      <defs>
        <radialGradient id={`c${u}`} cx=".38" cy=".32" r=".8"><stop offset="0" stopColor="#ffffff" /><stop offset=".7" stopColor="#f6eeee" /><stop offset="1" stopColor="#e2d2d4" /></radialGradient>
      </defs>
      <ellipse cx="210" cy="206" rx="200" ry="16" fill="#e9cfd1" opacity=".5" />
      {/* teapot */}
      <g transform="translate(40 30)">
        <path d="M150 112c22-6 34-30 48-62 2-6 10-6 10 0-6 28-20 58-44 76z" fill={`url(#c${u})`} stroke="#d7c3c5" />
        <path d="M44 86c-34-4-40 46-6 52" fill="none" stroke="#efe3e3" strokeWidth="10" strokeLinecap="round" />
        <path d="M44 86c-34-4-40 46-6 52" fill="none" stroke="#d7c3c5" strokeWidth="1" />
        <ellipse cx="100" cy="120" rx="66" ry="56" fill={`url(#c${u})`} stroke="#d7c3c5" />
        <path d="M44 100c30-10 82-10 112 0" fill="none" stroke="var(--t-accent)" strokeWidth="2" opacity=".7" />
        <path d="M50 160c28 8 72 8 100 0" fill="none" stroke="var(--t-accent)" strokeWidth="2" opacity=".7" />
        <ellipse cx="100" cy="68" rx="40" ry="9" fill={`url(#c${u})`} stroke="#d7c3c5" />
        <path d="M76 66c0-16 48-16 48 0" fill={`url(#c${u})`} stroke="#d7c3c5" />
        <circle cx="100" cy="48" r="7" fill="#f2e6e6" stroke="#c9a96e" strokeWidth="1.5" />
        <Rose x={100} y={128} r={13} tone="deep" />
        <Leaf x={82} y={132} a={-100} s={0.8} /><Leaf x={118} y={132} a={100} s={0.8} />
        <ellipse cx="100" cy="176" rx="44" ry="6" fill="#efe3e3" stroke="#d7c3c5" />
      </g>
      {/* cup and saucer */}
      <g transform="translate(262 120)">
        <ellipse cx="60" cy="82" rx="62" ry="12" fill={`url(#c${u})`} stroke="#d7c3c5" />
        <ellipse cx="60" cy="80" rx="34" ry="5" fill="none" stroke="var(--t-accent)" strokeWidth="1.4" opacity=".6" />
        <path d="M100 30c22-4 22 28 0 30" fill="none" stroke="#efe3e3" strokeWidth="7" />
        <path d="M100 30c22-4 22 28 0 30" fill="none" stroke="#d7c3c5" strokeWidth="1" />
        <path d="M18 20h84c0 34-18 58-42 58S18 54 18 20z" fill={`url(#c${u})`} stroke="#d7c3c5" />
        <ellipse cx="60" cy="20" rx="42" ry="8" fill="#b98763" stroke="#d7c3c5" />
        <path d="M22 34c24 6 52 6 76 0" fill="none" stroke="var(--t-accent)" strokeWidth="1.6" opacity=".7" />
        <Rose x={60} y={50} r={8} tone="pink" />
        <path className="eueg-steam" d="M50 6c-6-10 6-14 0-26M68 4c-6-10 6-14 0-24" fill="none" stroke="#c9b6b8" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      {/* a sprig + macarons */}
      <g transform="translate(220 196)">
        {[0, 22, 11].map((x, i) => <g key={i} transform={`translate(${x} ${i === 2 ? -10 : 0})`}><rect x="-9" y="-7" width="18" height="6" rx="3" fill={i === 1 ? "#cfe0c4" : "#f4c1cb"} /><rect x="-8" y="-2" width="16" height="2" fill="#fff8f0" /><rect x="-9" y="0" width="18" height="6" rx="3" fill={i === 1 ? "#cfe0c4" : "#f4c1cb"} /></g>)}
      </g>
      <Rose x={30} y={200} r={14} tone="pink" /><Leaf x={12} y={206} a={-80} /><Leaf x={46} y={210} a={80} />
    </svg>
  );
}

/** A small rose sprig divider. viewBox 160×30. */
export function Sprig({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 30" className={className} aria-hidden>
      <path d="M12 16C50 8 110 24 148 14" fill="none" stroke="#6f6046" strokeWidth="1" />
      <Leaf x={44} y={13} a={-60} s={0.7} /><Leaf x={58} y={16} a={110} s={0.7} /><Leaf x={104} y={18} a={60} s={0.7} /><Leaf x={118} y={15} a={-110} s={0.7} />
      <Rose x={80} y={15} r={8} tone="deep" />
    </svg>
  );
}

/** A cluster of roses for card corners. viewBox 200×160. */
export function Cluster({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 200 160" className={className} style={style} aria-hidden overflow="visible">
      <path d="M0 20C50 30 90 60 120 110M10 0C40 40 50 80 46 130" fill="none" stroke="#6f6046" strokeWidth="1.6" />
      {[[30, 40, -40], [70, 50, 60], [100, 84, -20], [44, 96, 80], [130, 120, 30], [20, 70, -100], [86, 22, 20]].map(([x, y, a], i) => <Leaf key={i} x={x} y={y} a={a} s={1.4} fill={i % 2 ? "#7e9a6e" : "#93ad80"} />)}
      <Rose x={44} y={30} r={22} tone="pink" />
      <Rose x={88} y={64} r={17} tone="deep" />
      <Rose x={30} y={84} r={14} tone="blush" />
      <Rose x={124} y={102} r={11} tone="cream" />
    </svg>
  );
}

export const EG_CSS = `
.eueg-root{background-color:#fbf0f0}
.eueg-sky{background:radial-gradient(70% 55% at 50% 30%,#fff9f6 0%,#fbecec 60%,#f6e1e2 100%)}
.eueg-band{background-color:#f7e6e6;background-image:radial-gradient(circle at 1px 1px,rgba(192,97,122,.12) 1px,transparent 1.5px);background-size:22px 22px}
.eueg-tile{background:#fffaf8;border:1px solid #ebcfd3;box-shadow:0 0 0 5px #fffaf8,0 0 0 6px #f0d9dc;border-radius:4px}
.eueg-lace{background:radial-gradient(circle at 50% 0,#fffaf8 0 9px,transparent 9.5px) 0 0/22px 12px repeat-x}
.eueg-hedge{background:radial-gradient(60px 46px at 30px 46px,#6f8f61 98%,transparent) 0 0/60px 60px repeat-x,linear-gradient(#6f8f61,#5c7c52)}
.eueg-bloom{transform-box:fill-box;transform-origin:50% 50%;animation:euegBloom 1s cubic-bezier(.3,1.5,.5,1) both;animation-delay:calc(var(--hd,0s) + var(--bd,0s))}
@keyframes euegBloom{from{transform:scale(0) rotate(-90deg);opacity:0}to{transform:none;opacity:1}}
.eueg-steam{animation:euegSteam 3.2s ease-in-out infinite}
@keyframes euegSteam{0%,100%{opacity:.2;transform:translateY(2px)}50%{opacity:.8;transform:translateY(-3px)}}
.eueg-gate{position:absolute;top:0;bottom:0;width:50.5%;overflow:hidden;background:#f6e1e2}
.eueg-gate-l{left:0;transform-origin:0 50%;animation:euegGateL 1.6s cubic-bezier(.6,0,.2,1) .7s forwards}
.eueg-gate-r{right:0;transform-origin:100% 50%;animation:euegGateR 1.6s cubic-bezier(.6,0,.2,1) .7s forwards}
@keyframes euegGateL{to{transform:perspective(1400px) rotateY(82deg);opacity:.2}}
@keyframes euegGateR{to{transform:perspective(1400px) rotateY(-82deg);opacity:.2}}
@media (prefers-reduced-motion: reduce){.eueg-bloom,.eueg-steam{animation:none!important}}
`;
