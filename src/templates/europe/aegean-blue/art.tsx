import { useId, type CSSProperties } from "react";

// Aegean Blue — Cycladic whitewash, cobalt domes and the caldera sea, drawn as minimal line art: thin navy
// strokes over chalk-white volumes, one cobalt accent. All hand-drawn SVG; coordinates are rounded.

const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");
const INK = "#13294b";

type Box = [number, number, number, number]; // x, y, w, h
/** A cubic whitewashed house with a door and a window or two. */
function House({ b, door = true, win = 1 }: { b: Box; door?: boolean; win?: number }) {
  const [x, y, w, h] = b;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#fbfaf6" stroke={INK} strokeOpacity=".5" strokeWidth="1" />
      <rect x={x + w - 8} y={y} width="8" height={h} fill="#e5eaf2" />
      <path d={`M${x - 2} ${y}h${w + 4}`} stroke={INK} strokeOpacity=".55" strokeWidth="1.4" />
      {door && <path d={`M${x + 8} ${y + h}v-${Math.min(26, h - 6)}a7 7 0 0 1 14 0v${Math.min(26, h - 6)}`} fill="var(--t-accent)" opacity=".9" />}
      {Array.from({ length: win }, (_, i) => <rect key={i} x={x + w - 22 - i * 16} y={y + 10} width="9" height="11" rx="1" fill="var(--t-accent)" opacity=".85" />)}
    </g>
  );
}

