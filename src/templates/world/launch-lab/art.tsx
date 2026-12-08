// Launch Lab — a living gradient mesh (violet, electric blue, coral) over a perspective grid floor, a frosted-glass
// device and a T-minus countdown. Opening (CSS-first): the mesh blooms out of black, the floor scrolls in, the glass
// device rises and sharpens, the name unmasks from below and the countdown digits flip down.

export const LL = { night: "#07071a", violet: "#7b5cff", blue: "#2f7bff", coral: "#ff6b5a", ink: "#f3f1ff", muted: "#a3a0c9" };

export const LL_VARS = { "--t-bg": LL.night, "--t-surface": "#121233", "--t-ink": LL.ink, "--t-muted": LL.muted, "--t-accent": LL.violet, "--t-gold": LL.coral };

export const LL_CSS = `
.ll-bg{background:var(--t-bg)}
.ll-blob{position:absolute;border-radius:50%;mix-blend-mode:screen}
.ll-live .ll-bloom,.ll-site .ll-bloom{animation:llBloom 2.2s cubic-bezier(.16,1,.3,1) both}
.ll-live .ll-blob,.ll-site .ll-blob{animation:llDrift 14s ease-in-out infinite alternate}
.ll-live .ll-floor,.ll-site .ll-floor{animation:llFloorIn 1.6s cubic-bezier(.16,1,.3,1) .2s both}
.ll-live .ll-lines,.ll-site .ll-lines{animation:llScroll 3.5s linear infinite}
.ll-live .ll-glass,.ll-site .ll-glass{animation:llGlass 1.5s cubic-bezier(.16,1,.3,1) .5s both}
.ll-live .ll-mask>*,.ll-site .ll-mask>*{animation:llUnmask 1.3s cubic-bezier(.16,1,.3,1) .95s both}
.ll-live .ll-flip,.ll-site .ll-flip{animation:llFlip .9s cubic-bezier(.2,.7,.2,1) both}
.ll-live .ll-up,.ll-site .ll-up{animation:llUp 1.1s cubic-bezier(.2,.7,.2,1) both}
.ll-live .ll-scan,.ll-site .ll-scan{animation:llScan 5s ease-in-out 2s infinite}
.ll-live .ll-ring,.ll-site .ll-ring{animation:llTilt 9s ease-in-out infinite alternate}
.ll-live .ll-ring2,.ll-site .ll-ring2{animation:llTilt 12s ease-in-out -3s infinite alternate-reverse}
.ll-ring,.ll-ring2{transform-box:view-box;transform-origin:50% 50%;transform:rotate(-14deg)}
@keyframes llTilt{from{transform:rotate(-20deg)}to{transform:rotate(8deg)}}
.ll-mask{overflow:hidden;display:block}
.ll-mask>*{display:block}
.ll-flip{display:inline-block;transform-origin:50% 0;backface-visibility:hidden}
@keyframes llBloom{from{opacity:0;transform:scale(.35)}}
@keyframes llDrift{0%{transform:translate(0,0) scale(1)}50%{transform:translate(8%,-6%) scale(1.12)}100%{transform:translate(-6%,5%) scale(.94)}}
@keyframes llFloorIn{from{opacity:0;transform:translateY(30%)}}
@keyframes llScroll{from{background-position:0 0}to{background-position:0 64px}}
@keyframes llGlass{from{opacity:0;transform:translateY(12%) scale(.96);filter:blur(10px)}}
@keyframes llUnmask{from{transform:translateY(105%)}}
@keyframes llFlip{from{transform:perspective(400px) rotateX(-95deg);opacity:0}}
@keyframes llUp{from{opacity:0;transform:translateY(14px)}}
@keyframes llScan{0%,100%{transform:translateX(-120%)}50%{transform:translateX(120%)}}
`;

/** The gradient mesh: blurred blobs that bloom, then drift. `blur` is a CSS length (cqw in cards, px on the site). */
export function Mesh({ blur, className = "" }: { blur: string; className?: string }) {
  const blobs = [
    { c: "var(--t-accent)", x: "-12%", y: "-8%", s: "70%", d: "0s" },
    { c: LL.blue, x: "45%", y: "8%", s: "62%", d: "-4s" },
    { c: "var(--t-gold)", x: "18%", y: "38%", s: "52%", d: "-8s" },
    { c: "#c04cff", x: "62%", y: "48%", s: "44%", d: "-11s" },
  ];
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {blobs.map((b, i) => (
        <div key={i} className="ll-bloom absolute" style={{ left: b.x, top: b.y, width: b.s, aspectRatio: "1", animationDelay: `${i * 0.12}s` }}>
          <div className="ll-blob inset-0" style={{ background: `radial-gradient(circle at 50% 50%, ${b.c} 0%, transparent 68%)`, filter: `blur(${blur})`, opacity: 0.85, animationDelay: b.d }} />
        </div>
      ))}
      <div className="absolute inset-0" style={{ background: "radial-gradient(120% 90% at 50% 40%, transparent 30%, rgba(7,7,26,.75) 100%)" }} />
    </div>
  );
}

