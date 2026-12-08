import { useId, type CSSProperties } from "react";

// Riviera Lake — dusk on a northern Italian lake: layered navy mountains, a shore of lit villages, a classic
// wooden launch drawing its wake, a lit villa among cypresses and a champagne-stone balustrade in front.

const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");
const STONE = "#d8c39a";

/** One vase baluster, 22×64, at (x, y), scaled by s. */
const Baluster = ({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M3 0H19V4Q13 8 13 14Q22 26 19 44Q14 52 15 58H18V64H4V58H7Q8 52 3 44Q0 26 9 14Q9 8 3 4Z" fill={fill} />
);

/** A classic wooden launch with a champagne stripe, viewBox-relative at (x, y), length ~180. */
export function Launch({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-10 22c40 6 120 8 200 0" stroke="#e2c58e" strokeOpacity=".35" strokeWidth="1.2" fill="none" />
      <path d="M-60 24c30 2 50 0 60-2M-90 28c40 2 70 0 90-3" stroke="#e2c58e" strokeOpacity=".22" strokeWidth="1" fill="none" />
      <path d="M0 12h170c8 0 14 4 16 10l-6 2H8z" fill="#5a2e1c" />
      <path d="M4 12h168" stroke="#e2c58e" strokeWidth="1.6" />
      <path d="M2 16h178" stroke="#2b140b" strokeWidth="1" />
      <path d="M60 12l10-10h38l6 10z" fill="#3a1d12" />
      <path d="M72 4l6-0h22l-4 7H70z" fill="#a9c2d8" opacity=".55" />
      <path d="M150 12V4" stroke="#e2c58e" strokeWidth="1.2" />
      <path d="M150 4l12 3-12 3z" fill="var(--t-accent)" />
    </g>
  );
}

/** Lake at dusk: mountains, lit shore, villa with cypresses, launch, balustrade. viewBox 1200×750. */
export function Lake({ className = "", style, lights = true }: { className?: string; style?: CSSProperties; lights?: boolean }) {
  const u = useUid();
  const shore = Array.from({ length: 34 }, (_, i) => [Math.round(40 + i * 33 + ((i * 37) % 19)), Math.round(452 + ((i * 13) % 9))]);
  const wins: [number, number][] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) wins.push([930 + c * 30, 382 + r * 40]);
  return (
    <svg viewBox="0 0 1200 750" preserveAspectRatio="xMidYMax slice" className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id={`k${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b0f29" /><stop offset=".45" stopColor="#1d2252" /><stop offset=".78" stopColor="#4b4470" /><stop offset="1" stopColor="#b79a7a" /></linearGradient>
        <linearGradient id={`l${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3866" /><stop offset=".25" stopColor="#1b2050" /><stop offset="1" stopColor="#0c1029" /></linearGradient>
        <linearGradient id={`b${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#efe0bd" /><stop offset=".5" stopColor={STONE} /><stop offset="1" stopColor="#8f7b55" /></linearGradient>
        <linearGradient id={`s${u}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0c1029" stopOpacity=".7" /><stop offset=".5" stopColor="#0c1029" stopOpacity="0" /><stop offset="1" stopColor="#0c1029" stopOpacity=".7" /></linearGradient>
      </defs>
      <rect width="1200" height="460" fill={`url(#k${u})`} />
      <circle cx="250" cy="150" r="16" fill="#f4e7c8" opacity=".9" /><circle cx="256" cy="145" r="14" fill="#1a1f4b" opacity=".85" />
      {[[120, 80], [380, 60], [520, 120], [700, 70], [900, 110], [1060, 60], [1140, 160], [80, 200]].map(([x, y], i) => <circle key={i} className="eurl-star" style={{ animationDelay: `${i * 0.7}s` }} cx={x} cy={y} r={i % 3 ? 1.2 : 1.8} fill="#f4e7c8" />)}
      <path d="M0 400l90-70 70 40 110-110 120 100 80-50 120 90 90-60 110 70 120-120 100 80 90-40 100 70v60H0z" fill="#2a3166" />
      <path d="M0 430l140-60 90 40 120-50 130 60 110-40 130 50 120-70 140 60 100-30 100 40v40H0z" fill="#1f2553" />
      <path d="M0 458c120-14 240-20 400-16s300 10 420 6 260-10 380-6v20H0z" fill="#161b42" />
      {shore.map(([x, y], i) => <circle key={i} className={lights ? "eurl-lamp" : ""} style={{ animationDelay: `${(i % 7) * 0.4}s` }} cx={x} cy={y} r={i % 4 ? 1.4 : 2.2} fill="#f3d48a" />)}
      <rect y="460" width="1200" height="290" fill={`url(#l${u})`} />
      <g stroke="#e2c58e" strokeLinecap="round" className="eurl-ripple">
        {shore.filter((_, i) => i % 3 === 0).map(([x], i) => <path key={i} d={`M${x} ${470 + (i % 3) * 6}v${18 + (i % 4) * 8}`} strokeOpacity=".28" strokeWidth="1.6" strokeDasharray="3 5" />)}
        {[[300, 560, 120], [700, 600, 160], [180, 640, 90], [880, 650, 110], [520, 520, 80]].map(([x, y, w], i) => <path key={i} d={`M${x} ${y}h${w}`} strokeOpacity=".16" />)}
      </g>
      {/* villa + cypresses on the right shore */}
      <g>
        <path d="M880 470V372l50-22h200l50 22v98z" fill="#2c3263" />
        <path d="M905 470V350h270v120z" fill="#353b70" />
        <path d="M900 350l140-44 140 44z" fill="#252b5a" />
        <path d="M1010 330h60l-30-14z" fill="#e2c58e" opacity=".55" />
        {wins.map(([x, y], i) => <rect key={i} className={lights ? "eu-fade" : ""} style={{ ["--d" as string]: `${0.6 + (i * 0.17) % 1.4}s` } as CSSProperties} x={x} y={y} width="12" height="22" rx="6" fill={i % 5 === 2 ? "#3a4074" : "#f3d48a"} opacity={i % 5 === 2 ? 1 : 0.92} />)}
        <path d="M892 470h296" stroke="#e2c58e" strokeOpacity=".5" />
        {[[860, 470, 160], [1190, 470, 150], [1160, 470, 120], [840, 470, 110]].map(([x, y, h], i) => <path key={i} d={`M${x} ${y}c-14-30-10-${h - 30} 0-${h}c10 30 14 ${h - 30} 0 ${h}z`} fill="#0f1534" />)}
        <path d="M900 476c80 2 200 2 300 0" stroke="#f3d48a" strokeOpacity=".3" strokeWidth="6" strokeDasharray="2 10" />
      </g>
      <g className="eurl-boat"><Launch x={470} y={548} s={1.3} /></g>
      {/* balustrade */}
      <rect y="640" width="1200" height="110" fill={`url(#s${u})`} />
      <rect y="652" width="1200" height="14" fill={`url(#b${u})`} />
      <rect y="666" width="1200" height="3" fill="#6d5b3c" opacity=".6" />
      {Array.from({ length: 34 }, (_, i) => <Baluster key={i} x={i * 36 + 4} y={670} fill={`url(#b${u})`} />)}
      <rect y="734" width="1200" height="16" fill={`url(#b${u})`} />
      {[60, 1140].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect x="-26" y="612" width="52" height="138" fill={`url(#b${u})`} />
          <path d="M-30 612h60v-8h-60z" fill="#efe0bd" />
          <path d="M-18 604c0-18 8-26 18-26s18 8 18 26z" fill={`url(#b${u})`} />
          <path d="M-22 578h44" stroke="#efe0bd" strokeWidth="4" />
          {[-14, -4, 6, 14, -8, 10, 0].map((dx, i) => <circle key={i} cx={dx} cy={566 - (i % 3) * 8} r={7} fill={i % 2 ? "#4f6a4a" : "#6e8a5d"} />)}
          {[-10, 8, 0].map((dx, i) => <circle key={i} cx={dx} cy={556 - i * 6} r={3.4} fill="#f2e6d0" />)}
        </g>
      ))}
    </svg>
  );
}

/** Arched window medallion with lake, mountains and the launch — champagne line art. viewBox 200×240. */
export function LakeWindow({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const u = useUid();
  return (
    <svg viewBox="0 0 200 240" className={className} style={style} aria-hidden>
      <defs>
        <clipPath id={`c${u}`}><path d="M20 232V100a80 80 0 0 1 160 0v132z" /></clipPath>
        <linearGradient id={`w${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1f4b" /><stop offset=".55" stopColor="#40406c" /><stop offset=".56" stopColor="#1d2252" /><stop offset="1" stopColor="#0e1230" /></linearGradient>
      </defs>
      <g clipPath={`url(#c${u})`}>
        <rect width="200" height="240" fill={`url(#w${u})`} />
        <path d="M0 140l40-30 30 20 40-40 40 34 30-16 20 14v20H0z" fill="#2a3166" />
        <path d="M0 150l60-20 50 14 50-18 40 14v12H0z" fill="#1f2553" />
        {[30, 52, 74, 96, 118, 140, 162].map((x, i) => <circle key={x} cx={x} cy={150 + (i % 2)} r="1.2" fill="#f3d48a" />)}
        <g stroke="#e2c58e" strokeOpacity=".35">{[[40, 172, 40], [110, 186, 60], [60, 204, 50]].map(([x, y, w], i) => <path key={i} d={`M${x} ${y}h${w}`} />)}</g>
        <Launch x={46} y={176} s={0.55} />
        <circle cx="140" cy="70" r="8" fill="#f4e7c8" />
      </g>
      <path d="M20 232V100a80 80 0 0 1 160 0v132z" fill="none" stroke="#e2c58e" strokeWidth="2" />
      <path d="M12 238V100a88 88 0 0 1 176 0v138" fill="none" stroke="#e2c58e" strokeWidth=".8" />
      <path d="M100 12l5 8-5 8-5-8z" fill="var(--t-accent)" />
    </svg>
  );
}

/** A short balustrade strip, viewBox 400×80 (repeats balusters). */
export function Balustrade({ className = "", style, n = 11 }: { className?: string; style?: CSSProperties; n?: number }) {
  const u = useUid();
  const w = n * 36 + 8;
  return (
    <svg viewBox={`0 0 ${w} 84`} preserveAspectRatio="none" className={className} style={style} aria-hidden>
      <defs><linearGradient id={`b${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#efe0bd" /><stop offset=".5" stopColor={STONE} /><stop offset="1" stopColor="#8f7b55" /></linearGradient></defs>
      <rect width={w} height="10" fill={`url(#b${u})`} />
      {Array.from({ length: n }, (_, i) => <Baluster key={i} x={i * 36 + 7} y={12} fill={`url(#b${u})`} />)}
      <rect y="74" width={w} height="10" fill={`url(#b${u})`} />
    </svg>
  );
}

/** Divider: two champagne lines and a little launch pennant. viewBox 160×20. */
export function Pennant({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 20" className={className} aria-hidden fill="none">
      <path d="M4 10h60M96 10h60" stroke="#e2c58e" strokeWidth="1" />
      <path d="M68 14c8-6 16-6 24 0" stroke="#e2c58e" strokeWidth="1" />
      <path d="M80 13V3l9 3-9 3" stroke="var(--t-accent)" strokeWidth="1.2" />
    </svg>
  );
}

export const RL_CSS = `
.eurl-root{background-color:#141833;background-image:radial-gradient(70% 40% at 50% 0%,rgba(226,197,142,.08),transparent 70%)}
.eurl-foil{background:linear-gradient(100deg,#b8955a 0%,#f3e2b8 30%,#caa86c 52%,#fbefcf 74%,#b8955a 100%);background-size:240% 100%;-webkit-background-clip:text;background-clip:text;color:transparent}
.eurl-shine{animation:eurlShine 10s ease-in-out infinite}
@keyframes eurlShine{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
.eurl-band{background:#191e3f;box-shadow:inset 0 1px 0 rgba(226,197,142,.18),inset 0 -1px 0 rgba(226,197,142,.18)}
.eurl-tile{background:rgba(255,255,255,.03);border:1px solid rgba(226,197,142,.45);box-shadow:inset 0 0 0 5px #161b39,inset 0 0 0 6px rgba(226,197,142,.22)}
.eurl-star{animation:eurlTw 4s ease-in-out infinite}
.eurl-lamp{animation:eurlTw 3s ease-in-out infinite}
@keyframes eurlTw{0%,100%{opacity:.55}50%{opacity:1}}
.eurl-ripple{animation:eurlRip 6s ease-in-out infinite}
@keyframes eurlRip{0%,100%{transform:translateX(0)}50%{transform:translateX(8px)}}
.eurl-boat{animation:eurlBob 5s ease-in-out infinite}
@keyframes eurlBob{0%,100%{transform:translate(0,0)}50%{transform:translate(6px,2px)}}
.eurl-op{position:absolute;inset:0;background:linear-gradient(180deg,#070a1e 0%,#151a44 52%,#0c1029 52.3%,#05071a 100%)}
.eurl-op-line{position:absolute;left:0;right:0;top:52%;height:1px;background:linear-gradient(90deg,transparent,rgba(243,212,138,.7),transparent);animation:eurlLine 1.2s ease .2s both}
@keyframes eurlLine{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.eurl-op-boat{position:absolute;top:calc(52% - min(7.4vw,52px));left:0;width:min(84vw,600px);animation:eurlGlide 2.4s cubic-bezier(.45,0,.3,1) .15s both}
@keyframes eurlGlide{from{transform:translateX(-110%)}to{transform:translateX(calc(100vw + 10%))}}
.eurl-op-glow{position:absolute;left:50%;top:52%;width:70vmax;height:40vmax;margin:-20vmax 0 0 -35vmax;border-radius:50%;background:radial-gradient(closest-side,rgba(243,212,138,.35),transparent);opacity:0;animation:eurlGlow 1.4s ease .5s forwards}
@keyframes eurlGlow{to{opacity:1}}
@media (prefers-reduced-motion: reduce){.eurl-star,.eurl-lamp,.eurl-ripple,.eurl-boat,.eurl-shine{animation:none!important}}
`;
