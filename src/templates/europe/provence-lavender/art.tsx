import { useId, type CSSProperties } from "react";

// Provence Lavender — lavender rows converging on a hazy horizon, a stone mas and a lone tree, a low pale sun,
// and hand-drawn sprigs tied with a ribbon. Hand-drawn SVG; trig coordinates are rounded.

const r1 = (n: number) => Math.round(n * 10) / 10;
const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");

const VP = { x: 600, y: 210 };
const ROWS = Array.from({ length: 23 }, (_, k) => k - 11);

/** The field. viewBox 1200×500, horizon at y≈210. */
export function Field({ className = "", style, sun = true }: { className?: string; style?: CSSProperties; sun?: boolean }) {
  const u = useUid();
  return (
    <svg viewBox="0 0 1200 500" preserveAspectRatio="xMidYMax slice" className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id={`r${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9a6d6" /><stop offset=".5" stopColor="#9277bd" /><stop offset="1" stopColor="#6c4f9a" /></linearGradient>
        <linearGradient id={`g${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c8cdb0" /><stop offset="1" stopColor="#8e9a72" /></linearGradient>
        <radialGradient id={`s${u}`} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff8ea" /><stop offset=".35" stopColor="#fde9d2" stopOpacity=".85" /><stop offset="1" stopColor="#f7dccc" stopOpacity="0" /></radialGradient>
        <linearGradient id={`h${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6ece8" stopOpacity="0" /><stop offset=".35" stopColor="#f6ece8" stopOpacity=".8" /><stop offset="1" stopColor="#f6ece8" stopOpacity="0" /></linearGradient>
      </defs>
      {sun && <circle cx={VP.x} cy={VP.y - 20} r="190" fill={`url(#s${u})`} />}
      {sun && <circle cx={VP.x} cy={VP.y - 6} r="44" fill="#fff6e6" opacity=".95" />}
      <path d="M0 196C160 170 300 180 430 192S760 178 900 186 1100 170 1200 182V214H0Z" fill="#c7bfdc" opacity=".8" />
      <path d="M0 206C200 194 420 204 600 206S1000 196 1200 204V220H0Z" fill="#b8b9a6" opacity=".7" />
      {/* the mas and its tree */}
      <g transform="translate(250 176)">
        <rect x="0" y="12" width="64" height="24" fill="#e9dcc8" />
        <path d="M-4 13L28 2 68 13Z" fill="#c48c6c" />
        <rect x="40" y="0" width="18" height="36" fill="#e3d4bd" />
        <path d="M38 1L49-6 60 1Z" fill="#b87e5e" />
        <rect x="10" y="20" width="6" height="8" fill="#8a7a8c" /><rect x="26" y="20" width="6" height="8" fill="#8a7a8c" />
        <path d="M86 36v-14" stroke="#6d6250" strokeWidth="2.4" />
        <ellipse cx="86" cy="14" rx="18" ry="14" fill="#7e8c62" />
      </g>
      <path d="M0 214H1200V500H0Z" fill={`url(#g${u})`} />
      {ROWS.map((i) => {
        const sp = 118, w = 0.34;
        const bx1 = r1(VP.x + (i - w) * sp * 1.4), bx2 = r1(VP.x + (i + w) * sp * 1.4);
        const tx1 = r1(VP.x + (i - w) * 3.6), tx2 = r1(VP.x + (i + w) * 3.6);
        return <path key={i} d={`M${tx1} 214L${tx2} 214L${bx2} 520L${bx1} 520Z`} fill={`url(#r${u})`} />;
      })}
      {ROWS.map((i) => {
        const bx = r1(VP.x + i * 118 * 1.4), tx = r1(VP.x + i * 3.6);
        return <path key={i} d={`M${tx} 214L${bx} 520`} stroke="#4f3a78" strokeWidth="5" strokeDasharray="2 7" strokeLinecap="round" opacity=".35" fill="none" />;
      })}
      <rect x="0" y="196" width="1200" height="74" fill={`url(#h${u})`} />
    </svg>
  );
}

/** Line-art of the rows for the opening (no fills). viewBox 1200×500. */
export function FieldLines({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 500" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <path className="eupl-line" d="M0 214H1200" stroke="#8e6bb8" strokeWidth="1.2" fill="none" style={{ "--l": 1300 } as CSSProperties} />
      {ROWS.map((i, k) => {
        const bx = r1(VP.x + i * 118 * 1.4), tx = r1(VP.x + i * 3.6);
        return <path key={i} className="eupl-line" d={`M${bx} 520L${tx} 214`} stroke="#8e6bb8" strokeWidth="1.6" fill="none" style={{ "--l": 900, animationDelay: `${0.2 + Math.abs(i) * 0.05 + k * 0}s` } as CSSProperties} />;
      })}
    </svg>
  );
}

/** One hand-drawn lavender stem: a line with buds near the top. */
function Stem({ x, y, len, ang, bud = "#8e6bb8", dark = "#6c4f9a" }: { x: number; y: number; len: number; ang: number; bud?: string; dark?: string }) {
  const a = (ang * Math.PI) / 180;
  const ex = r1(x + Math.cos(a) * len), ey = r1(y + Math.sin(a) * len);
  const buds = Array.from({ length: 9 }, (_, i) => {
    const t = 0.55 + (i / 8) * 0.45;
    const bx = r1(x + Math.cos(a) * len * t), by = r1(y + Math.sin(a) * len * t);
    const side = i % 2 ? 1 : -1;
    const na = a + (side * Math.PI) / 2;
    const off = 2.6 * (1 - (i / 8) * 0.5);
    return { x: r1(bx + Math.cos(na) * off), y: r1(by + Math.sin(na) * off), rot: r1(ang + 90 + side * 22), s: 1 - i * 0.05 };
  });
  return (
    <g>
      <path d={`M${x} ${y}L${ex} ${ey}`} stroke="#7f8f68" strokeWidth="1.3" strokeLinecap="round" />
      {buds.map((b, i) => <ellipse key={i} cx={b.x} cy={b.y} rx={r1(2.6 * b.s)} ry={r1(4.6 * b.s)} transform={`rotate(${b.rot} ${b.x} ${b.y})`} fill={i % 3 ? bud : dark} opacity=".92" />)}
    </g>
  );
}

/** A bunch of lavender tied with a satin ribbon (accent). viewBox 200×260. */
export function Bundle({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const stems = [-122, -114, -106, -99, -92, -85, -78, -70, -62];
  return (
    <svg viewBox="0 0 200 260" className={className} style={style} aria-hidden overflow="visible">
      {stems.map((ang, i) => <Stem key={i} x={100} y={200} len={150 + (i % 3) * 18 - Math.abs(i - 4) * 6} ang={ang} />)}
      {[-96, -84].map((ang, i) => <Stem key={`b${i}`} x={100} y={200} len={124} ang={ang} bud="#a891cf" />)}
      <path d="M100 200l-14 52M100 200l-4 56M100 200l8 54M100 200l16 48" stroke="#7f8f68" strokeWidth="1.4" />
      <g transform="translate(100 196)" fill="var(--t-accent)">
        <path d="M0 0c-18-16-42-12-42 0s24 14 42 0z" opacity=".9" />
        <path d="M0 0c18-16 42-12 42 0s-24 14-42 0z" opacity=".9" />
        <path d="M-2 2c-8 20-18 34-30 52 8-2 14 0 18 4 6-20 10-36 12-56zM2 2c8 20 14 34 22 52-8-2-14 0-18 4-2-20-4-36-4-56z" opacity=".8" />
        <ellipse rx="7" ry="6" />
      </g>
    </svg>
  );
}

/** A loose spray of stems rising from the bottom edge (corner botanical). viewBox 220×260. */
export function Spray({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 220 260" className={className} style={style} aria-hidden overflow="visible">
      {[-112, -100, -88, -76, -64].map((ang, i) => <Stem key={i} x={60 + i * 10} y={258} len={170 + (i % 2) * 40} ang={ang} />)}
      {[[40, 230, -20], [150, 236, 30], [96, 220, -40]].map(([x, y, rot], i) => <ellipse key={i} cx={x} cy={y} rx="5" ry="22" transform={`rotate(${rot} ${x} ${y})`} fill="#a3b08a" opacity=".85" />)}
    </svg>
  );
}

/** Divider: a single sprig lying flat. viewBox 160×24. */
export function Sprig({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 24" className={className} aria-hidden>
      <Stem x={20} y={14} len={120} ang={-2} />
      <circle cx="16" cy="14" r="2" fill="var(--t-accent)" />
    </svg>
  );
}

export const PL_CSS = `
.eupl-root{background-color:#f5f1f8}
.eupl-sky{background:linear-gradient(180deg,#e7dff1 0%,#f3e7ea 46%,#f8ece2 62%,#f5f1f8 100%)}
.eupl-band{background-color:#efe9f3;background-image:radial-gradient(40% 60% at 0% 0%,rgba(163,176,138,.16),transparent 70%),radial-gradient(40% 60% at 100% 100%,rgba(142,107,184,.12),transparent 70%)}
.eupl-wash{background-image:radial-gradient(45% 30% at 8% 6%,rgba(185,166,214,.35),transparent 70%),radial-gradient(40% 28% at 96% 96%,rgba(163,176,138,.32),transparent 70%),radial-gradient(30% 22% at 92% 10%,rgba(240,210,200,.35),transparent 70%)}
.eupl-tile{background:rgba(255,255,255,.62);border:1px solid #d8cde6;border-radius:18px 18px 18px 18px/22px 22px 22px 22px}
.eupl-op{position:absolute;inset:0;background:linear-gradient(180deg,#f3ecf6,#f8eee6)}
.eupl-line{stroke-dasharray:var(--l,900);stroke-dashoffset:var(--l,900);animation:euplDraw 1.5s cubic-bezier(.5,0,.2,1) forwards;animation-delay:.2s}
@keyframes euplDraw{to{stroke-dashoffset:0}}
.eupl-sun{position:absolute;left:50%;bottom:52%;width:min(30vw,170px);aspect-ratio:1;margin-left:min(-15vw,-85px);border-radius:50%;background:radial-gradient(circle,#fff6e6 0 30%,rgba(253,233,210,.7) 50%,rgba(253,233,210,0) 70%);transform:translateY(30vh) scale(.6);opacity:0;animation:euplSun 1.6s cubic-bezier(.2,.7,.2,1) .9s forwards}
@keyframes euplSun{to{transform:none;opacity:1}}
.eupl-sway{transform-origin:50% 100%;animation:euplSway 6s ease-in-out infinite}
@keyframes euplSway{0%,100%{transform:rotate(-1.4deg)}50%{transform:rotate(1.4deg)}}
@media (prefers-reduced-motion: reduce){.eupl-sway{animation:none!important}}
`;