/** Perspective grid floor that scrolls toward the viewer. Fills the bottom `h` of its parent. */
export function Floor({ h = "34%", cell = 32 }: { h?: string; cell?: number }) {
  return (
    <div aria-hidden className="ll-floor pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden" style={{ height: h, perspective: "260px" }}>
      <div className="absolute inset-x-[-60%] bottom-[-20%] top-0" style={{ transform: "rotateX(62deg)", transformOrigin: "50% 100%" }}>
        <div
          className="ll-lines absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(rgba(150,140,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(150,140,255,.5) 1px, transparent 1px)`,
            backgroundSize: `${cell}px ${cell}px`,
            maskImage: "linear-gradient(to top, #000 10%, transparent 95%)",
            WebkitMaskImage: "linear-gradient(to top, #000 10%, transparent 95%)",
          }}
        />
      </div>
    </div>
  );
}

/** The "product": a glass orb inside two tilted orbit rings that turn slowly. viewBox 0 0 200 200. */
export function Orb({ id, className = "", style }: { id: string; className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 200 200" className={`ll-glass ${className}`} style={style} aria-hidden>
      <defs>
        <radialGradient id={`${id}-o`} cx="38%" cy="32%" r="70%">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".95" />
          <stop offset=".25" stopColor="#c9b8ff" stopOpacity=".8" />
          <stop offset=".6" stopColor="#5a4bd8" stopOpacity=".55" />
          <stop offset="1" stopColor="#1a1450" stopOpacity=".2" />
        </radialGradient>
        <linearGradient id={`${id}-r`} x1="0" x2="1">
          <stop offset="0" stopColor="#7b5cff" />
          <stop offset=".5" stopColor="#2f7bff" />
          <stop offset="1" stopColor="#ff6b5a" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="66" fill="#7b5cff" opacity=".16" />
      <g className="ll-ring"><ellipse cx="100" cy="100" rx="94" ry="26" fill="none" stroke={`url(#${id}-r)`} strokeWidth="1.8" /></g>
      <circle cx="100" cy="100" r="46" fill={`url(#${id}-o)`} />
      <circle cx="100" cy="100" r="46" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth=".8" />
      <ellipse cx="84" cy="80" rx="14" ry="8" fill="#fff" opacity=".55" />
      <g className="ll-ring2"><ellipse cx="100" cy="100" rx="80" ry="14" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="1" strokeDasharray="2 5" /></g>
    </svg>
  );
}

/** A thin gradient bar (violet → blue → coral) with a travelling scan highlight. */
export function Bar({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div aria-hidden className={`relative overflow-hidden rounded-full ${className}`} style={{ background: `linear-gradient(90deg, var(--t-accent), ${LL.blue}, var(--t-gold))`, ...style }}>
      <div className="ll-scan absolute inset-y-0 w-1/3" style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,.85), transparent)", transform: "translateX(-120%)" }} />
    </div>
  );
}

/** Corner brackets like a viewfinder. */
export function Brackets({ color = "rgba(243,241,255,.55)", size = "4cqw", w = 1.5 }: { color?: string; size?: string; w?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <span className="absolute left-0 top-0" style={{ width: size, height: size, borderLeft: `${w}px solid ${color}`, borderTop: `${w}px solid ${color}` }} />
      <span className="absolute right-0 top-0" style={{ width: size, height: size, borderRight: `${w}px solid ${color}`, borderTop: `${w}px solid ${color}` }} />
      <span className="absolute bottom-0 left-0" style={{ width: size, height: size, borderLeft: `${w}px solid ${color}`, borderBottom: `${w}px solid ${color}` }} />
      <span className="absolute bottom-0 right-0" style={{ width: size, height: size, borderRight: `${w}px solid ${color}`, borderBottom: `${w}px solid ${color}` }} />
    </div>
  );
}
