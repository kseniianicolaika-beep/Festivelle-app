// Carousel — a refined vintage merry-go-round: candy-striped canopy, a scalloped valance rimmed with gold bulbs,
// twisted gilt poles and cream horses with raspberry saddles. Opening (CSS-first): the canopy drops in with a
// soft bounce, the bulbs light one after another, then the horses ride up and begin to rise and fall.

export const CR = { cream: "#fbf3e6", ink: "#3d2a2e", muted: "#8a7372", rose: "#e3a3ad", rasp: "#b0485e", gold: "#c9a24a", pale: "#f1d98a", mint: "#a8cbbd", white: "#fffaf0" };

export const CR_VARS = { "--t-bg": CR.cream, "--t-surface": "#fffaf2", "--t-ink": CR.ink, "--t-muted": CR.muted, "--t-accent": CR.rasp, "--t-gold": CR.gold };

export const CR_CSS = `
.cr-paper{background-color:var(--t-bg);background-image:repeating-linear-gradient(90deg,rgba(227,163,173,.13) 0 3.2%,transparent 3.2% 6.4%)}
.cr-stripes{background:repeating-linear-gradient(90deg,var(--t-accent) 0 12px,#fffaf0 12px 24px)}
.cr-pole{background:repeating-linear-gradient(135deg,#a8842f 0 6px,#f1d98a 6px 10px,#c9a24a 10px 16px)}
.cr-bulb{border-radius:9999px;background:#fff3c4;box-shadow:0 0 .7em .15em rgba(255,226,140,.85)}
.cr-drop,.cr-ride,.cr-bob{transform-box:fill-box}
.cr-live .cr-drop,.cr-site .cr-drop{animation:crDrop 1.3s cubic-bezier(.34,1.4,.64,1) both}
.cr-live .cr-bulb,.cr-site .cr-bulb{animation:crLight .5s ease-out both}
.cr-live .cr-ride,.cr-site .cr-ride{animation:crRide 1.4s cubic-bezier(.2,.7,.2,1) both}
.cr-live .cr-bob,.cr-site .cr-bob{animation:crBob 3.2s ease-in-out infinite}
.cr-live .cr-copy>*,.cr-site .cr-up{animation:crUp 1.1s cubic-bezier(.2,.7,.2,1) both}
.cr-copy>*:nth-child(1){animation-delay:1.3s}.cr-copy>*:nth-child(2){animation-delay:1.45s}.cr-copy>*:nth-child(3){animation-delay:1.6s}
.cr-copy>*:nth-child(4){animation-delay:1.75s}.cr-copy>*:nth-child(5){animation-delay:1.9s}.cr-copy>*:nth-child(6){animation-delay:2.05s}
.cr-copy>*:nth-child(7){animation-delay:2.2s}.cr-copy>*:nth-child(8){animation-delay:2.35s}
@keyframes crDrop{from{transform:translateY(-105%)}}
@keyframes crLight{from{background:#a07f45;box-shadow:none}}
@keyframes crRide{from{opacity:0;transform:translateY(30%)}}
@keyframes crBob{0%,100%{transform:translateY(-7%)}50%{transform:translateY(7%)}}
@keyframes crUp{from{opacity:0;transform:translateY(12px);filter:blur(3px)}}
`;