/** The caldera: sky, a distant island, the sea with glints, the cliff villages and a blue-domed chapel in front. viewBox 1200×750. */
export function Caldera({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const u = useUid();
  const left: Box[] = [[0, 560, 70, 60], [60, 600, 80, 50], [10, 640, 100, 60], [130, 630, 70, 55], [150, 680, 110, 70], [40, 700, 90, 50], [230, 650, 60, 40], [260, 700, 120, 50], [330, 660, 70, 40]];
  const right: Box[] = [[1130, 560, 70, 60], [1050, 595, 90, 55], [1100, 640, 100, 60], [990, 630, 70, 55], [930, 680, 120, 70], [1080, 700, 100, 50], [900, 650, 60, 40], [820, 700, 110, 50], [800, 662, 70, 38]];
  return (
    <svg viewBox="0 0 1200 750" preserveAspectRatio="xMidYMax slice" className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id={`s${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fdfcf8" /><stop offset=".55" stopColor="#f3f6fa" /><stop offset="1" stopColor="#dfe9f5" /></linearGradient>
        <linearGradient id={`w${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5d8ac6" /><stop offset=".35" stopColor="#2f63b0" /><stop offset="1" stopColor="#173a73" /></linearGradient>
        <linearGradient id={`d${u}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--t-accent) 70%, #fff)" }} /><stop offset=".55" style={{ stopColor: "var(--t-accent)" }} /><stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--t-accent) 65%, #000)" }} /></linearGradient>
        <radialGradient id={`g${u}`} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff6dc" stopOpacity=".95" /><stop offset="1" stopColor="#fff6dc" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1200" height="750" fill={`url(#s${u})`} />
      <circle cx="600" cy="452" r="170" fill={`url(#g${u})`} className="euab-sun" />
      <path d="M230 470c40-16 80-30 130-30 40 0 60 14 100 12 50-2 70-24 120-24 60 0 90 26 150 30 40 2 70-10 110-6 40 4 80 14 130 18H230z" fill="#cdd9ea" />
      <path d="M230 470c40-16 80-30 130-30 40 0 60 14 100 12 50-2 70-24 120-24 60 0 90 26 150 30 40 2 70-10 110-6 40 4 80 14 130 18" fill="none" stroke={INK} strokeOpacity=".25" />
      <rect y="470" width="1200" height="280" fill={`url(#w${u})`} />
      <g stroke="#fff" strokeLinecap="round" className="euab-glint">
        {[[520, 500, 60], [640, 512, 40], [470, 530, 30], [700, 540, 70], [560, 560, 50], [420, 580, 40], [760, 590, 36], [600, 610, 80]].map(([x, y, w], i) => <path key={i} d={`M${x} ${y}h${w}`} strokeOpacity={0.35 + (i % 3) * 0.15} strokeWidth="1.4" />)}
      </g>
      <g fill="none" stroke={INK} strokeOpacity=".45" strokeWidth="1.3" strokeLinecap="round" className="euab-gulls">
        <path d="M300 300q8-8 16 0q8-8 16 0" /><path d="M350 270q6-6 12 0q6-6 12 0" /><path d="M860 330q7-7 14 0q7-7 14 0" />
      </g>
      {/* cliffs */}
      <path d="M0 520c40-6 90-2 130 10 60 18 110 10 170 24 60 14 90 36 140 52 30 10 40 40 40 144H0z" fill="#d9c3a5" />
      <path d="M1200 520c-40-6-90-2-130 10-60 18-110 10-170 24-60 14-90 36-140 52-30 10-40 40-40 144h480z" fill="#d6bf9f" />
      <path d="M0 520c40-6 90-2 130 10 60 18 110 10 170 24 60 14 90 36 140 52M1200 520c-40-6-90-2-130 10-60 18-110 10-170 24-60 14-90 36-140 52" fill="none" stroke={INK} strokeOpacity=".35" />
      {left.map((b, i) => <House key={`l${i}`} b={b} win={i % 3 === 0 ? 2 : 1} door={i % 2 === 0} />)}
      {right.map((b, i) => <House key={`r${i}`} b={b} win={i % 3 === 1 ? 2 : 1} door={i % 2 === 1} />)}
      {/* small domes on the hills */}
      <path d="M150 630a22 22 0 0 1 44 0z" fill={`url(#d${u})`} /><path d="M1004 630a22 22 0 0 1 44 0z" fill={`url(#d${u})`} />
      {/* the chapel in front */}
      <g>
        <path d="M470 750V676h260v74" fill="#fbfaf6" stroke={INK} strokeOpacity=".55" />
        <path d="M466 676h268" stroke={INK} strokeOpacity=".6" strokeWidth="1.6" />
        <rect x="530" y="622" width="140" height="54" fill="#fbfaf6" stroke={INK} strokeOpacity=".55" />
        {[548, 584, 620, 646].map((x) => <path key={x} d={`M${x} 664v-18a5 5 0 0 1 10 0v18z`} fill="var(--t-accent)" opacity=".9" />)}
        <path d="M526 624a74 76 0 0 1 148 0z" fill={`url(#d${u})`} />
        <path d="M526 624a74 76 0 0 1 148 0" fill="none" stroke={INK} strokeOpacity=".5" />
        <path d="M560 580c12-18 28-26 40-27" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
        <rect x="592" y="540" width="16" height="10" fill="#fbfaf6" stroke={INK} strokeOpacity=".5" />
        <path d="M600 540v-26M591 522h18" stroke={INK} strokeOpacity=".7" strokeWidth="2" />
        <path d="M566 750v-44a34 34 0 0 1 68 0v44" fill="var(--t-accent)" opacity=".9" />
        {/* bell tower */}
        <path d="M740 750V600h-0l14-24h50l14 24v150z" fill="#fbfaf6" stroke={INK} strokeOpacity=".55" />
        <path d="M752 640v-22a13 13 0 0 1 26 0v22zM784 640v-22a13 13 0 0 1 26 0v22z" fill="#dfe9f5" stroke={INK} strokeOpacity=".5" />
        <circle cx="765" cy="626" r="5" fill="#c9a86a" /><circle cx="797" cy="626" r="5" fill="#c9a86a" />
        <path d="M752 690v-20a13 13 0 0 1 26 0v20zM784 690v-20a13 13 0 0 1 26 0v20z" fill="var(--t-accent)" opacity=".85" />
        <path d="M781 576v-22M773 562h16" stroke={INK} strokeOpacity=".7" strokeWidth="2" />
      </g>
      {/* bougainvillea */}
      <g className="euab-sway">
        {[[478, 676], [492, 668], [470, 690], [505, 680], [488, 700], [462, 708], [518, 670]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7 + (i % 3) * 2} fill={i % 2 ? "#c2457a" : "#d95e93"} opacity=".9" />)}
        <path d="M470 676c10 14 6 40 0 74" stroke="#5f7a52" strokeWidth="2" fill="none" />
      </g>
    </svg>
  );
}

/** A minimal line-art vignette: a blue dome and cross above a line of sea, the sun behind. viewBox 200×160. */
export function DomeVignette({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const u = useUid();
  return (
    <svg viewBox="0 0 200 160" className={className} style={style} aria-hidden>
      <defs><linearGradient id={`d${u}`} x1="0" x2="1"><stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--t-accent) 70%, #fff)" }} /><stop offset="1" style={{ stopColor: "var(--t-accent)" }} /></linearGradient></defs>
      <circle cx="132" cy="92" r="26" fill="none" stroke="#c9a86a" strokeWidth="1" />
      <path d="M6 128h188M30 140h140M60 151h80" stroke="var(--t-accent)" strokeWidth="1.2" strokeLinecap="round" opacity=".7" />
      <path d="M56 128V96h88v32" fill="#fbfaf6" stroke={INK} strokeWidth="1.1" />
      <path d="M62 96a38 40 0 0 1 76 0z" fill={`url(#d${u})`} stroke={INK} strokeWidth="1.1" />
      <path d="M100 56V36M92 44h16" stroke={INK} strokeWidth="1.4" />
      <path d="M90 128v-16a10 10 0 0 1 20 0v16" fill="var(--t-accent)" />
      <path d="M144 128V88l8-10h18l8 10v40" fill="#fbfaf6" stroke={INK} strokeWidth="1.1" />
      <path d="M154 104v-10a7 7 0 0 1 14 0v10z" fill="none" stroke={INK} strokeWidth="1" />
    </svg>
  );
}

/** Small divider: a wave and a dome. viewBox 140×24. */
export function Wave({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 24" className={className} aria-hidden fill="none">
      <path d="M4 16c8-6 14-6 22 0s14 6 22 0M92 16c8-6 14-6 22 0s14 6 22 0" stroke="var(--t-accent)" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M58 18a12 12 0 0 1 24 0z" fill="var(--t-accent)" />
      <path d="M70 6v-4M67 4h6" stroke={INK} strokeWidth="1" />
    </svg>
  );
}

/** One louvred cobalt shutter (CSS + a little SVG) for the opening. */
export function Shutter({ side }: { side: "l" | "r" }) {
  return (
    <div className={`euab-shutter euab-shutter-${side}`}>
      <div className="euab-louvre" style={{ top: "4%", height: "44%" }} />
      <div className="euab-louvre" style={{ top: "52%", height: "44%" }} />
      <span className="euab-latch" style={side === "l" ? { right: "6%" } : { left: "6%" }} />
    </div>
  );
}

export const AB_CSS = `
.euab-root{background-color:#f6f8fc;background-image:radial-gradient(70% 40% at 50% 0%,#ffffff,transparent 70%)}
.euab-ink{color:var(--t-ink)}
.euab-band{background:#ecf2fa}
.euab-sun{animation:euabSun 9s ease-in-out infinite}
@keyframes euabSun{0%,100%{opacity:.85}50%{opacity:1}}
.euab-glint path{animation:euabGlint 4s ease-in-out infinite}
.euab-glint path:nth-child(2n){animation-delay:-1.3s}.euab-glint path:nth-child(3n){animation-delay:-2.6s}
@keyframes euabGlint{0%,100%{opacity:.25}50%{opacity:1}}
.euab-gulls{animation:euabGull 14s ease-in-out infinite}
@keyframes euabGull{0%,100%{transform:translate(0,0)}50%{transform:translate(30px,-10px)}}
.euab-sway{transform-origin:480px 750px;animation:euabSway 6s ease-in-out infinite}
@keyframes euabSway{0%,100%{transform:rotate(-.6deg)}50%{transform:rotate(.6deg)}}
.euab-op{position:absolute;inset:0;perspective:1800px;background:#0e2346}
.euab-op::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#fdfcf8 0%,#e7eef7 52%,#2f63b0 52.2%,#173a73 100%);opacity:0;animation:euabSea 1.2s ease .5s forwards}
@keyframes euabSea{to{opacity:1}}
.euab-shutter{position:absolute;top:0;bottom:0;width:50%;background:#1f4e9c;border:10px solid #f7f6f1;box-shadow:inset 0 0 0 2px #163d7d,inset 0 0 60px rgba(0,0,0,.25);backface-visibility:hidden}
.euab-shutter-l{left:0;transform-origin:0 50%;animation:euabOpenL 1.5s cubic-bezier(.6,0,.25,1) .7s forwards}
.euab-shutter-r{right:0;transform-origin:100% 50%;animation:euabOpenR 1.5s cubic-bezier(.6,0,.25,1) .7s forwards}
@keyframes euabOpenL{70%{opacity:1}to{transform:rotateY(-104deg);opacity:0}}
@keyframes euabOpenR{70%{opacity:1}to{transform:rotateY(104deg);opacity:0}}
.euab-louvre{position:absolute;left:9%;right:9%;border:2px solid #163d7d;background:repeating-linear-gradient(180deg,#2a5cae 0 12px,#18427f 12px 14px,#2f66b8 14px 16px)}
.euab-latch{position:absolute;top:50%;width:8px;height:44px;margin-top:-22px;border-radius:4px;background:#c9a86a}
@media (prefers-reduced-motion: reduce){.euab-sun,.euab-glint path,.euab-gulls{animation:euabGull 14s ease-in-out infinite}
@keyframes euabGull{0%,100%{transform:translate(0,0)}50%{transform:translate(30px,-10px)}}
.euab-sway{animation:none!important}}
`;
