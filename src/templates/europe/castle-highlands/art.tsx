import { useId, type CSSProperties } from "react";
import { F } from "../_shared/fonts";

// Castle Highlands — a baronial stone castle on a crag above a still loch, layered moss-green hills, heather
// in the foreground and drifting mist. The crest is the couple's own initials on a plain shield with heather
// and a ribbon carrying the year — no clan tartans, no real arms. Coordinates are rounded.

const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");

/** Crenellated top for a rect from x to x+w at y (merlon width m). */
const crenel = (x: number, y: number, w: number, m = 8) => {
  let d = `M${x} ${y}`;
  for (let i = 0; i * m * 2 < w; i++) d += `v-${m}h${m}v${m}h${m}`;
  return d + `V${y + 2}H${x}z`;
};

/** The castle (towers, turrets, lit windows), drawn around x 0..300, base at y 260. */
function Castle({ stone, shade, lit = true }: { stone: string; shade: string; lit?: boolean }) {
  const win = (x: number, y: number, i: number) => <path key={`${x}-${y}`} className={lit && i % 3 !== 1 ? "euch-win" : ""} style={{ animationDelay: `${(i % 5) * 0.7}s` }} d={`M${x} ${y + 14}v-9a3.5 3.5 0 0 1 7 0v9z`} fill={lit && i % 3 !== 1 ? "#f3d48a" : shade} />;
  return (
    <g>
      {/* curtain wall */}
      <rect x="20" y="170" width="260" height="90" fill={stone} />
      <path d={crenel(20, 170, 260)} fill={stone} />
      {/* keep */}
      <rect x="95" y="80" width="110" height="180" fill={stone} />
      <path d={crenel(95, 80, 110, 9)} fill={stone} />
      <rect x="185" y="80" width="20" height="180" fill={shade} opacity=".5" />
      {/* round towers with conical roofs */}
      {[[60, 120, 34, 140], [240, 110, 30, 150], [150, 40, 22, 60]].map(([cx, top, r, h], i) => (
        <g key={i}>
          <rect x={cx - r} y={top} width={r * 2} height={h} fill={stone} />
          <rect x={cx + r * 0.35} y={top} width={r * 0.65} height={h} fill={shade} opacity=".45" />
          <path d={`M${cx - r - 4} ${top}L${cx} ${top - r * 2.1}L${cx + r + 4} ${top}z`} fill="#4b5560" />
          <path d={`M${cx} ${top - r * 2.1}v-10`} stroke="#4b5560" strokeWidth="2" />
        </g>
      ))}
      {[[112, 110], [140, 110], [168, 110], [112, 150], [168, 150], [140, 190], [52, 150], [234, 150], [52, 200], [234, 200], [146, 60]].map(([x, y], i) => win(x, y, i))}
      <path d="M135 260v-34a15 15 0 0 1 30 0v34z" fill={shade} />
    </g>
  );
}

