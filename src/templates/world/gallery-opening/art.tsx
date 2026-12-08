// Gallery Opening — a white cube. A ceiling track with three spots clicks on one by one, light pools bloom on the
// wall and a bold abstract canvas slides onto its hook. Wall-label typography. Original abstract art, no assets.
// CSS-first opening: keyframes animate FROM the dark/empty state; base styles are the final frame.

export const GO = { wall: "#f3f2ee", ink: "#121212", muted: "#76736c", cobalt: "#1d3fe0", coral: "#ff5b3a", ochre: "#e8b43a", floor: "#d9d5cc" };

export const GO_VARS = { "--t-bg": GO.wall, "--t-surface": "#fbfaf7", "--t-ink": GO.ink, "--t-muted": GO.muted, "--t-accent": GO.cobalt, "--t-gold": GO.coral };

export const GO_CSS = `
.go-wall{background:linear-gradient(180deg,#ecebe6 0%,var(--t-bg) 30%,var(--t-bg) 100%)}
.go-pool{position:absolute;top:0;width:46%;height:88%;translate:-50% 0;background:radial-gradient(50% 60% at 50% 10%,rgba(255,247,226,.95),rgba(255,247,226,0) 70%),radial-gradient(40% 46% at 50% 52%,rgba(255,240,205,.55),rgba(255,240,205,0) 75%);pointer-events:none;mix-blend-mode:multiply}
.go-dim{position:absolute;inset:0;background:#1b1b1d;pointer-events:none}
.go-live .go-dim,.go-site .go-dim{animation:goDim 1.6s steps(1,end) .2s both}
.go-dim{opacity:0}
.go-live .go-pool,.go-site .go-pool{animation:goClick .9s steps(1,end) both}
.go-live .go-lamp,.go-site .go-lamp{animation:goLamp .9s steps(1,end) both}
.go-live .go-canvas,.go-site .go-canvas{animation:goSlide 1.5s cubic-bezier(.16,1,.3,1) 1.5s both}
.go-live .go-up,.go-site .go-up{animation:goUp 1s cubic-bezier(.2,.7,.2,1) both}
.go-live .go-dot,.go-site .go-dot{animation:goPop .5s cubic-bezier(.34,1.56,.64,1) 3s both}
.go-canvas{transform-origin:50% 0}
@keyframes goDim{0%{opacity:.86}55%{opacity:.55}80%{opacity:.25}100%{opacity:0}}
@keyframes goClick{0%{opacity:0}40%{opacity:.6}55%{opacity:.1}100%{opacity:1}}
@keyframes goLamp{0%{fill:#3a3a3a}100%{fill:#fff6d8}}
@keyframes goSlide{0%{transform:translateX(70%) rotate(3deg);opacity:0}60%{opacity:1}85%{transform:translateX(-1.5%) rotate(-.6deg)}100%{transform:none}}
@keyframes goUp{from{opacity:0;transform:translateY(12px)}}
@keyframes goPop{from{transform:scale(0)}}
`;

/** The ceiling track with spot heads + their light pools on the wall. Fills its positioned parent. */
export function Track({ spots = [22, 50, 78], delay = 0.5, railTop = "0" }: { spots?: number[]; delay?: number; railTop?: string }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {spots.map((x, i) => <div key={x} className="go-pool" style={{ left: `${x}%`, animationDelay: `${(delay + i * 0.35).toFixed(2)}s` }} />)}
      <div className="absolute inset-x-0 h-[3px] bg-[#1c1c1c]" style={{ top: railTop }} />
      {spots.map((x, i) => (
        <svg key={`h${x}`} viewBox="0 0 40 44" className="absolute w-[min(6%,42px)]" style={{ left: `${x}%`, top: railTop, translate: "-50% 0" }}>
          <rect x="18" y="0" width="4" height="10" fill="#1c1c1c" />
          <g transform="rotate(-8 20 22)">
            <rect x="9" y="10" width="22" height="24" rx="3" fill="#1c1c1c" />
            <rect className="go-lamp" x="11" y="32" width="18" height="5" rx="2" fill="#fff6d8" style={{ animationDelay: `${(delay + i * 0.35).toFixed(2)}s` }} />
          </g>
        </svg>
      ))}
    </div>
  );
}

/** The painting: cobalt field, coral sun, an ochre band and a black arc. viewBox 0 0 300 380. */
export function Canvas({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 300 380" className={className} style={{ filter: "drop-shadow(0 18px 22px rgba(0,0,0,.22))", ...style }} aria-hidden>
      <rect width="300" height="380" fill="#f6f1e6" />
      <rect x="0" y="0" width="300" height="250" fill="var(--t-accent)" />
      <rect x="0" y="250" width="300" height="34" fill="#e8b43a" />
      <circle cx="196" cy="132" r="64" fill="#ff5b3a" />
      <path d="M-10 330 C60 220 160 210 230 290" fill="none" stroke="#121212" strokeWidth="26" strokeLinecap="round" />
      <path d="M36 52 H140 M36 66 H104" stroke="#f6f1e6" strokeWidth="3" />
      <rect x="226" y="300" width="46" height="46" fill="#121212" />
      <circle cx="249" cy="323" r="9" fill="#f6f1e6" />
      <rect width="300" height="380" fill="none" stroke="#000" strokeOpacity=".12" strokeWidth="2" />
    </svg>
  );
}

/** A low gallery bench. viewBox 0 0 200 40. */
export function Bench({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 200 40" className={className} style={style} aria-hidden>
      <rect x="0" y="8" width="200" height="10" rx="2" fill="#2a2a2a" />
      <rect x="12" y="18" width="8" height="22" fill="#2a2a2a" />
      <rect x="180" y="18" width="8" height="22" fill="#2a2a2a" />
    </svg>
  );
}

/** Red "sold" dot. */
export const Dot = ({ size = "1em" }: { size?: string }) => <span className="go-dot inline-block rounded-full bg-[var(--t-gold)] align-middle" style={{ width: size, height: size }} aria-hidden />;

export const privateView = (lang?: string) => (lang === "ru" ? "Вернисаж" : lang === "hi" ? "प्रदर्शनी का उद्घाटन" : "Private view");