/** A cream carousel horse with a raspberry saddle, facing right, centred on its pole at x=0. viewBox -66 -64 132 112. */
export function Horse({ id }: { id: string }) {
  const o = { stroke: CR.ink, strokeWidth: 1.6, strokeLinejoin: "round" as const };
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#efe2cc" /></linearGradient>
      </defs>
      {/* tail */}
      <path d="M-30 -4 C -46 -10 -52 6 -44 16 C -40 21 -48 28 -54 22 C -50 30 -38 30 -36 20 C -34 12 -40 6 -30 4Z" fill={CR.gold} {...o} strokeWidth={1.2} />
      {/* hind legs */}
      <path d="M-22 6 L-30 24 L-27 40" fill="none" stroke={CR.ink} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-22 6 L-30 24 L-27 40" fill="none" stroke="#f6ecdb" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-12 8 L-14 26 L-6 38" fill="none" stroke={CR.ink} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-12 8 L-14 26 L-6 38" fill="none" stroke="#f6ecdb" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      {/* front legs, prancing */}
      <path d="M18 6 L32 16 L26 28" fill="none" stroke={CR.ink} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 6 L32 16 L26 28" fill="none" stroke="#f6ecdb" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 8 L20 24 L12 32" fill="none" stroke={CR.ink} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 8 L20 24 L12 32" fill="none" stroke="#fffaf0" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      {/* hooves */}
      {[[-27, 40], [-6, 38], [26, 28], [12, 32]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.6" fill={CR.gold} stroke={CR.ink} strokeWidth="1" />)}
      {/* body, neck, head */}
      <path d="M-32 -2 C -32 -16 -16 -18 0 -16 C 10 -15 18 -18 22 -24 C 28 -34 30 -42 36 -50 C 42 -58 54 -58 60 -50 L 65 -40 C 66 -35 60 -33 56 -36 L 48 -38 C 44 -28 40 -14 32 0 C 26 10 12 12 0 12 C -16 12 -32 12 -32 -2Z" fill={`url(#${id}-b)`} {...o} />
      <path d="M41 -57 L43 -66 L48 -56Z" fill="#fffaf0" {...o} strokeWidth={1.2} />
      <circle cx="51" cy="-48" r="1.8" fill={CR.ink} />
      <path d="M56 -44 L62 -38 M46 -50 C 50 -44 56 -40 64 -40" fill="none" stroke={CR.gold} strokeWidth="1.6" />
      {/* mane */}
      {[[38, -54], [34, -46], [30, -38], [27, -30], [24, -22]].map(([x, y], i) => <circle key={i} cx={x - 4} cy={y} r="5" fill={CR.gold} stroke={CR.ink} strokeWidth=".9" />)}
      {/* saddle + blanket */}
      <path d="M-18 -15 C -18 -4 6 -4 8 -15 L 8 -2 C 4 6 -14 6 -18 -2Z" fill={CR.mint} stroke={CR.ink} strokeWidth="1" />
      <path d="M-14 -16 C -10 -26 4 -26 6 -16 C 2 -12 -10 -12 -14 -16Z" fill="var(--t-accent)" stroke={CR.ink} strokeWidth="1.1" />
      <path d="M-18 -2 C -14 6 4 6 8 -2" fill="none" stroke={CR.gold} strokeWidth="2" strokeDasharray="1 3" strokeLinecap="round" />
      <path d="M-4 -12 V4" stroke={CR.gold} strokeWidth="1.4" />
      <circle cx="-4" cy="6" r="2.2" fill={CR.gold} />
    </g>
  );
}

/** A pole with a horse that rides in, then rises and falls. Fills its absolutely-positioned parent's height. */
export function HorsePole({ id, flip = false, delay = 0, phase = 0, width = "26cqw", horseAt = "52%" }: { id: string; flip?: boolean; delay?: number; phase?: number; width?: string; horseAt?: string }) {
  return (
    <div className="pointer-events-none absolute inset-y-0" style={{ width, left: "50%", marginLeft: `calc(${width} / -2)` }} aria-hidden>
      <div className="cr-pole absolute inset-y-0 left-1/2 w-[7%] -translate-x-1/2 rounded-full shadow-[0_0_0_1px_rgba(61,42,46,.25)]" />
      <div className="cr-ride absolute inset-x-0" style={{ top: horseAt, animationDelay: `${delay}s` }}>
        <div className="cr-bob" style={{ animationDelay: `${delay + 1.2 + phase}s` }}>
          <svg viewBox="-66 -68 132 112" className="block w-full" style={{ transform: `translateY(-50%) ${flip ? "scaleX(-1)" : ""}` }}><Horse id={id} /></svg>
        </div>
      </div>
    </div>
  );
}

/** Canopy edge: candy stripes, a gilt rail of bulbs, scalloped valance. `h` = scallop height. */
export function Valance({ bulbs = 16, h = "5cqw", stripe = "6cqw", bulb = "1.6cqw", delay = 0.9 }: { id?: string; bulbs?: number; h?: string; stripe?: string; bulb?: string; delay?: number }) {
  return (
    <div className="cr-drop relative w-full" aria-hidden>
      <div className="cr-stripes w-full" style={{ height: stripe, boxShadow: "inset 0 -0.6em 1em -0.6em rgba(61,42,46,.25)" }} />
      <div className="relative flex w-full items-center justify-around border-y border-[#8d6d2a]" style={{ background: "linear-gradient(#e6c879,#b8902f)", height: `calc(${bulb} * 2.2)` }}>
        {Array.from({ length: bulbs }, (_, i) => <span key={i} className="cr-bulb block" style={{ width: bulb, height: bulb, animationDelay: `${(delay + i * 0.07).toFixed(2)}s` }} />)}
      </div>
      <svg className="block w-full" style={{ height: h }} preserveAspectRatio="none" viewBox="0 0 100 10">
        {Array.from({ length: Math.max(4, Math.round(bulbs / 2)) }, (_, i) => {
          const w = 100 / Math.max(4, Math.round(bulbs / 2));
          const x = i * w;
          return <path key={i} d={`M${x.toFixed(2)} 0 Q ${(x + w / 2).toFixed(2)} 19 ${(x + w).toFixed(2)} 0Z`} fill={i % 2 ? CR.white : "var(--t-accent)"} stroke={CR.gold} strokeWidth=".35" vectorEffect="non-scaling-stroke" />;
        })}
      </svg>
    </div>
  );
}

/** The whole carousel for the website hero. viewBox 0 0 400 330. */
export function Carousel({ id, className = "", style }: { id: string; className?: string; style?: React.CSSProperties }) {
  const wedges = 12;
  return (
    <svg viewBox="0 0 400 330" className={className} style={style} aria-hidden>
      {/* roof */}
      <g className="cr-drop">
        {Array.from({ length: wedges }, (_, i) => {
          const x0 = 14 + (i * 372) / wedges, x1 = 14 + ((i + 1) * 372) / wedges;
          return <path key={i} d={`M200 22 L${x0.toFixed(1)} 92 L${x1.toFixed(1)} 92Z`} fill={i % 2 ? CR.white : "var(--t-accent)"} stroke={CR.ink} strokeOpacity=".25" strokeWidth=".6" />;
        })}
        <rect x="8" y="90" width="384" height="14" rx="2" fill={CR.gold} stroke="#8d6d2a" strokeWidth="1" />
        {Array.from({ length: 19 }, (_, i) => <circle key={i} cx={20 + i * 20} cy="97" r="3.2" fill="#fff3c4" />)}
        {Array.from({ length: 12 }, (_, i) => {
          const w = 384 / 12, x = 8 + i * w;
          return <path key={`s${i}`} d={`M${x.toFixed(1)} 104 Q ${(x + w / 2).toFixed(1)} 128 ${(x + w).toFixed(1)} 104Z`} fill={i % 2 ? CR.white : "var(--t-accent)"} stroke={CR.gold} strokeWidth="1.2" />;
        })}
        <path d="M200 22 V4" stroke={CR.gold} strokeWidth="2" />
        <circle cx="200" cy="22" r="6" fill={CR.gold} stroke="#8d6d2a" />
        <path d="M200 4 L222 10 L200 16Z" fill={CR.mint} stroke={CR.ink} strokeWidth=".8" />
      </g>
      {/* centre column */}
      <rect x="186" y="112" width="28" height="178" fill={CR.white} stroke={CR.ink} strokeOpacity=".3" />
      <rect x="190" y="116" width="20" height="170" fill={CR.mint} opacity=".55" />
      {/* poles */}
      {[86, 314].map((x) => <rect key={x} x={x - 3} y="112" width="6" height="178" fill={CR.gold} />)}
      <rect x="197" y="112" width="6" height="178" fill={CR.gold} />
      {/* horses: side pair behind, centre in front */}
      <g transform="translate(86 196) scale(.72)"><g className="cr-ride" style={{ animationDelay: "1.4s" }}><g className="cr-bob" style={{ animationDelay: "2.6s" }}><Horse id={`${id}a`} /></g></g></g>
      <g transform="translate(314 196) scale(-.72 .72)"><g className="cr-ride" style={{ animationDelay: "1.6s" }}><g className="cr-bob" style={{ animationDelay: "3.4s" }}><Horse id={`${id}b`} /></g></g></g>
      <g transform="translate(200 206) scale(.95)"><g className="cr-ride" style={{ animationDelay: "1.2s" }}><g className="cr-bob" style={{ animationDelay: "3s" }}><Horse id={`${id}c`} /></g></g></g>
      {/* platform */}
      <path d="M14 290 H386 L376 312 H24Z" fill={CR.gold} stroke="#8d6d2a" />
      <rect x="24" y="312" width="352" height="12" fill="var(--t-accent)" />
      {Array.from({ length: 22 }, (_, i) => <rect key={i} x={24 + i * 16} y="312" width="8" height="12" fill={CR.white} />)}
    </svg>
  );
}

/** A small gilded star-and-ribbon divider. */
export function Flourish({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 200 20" className={className} style={style} aria-hidden>
      <path d="M8 10 H78 M122 10 H192" stroke="var(--t-gold)" strokeWidth="1.2" />
      <path d="M82 10 Q 91 2 100 10 Q 109 18 118 10" fill="none" stroke="var(--t-accent)" strokeWidth="1.6" />
      <path d="M100 3 L102 8 L107 10 L102 12 L100 17 L98 12 L93 10 L98 8Z" fill="var(--t-gold)" />
    </svg>
  );
}
