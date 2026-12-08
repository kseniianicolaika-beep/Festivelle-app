"use client";
import type { CSSProperties } from "react";
import type { SiteProps } from "../../types";
import { E } from "@/components/designs/Editable";
import { Grain } from "../../celebrate/_shared/ui";
import { F } from "../_shared/fonts";
import { EuSite, type SiteLook } from "../_shared/kit";
import { eu, names, fmt } from "../_shared/words";
import { CA_CSS, FacetRule, Gem, Pendant, Prism, Sparkle } from "./art";

export const CA_VARS = { "--t-bg": "#eef3f8", "--t-surface": "#f8fbfe", "--t-ink": "#1e2a38", "--t-muted": "#71839a", "--t-accent": "#5e7a96", "--t-gold": "#a9b8c8" };

export const CA_LOOK: SiteLook = {
  display: F.italiana, text: F.cormD, script: F.vibes, body: F.cormB, foil: "euca-foil", accent: "text-[var(--t-accent)]", head: "label",
  panel: "euca-tile rounded-[2px]", tile: "euca-tile", line: "border-[#b9c9d9]", band: "euca-band",
  button: "inline-block border border-[#8ea6bf] bg-white/70 px-8 py-3 text-[11px] uppercase tracking-[0.4em] text-[var(--t-ink)] shadow-[0_14px_30px_-18px_rgba(60,90,130,.6)] transition hover:bg-white",
  Frame: ({ children }) => (
    <div className="relative p-[10px] [clip-path:polygon(50%_0,100%_12%,100%_88%,50%_100%,0_88%,0_12%)] bg-[linear-gradient(135deg,#ffffff,#c9d9ea_30%,#8ea8c3_50%,#eef4fb_70%,#a8bfd6)]">
      <div className="aspect-[4/5] overflow-hidden [clip-path:polygon(50%_0,100%_12%,100%_88%,50%_100%,0_88%,0_12%)]">{children}</div>
    </div>
  ),
  ornament: <FacetRule className="w-44" />,
};

const SPARKS = [[120, 140, 1.4], [1060, 110, 1.1], [300, 420, .8], [930, 380, 1.2], [210, 620, 1], [1010, 640, .9], [620, 40, .7], [460, 300, .6], [760, 280, .7]];

export default function Site(props: SiteProps) {
  const { profile, compact } = props;
  const W = eu(profile);
  const n = names(profile);
  const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

  const opening = (
    <div className="euca-op">
      <div className="euca-beam" />
      <div className="euca-ogem"><Gem flash="open" className="w-full drop-shadow-[0_0_40px_rgba(200,220,255,.45)]" /></div>
      <div className="euca-flare" />
    </div>
  );

  const pend = (side: "l" | "r") => (
    <div className={`eu-fade pointer-events-none absolute top-0 flex gap-[3vw] ${side === "l" ? "left-[4%]" : "right-[4%] flex-row-reverse"} ${compact ? "" : "hidden md:flex"}`} style={d(0.2)}>
      {[150, 250, 190, 90].map((len, i) => <div key={i} className="euca-sway" style={{ animationDelay: `${-i * 1.3}s` }}><Pendant len={len} className="w-[30px] md:w-[34px]" /></div>)}
    </div>
  );

  const hero = (
    <header className={`relative flex flex-col items-center overflow-hidden px-5 text-center justify-center ${compact ? "h-[750px] pb-6" : "min-h-[100svh] py-16"}`}>
      <Prism className="eu-fade pointer-events-none absolute inset-0 h-full w-full" style={d(0.3)} />
      <svg aria-hidden viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className="eu-fade pointer-events-none absolute inset-0 h-full w-full" style={d(0.5)}>
        {SPARKS.map(([x, y, s], i) => <Sparkle key={i} x={x} y={y} s={s} i={i} />)}
      </svg>
      <Grain opacity={0.05} freq={0.9} />
      {pend("l")}{pend("r")}
      <div className={`eu-grow relative ${compact ? "w-[300px]" : "w-[min(62vw,320px)]"}`} style={d(0.1)}>
        <Gem flash="loop" className="w-full drop-shadow-[0_24px_30px_rgba(60,90,130,.25)]" />
      </div>
      <p className="eu-in mt-6 text-[10px] uppercase tracking-[0.55em] text-[var(--t-muted)] md:text-[11px]" style={d(0.4)}>{W.kicker}</p>
      <h1 className={`eu-in mt-3 leading-[0.98] ${compact ? "text-[76px]" : "text-[clamp(3rem,12vw,6rem)]"}`} style={{ ...d(0.55), fontFamily: F.italiana }}>
        <E path="profile.partner1" className="euca-foil euca-shine inline-block px-[0.04em]">{n.a}</E>
        {n.b && <>
          <span className={`mx-3 inline-block text-[var(--t-accent)] ${compact ? "text-[54px]" : "text-[clamp(2.4rem,8vw,4.2rem)]"}`} style={{ fontFamily: F.vibes }}>&amp;</span>
          <br className="md:hidden" />
          <E path="profile.partner2" className="euca-foil euca-shine inline-block px-[0.04em]">{n.b}</E>
        </>}
      </h1>
      <p className="eu-in mt-3 text-[1.35rem] italic text-[var(--t-accent)] md:text-[1.6rem]" style={{ ...d(0.75), fontFamily: F.cormD }}>{W.line}</p>
      <div className="eu-in mt-5" style={d(0.9)}><FacetRule className="w-48" /></div>
      <p className="eu-in mt-3 text-[12px] uppercase tracking-[0.42em]" style={d(1)}>{fmt(profile)}</p>
      {(profile.venue || profile.city) && <E as="p" path={profile.venue ? "profile.venue" : "profile.city"} className="eu-in mt-2 block text-[10px] uppercase tracking-[0.42em] text-[var(--t-muted)] md:text-[11px]" style={d(1.1)}>{[profile.venue, profile.city].filter(Boolean).join(" · ")}</E>}
    </header>
  );

  return (
    <EuSite
      {...props} id="crystal-anniversary" vars={CA_VARS} css={CA_CSS} rootClass="euca-root" look={CA_LOOK}
      opening={opening} openSec={2.8} heroAt={2.05} hero={hero}
      footer={<div className="mx-auto w-20"><Gem className="w-full" /></div>}
    />
  );
}
