import { useId, type CSSProperties } from "react";

// Nordic Minimal — hairline birch trunks, a fjord horizon in three thin lines, a low pale sun and generous white
// space. Everything is drawn with 1px strokes; the only solid marks are the birch lenticels.

const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");

type Trunk = { x: number; w: number; top: number; lean: number; marks: number[] };
const TRUNKS: Trunk[] = [
  { x: 40, w: 16, top: 30, lean: -4, marks: [80, 132, 190, 262, 330, 404, 470, 540] },
  { x: 108, w: 22, top: 0, lean: 3, marks: [56, 118, 170, 236, 300, 352, 420, 500, 560] },
  { x: 170, w: 12, top: 90, lean: 6, marks: [140, 210, 286, 360, 440, 520] },
  { x: 222, w: 18, top: 50, lean: -2, marks: [100, 160, 226, 300, 372, 452, 530] },
  { x: 270, w: 10, top: 140, lean: 4, marks: [200, 270, 350, 430, 510] },
];

/** A stand of birch trunks rising from the bottom edge. viewBox 300×600. */
export function Birches({ className = "", style, rise = false }: { className?: string; style?: CSSProperties; rise?: boolean }) {
  const u = useUid();
  return (
    <svg viewBox="0 0 300 600" className={className} style={style} aria-hidden overflow="visible">
      <defs>
        <linearGradient id={`b${u}`} x1="0" x2="1"><stop offset="0" stopColor="#ffffff" /><stop offset=".6" stopColor="#f2f3f4" /><stop offset="1" stopColor="#d9dde1" /></linearGradient>
      </defs>
      {TRUNKS.map((t, i) => {
        const x2 = t.x + t.lean;
        return (
          <g key={i} className={rise ? "eunm-rise" : undefined} style={rise ? ({ "--d": `${0.15 * i}s` } as CSSProperties) : undefined}>
            <path d={`M${t.x} 600L${x2} ${t.top}h${t.w}L${t.x + t.w} 600Z`} fill={`url(#b${u})`} stroke="#aeb5bc" strokeWidth=".8" />
            {t.marks.map((m, j) => {
              const k = (m - t.top) / (600 - t.top);
              const xl = Math.round((x2 + (t.x - x2) * k) * 10) / 10;
              const len = Math.round(t.w * (j % 3 === 0 ? 0.7 : j % 2 ? 0.45 : 0.3) * 10) / 10;
              const off = j % 2 ? t.w - len : 0;
              return <path key={j} d={`M${xl + off} ${m}h${len}`} stroke="#2a2f35" strokeWidth={j % 3 === 0 ? 2.4 : 1.4} strokeLinecap="round" opacity=".78" />;
            })}
            {i % 2 === 0 && (
              <g>
                <path d={`M${x2 + t.w} ${t.top + 60}l26-22M${x2} ${t.top + 110}l-22-16`} fill="none" stroke="#9aa3ab" strokeWidth=".8" />
                {[[x2 + t.w + 26, t.top + 38], [x2 + t.w + 18, t.top + 46], [x2 - 22, t.top + 94], [x2 - 14, t.top + 101]].map(([lx, ly], k) => <ellipse key={k} cx={lx} cy={ly} rx="3.4" ry="2" transform={`rotate(${k % 2 ? 30 : -30} ${lx} ${ly})`} fill="#aab6a2" />)}
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Fjord horizon: three ridge lines, a sun, a still water line. viewBox 600×200. */
export function Fjord({ className = "", style, draw = false }: { className?: string; style?: CSSProperties; draw?: boolean }) {
  return (
    <svg viewBox="0 0 600 200" className={className} style={style} aria-hidden fill="none" overflow="visible">
      <circle cx="150" cy="96" r="40" fill="var(--t-accent)" opacity=".13" />
      <g className={draw ? "eu-draw" : undefined} style={{ "--len": 900, "--dur": "2.8s" } as CSSProperties} stroke="var(--t-ink)" strokeLinecap="round">
        <circle cx="150" cy="96" r="40" stroke="var(--t-accent)" strokeWidth="1" />
        <path d="M0 150L70 104l38 22 62-56 54 40 40-28 70 52 44-30 66 46 40-18 52 30 64-30" strokeWidth="1" />
        <path d="M0 158l90-24 60 14 80-30 70 26 66-18 72 22 82-14 80 16" strokeWidth=".7" opacity=".55" />
        <path d="M0 160h600" strokeWidth="1" />
        <path d="M60 172h140M260 172h90M410 172h130M120 184h80M330 184h120" strokeWidth=".6" opacity=".45" />
      </g>
    </svg>
  );
}

/** Thin rule with a tiny accent square. viewBox 120×10. */
export function Rule({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 10" className={className} aria-hidden>
      <path d="M0 5h52M68 5h52" stroke="currentColor" strokeWidth="1" />
      <rect x="57" y="2" width="6" height="6" fill="var(--t-accent)" />
    </svg>
  );
}

export const NM_CSS = `
.eunm-root{background:#f6f6f3}
.eunm-ink{color:var(--t-ink)}
.eunm-band{background:#eeefec}
.eunm-tile{background:#fff;border:1px solid #d9dcdf}
.eunm-line{position:absolute;background:var(--t-ink)}
.eunm-op{position:absolute;inset:0;background:#f6f6f3;animation:eunmOp .9s ease 2.1s forwards}
@keyframes eunmOp{to{opacity:0}}
.eunm-h{left:8%;right:8%;top:50%;height:1px;transform-origin:0 50%;transform:scaleX(0);animation:eunmX 1.1s cubic-bezier(.7,0,.2,1) .2s forwards}
.eunm-v{top:18%;bottom:18%;left:50%;width:1px;transform-origin:50% 0;transform:scaleY(0);animation:eunmY .9s cubic-bezier(.7,0,.2,1) .9s forwards}
@keyframes eunmX{to{transform:scaleX(1)}}
@keyframes eunmY{to{transform:scaleY(1)}}
.eunm-sq{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px 0 0 -5px;background:var(--t-accent);transform:scale(0);animation:eunmSq .5s ease 1.5s forwards}
@keyframes eunmSq{to{transform:scale(1)}}
.eunm-rise{transform-box:fill-box;transform-origin:50% 100%;animation:eunmRise 1.8s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--hd,0s) + var(--d,0s))}
@keyframes eunmRise{from{transform:scaleY(0);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion: reduce){.eunm-rise{animation:none!important}}
`;