/** Highland scene: hills, crag and castle, loch with reflection, heather, mist. viewBox 1200×750. */
export function Highlands({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const u = useUid();
  const heather = Array.from({ length: 70 }, (_, i) => {
    const left = i % 2 === 0;
    const k = Math.floor(i / 2);
    const x = left ? 10 + ((k * 47) % 330) : 1190 - ((k * 53) % 340);
    const y = 690 + ((k * 29) % 56) - (left ? x * 0.08 : (1200 - x) * 0.08);
    return [Math.round(x), Math.round(y), i];
  });
  return (
    <svg viewBox="0 180 1200 570" preserveAspectRatio="xMidYMax slice" className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id={`k${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset=".24" stopColor="#e1e6dd" stopOpacity="0" /><stop offset=".4" stopColor="#e4e8df" /><stop offset=".6" stopColor="#ecefe7" /><stop offset="1" stopColor="#f4efe2" /></linearGradient>
        <linearGradient id={`l${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9d2c9" /><stop offset="1" stopColor="#7f9188" /></linearGradient>
        <linearGradient id={`c${u}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5d6458" /><stop offset=".6" stopColor="#7d8577" /><stop offset="1" stopColor="#4c5348" /></linearGradient>
        <filter id={`b${u}`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
        <g id={`castle${u}`}><Castle stone="#8a9184" shade="#5f665c" /></g>
      </defs>
      <rect y="180" width="1200" height="570" fill={`url(#k${u})`} />
      <path d="M0 540c80-60 160-90 250-80 70 8 120 50 190 40 90-14 140-90 250-90 110 0 170 70 260 70 90 0 140-40 250-30v120H0z" fill="#c3cbbf" />
      <path d="M0 575c90-40 170-50 260-36 80 12 120 40 200 36 70-4 120-30 180-30 80 0 120 34 200 34 100 0 180-40 360-30v60H0z" fill="#a7b4a3" />
      {/* the crag */}
      <path d="M470 610c30-34 60-66 100-82 40-12 90-14 130-4 44 14 64 40 90 60 18 12 36 20 60 26z" fill={`url(#c${u})`} />
      <path d="M580 545c20-6 40-8 64-2M600 570c26 4 50 2 74-6M700 535c16 10 30 20 40 36" stroke="#3f463c" strokeOpacity=".35" fill="none" />
      <use href={`#castle${u}`} transform="translate(527 367) scale(.62)" />
      <path d="M0 602c120-14 260-16 420-6 60 4 100 10 160 12h620v142H0z" fill={`url(#l${u})`} />
      {/* reflection */}
      <g opacity=".22" transform="translate(0 1216) scale(1 -1)">
        <path d="M470 610c30-34 60-66 100-82 40-12 90-14 130-4 44 14 64 40 90 60 18 12 36 20 60 26z" fill="#4c5348" />
        <use href={`#castle${u}`} transform="translate(527 367) scale(.62)" />
      </g>
      <g stroke="#f4f1e8" strokeOpacity=".5" strokeLinecap="round">{[[380, 640, 120], [700, 652, 160], [560, 676, 90], [860, 664, 120], [250, 690, 80]].map(([x, y, w], i) => <path key={i} d={`M${x} ${y}h${w}`} />)}</g>
      {/* mist */}
      <g filter={`url(#b${u})`} className="euch-mist">
        <ellipse cx="300" cy="600" rx="320" ry="26" fill="#fff" opacity=".7" />
        <ellipse cx="900" cy="612" rx="360" ry="24" fill="#fff" opacity=".6" />
        <ellipse cx="620" cy="560" rx="260" ry="18" fill="#fff" opacity=".45" />
      </g>
      {/* foreground hills with heather */}
      <path d="M0 640c80-20 180-18 260 6 60 18 100 50 140 104H0z" fill="#56684f" />
      <path d="M1200 630c-90-16-190-10-270 14-60 18-110 52-150 106h420z" fill="#4c5e48" />
      {heather.map(([x, y, i]) => <g key={i}><path d={`M${x} ${y + 12}v-12`} stroke="#3c4b38" strokeWidth="1.4" />{[0, 1, 2].map((j) => <circle key={j} cx={x + (j - 1) * 2} cy={y - j * 4} r={2.4 - j * 0.4} fill={i % 3 ? "var(--t-accent)" : "#a979a6"} opacity=".9" />)}</g>)}
      {/* birds */}
      <g fill="none" stroke="#4b5560" strokeOpacity=".5" strokeWidth="1.3" strokeLinecap="round"><path d="M860 420q7-7 14 0q7-7 14 0" /><path d="M900 400q5-5 10 0q5-5 10 0" /></g>
    </svg>
  );
}

/** Heather sprig (for wreaths / dividers). */
function Sprig({ x, y, rot, flip = false }: { x: number; y: number; rot: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M0 0c4-12 6-24 4-36" stroke="#56684f" strokeWidth="1.4" fill="none" />
      {[6, 12, 18, 24, 30, 36].map((t, i) => <circle key={i} cx={Math.round((t / 36) * 4 + (i % 2 ? 3 : -2))} cy={-t} r={2.6 - i * 0.2} fill={i % 2 ? "var(--t-accent)" : "#a979a6"} />)}
      {[10, 20].map((t) => <ellipse key={t} cx="-4" cy={-t} rx="1.4" ry="4" fill="#6e8a5d" transform={`rotate(-30 -4 ${-t})`} />)}
    </g>
  );
}

const ROMAN: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
const roman = (n: number) => { let s = ""; for (const [v, r] of ROMAN) while (n >= v) { s += r; n -= v; } return s; };

/** The couple's crest: a plain shield with their initials, heather either side and a ribbon with the year. viewBox 200×230. */
export function Crest({ initials, year, className = "", style }: { initials: string; year?: number; className?: string; style?: CSSProperties }) {
  const u = useUid();
  const [a, b] = [initials[0] ?? "", initials[1] ?? ""];
  return (
    <svg viewBox="0 0 200 230" className={className} style={style} aria-hidden overflow="visible">
      <defs>
        <linearGradient id={`s${u}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fbfbf6" /><stop offset="1" stopColor="#e4e8dc" /></linearGradient>
        <linearGradient id={`g${u}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8a7a48" /><stop offset=".45" stopColor="#d6c48f" /><stop offset="1" stopColor="#8a7a48" /></linearGradient>
      </defs>
      {[0, 1, 2, 3].map((i) => <Sprig key={`l${i}`} x={46 - i * 3} y={170 - i * 26} rot={-20 - i * 8} />)}
      {[0, 1, 2, 3].map((i) => <Sprig key={`r${i}`} x={154 + i * 3} y={170 - i * 26} rot={20 + i * 8} flip />)}
      <path d="M52 34h96v62c0 40-22 62-48 76-26-14-48-36-48-76z" fill={`url(#s${u})`} stroke={`url(#g${u})`} strokeWidth="3" />
      <path d="M60 42h80v54c0 34-18 52-40 64-22-12-40-30-40-64z" fill="none" stroke="var(--t-ink)" strokeOpacity=".5" strokeWidth=".9" />
      <path d="M60 64h80" stroke="var(--t-ink)" strokeOpacity=".3" strokeWidth=".8" />
      <text x="100" y="58" textAnchor="middle" fill="var(--t-accent)" style={{ fontFamily: F.cinzel, fontSize: 9, letterSpacing: 3 }}>✦ ✦ ✦</text>
      <text x={b ? 88 : 100} y="118" textAnchor="middle" fill="var(--t-ink)" style={{ fontFamily: F.cinzel, fontSize: b ? 40 : 46 }}>{a}</text>
      {b && <text x="113" y="134" textAnchor="middle" fill="var(--t-accent)" style={{ fontFamily: F.cinzel, fontSize: 40 }}>{b}</text>}
      <path d="M24 186c20 8 40-2 76-2s56 10 76 2l-6 18 10 12c-20 8-44-2-80-2s-60 10-80 2l10-12z" fill="var(--t-accent)" />
      <path d="M34 190c22 6 40-2 66-2s44 8 66 2" stroke="#fff" strokeOpacity=".35" fill="none" />
      {year ? <text x="100" y="204" textAnchor="middle" fill="#fbf8ef" style={{ fontFamily: F.cinzel, fontSize: 11, letterSpacing: 4 }}>{roman(year)}</text> : null}
      <path d="M100 6l4 7 8 1-6 5 2 8-8-4-8 4 2-8-6-5 8-1z" fill={`url(#g${u})`} />
    </svg>
  );
}

/** Divider: a thin line with a heather sprig either side of a diamond. viewBox 160×24. */
export function HeatherRule({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 24" className={className} aria-hidden overflow="visible">
      <path d="M8 14h52M100 14h52" stroke="#a8955f" strokeWidth="1" />
      <g transform="translate(66 20) rotate(60)"><Sprig x={0} y={0} rot={0} /></g>
      <g transform="translate(94 20) rotate(-60)"><Sprig x={0} y={0} rot={0} flip /></g>
      <path d="M80 8l5 6-5 6-5-6z" fill="var(--t-accent)" />
    </svg>
  );
}

export const CH_CSS = `
.euch-root{background-color:#eef0e8;background-image:radial-gradient(80% 40% at 50% 0%,rgba(255,255,255,.7),transparent 70%)}
.euch-foil{color:var(--t-ink)}
.euch-band{background:#e3e7dd;box-shadow:inset 0 1px 0 #cfd5c6,inset 0 -1px 0 #cfd5c6}
.euch-tile{background:#f8f9f4;border:1px solid #b9b08a;box-shadow:inset 0 0 0 5px #f8f9f4,inset 0 0 0 6px #d9d3b6}
.euch-mist{animation:euchMist 18s ease-in-out infinite}
@keyframes euchMist{0%,100%{transform:translateX(-30px)}50%{transform:translateX(40px)}}
.euch-win{animation:euchWin 5s ease-in-out infinite}
@keyframes euchWin{0%,100%{opacity:.75}50%{opacity:1}}
.euch-op{position:absolute;inset:0;background:#e9ece6;animation:euchClear 1.6s ease .5s forwards}
@keyframes euchClear{to{background:rgba(233,236,230,0)}}
.euch-cloud{position:absolute;border-radius:50%;background:#fff;filter:blur(40px);opacity:.95}
.euch-c1{left:-20%;top:10%;width:90%;height:50%;animation:euchL 2.8s cubic-bezier(.5,0,.3,1) .2s forwards}
.euch-c2{right:-20%;top:30%;width:90%;height:55%;animation:euchR 2.8s cubic-bezier(.5,0,.3,1) .3s forwards}
.euch-c3{left:10%;bottom:-15%;width:80%;height:50%;animation:euchU 2.8s cubic-bezier(.5,0,.3,1) .4s forwards}
.euch-c4{left:20%;top:-20%;width:60%;height:50%;animation:euchU 2.8s cubic-bezier(.5,0,.3,1) .1s forwards}
@keyframes euchL{to{transform:translate(-60%,-20%);opacity:0}}
@keyframes euchR{to{transform:translate(60%,-25%);opacity:0}}
@keyframes euchU{to{transform:translate(0,-60%);opacity:0}}
@media (prefers-reduced-motion: reduce){.euch-mist,.euch-win{animation:none!important}}
`;
