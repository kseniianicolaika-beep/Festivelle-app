"use client";
import type { CSSProperties } from "react";
import type { SiteProps } from "../../types";
import { E } from "@/components/designs/Editable";
import { Grain } from "../../celebrate/_shared/ui";
import { F } from "../_shared/fonts";
import { EuSite, type SiteLook } from "../_shared/kit";
import { eu, names, fmt } from "../_shared/words";
import { BB_CSS, BrunchTable, FallingLemon, LemonBranch, Squiggle, Tile } from "./art";

export const BB_VARS = { "--t-bg": "#fff8ec", "--t-surface": "#fffdf7", "--t-ink": "#33291a", "--t-muted": "#9a7b52", "--t-accent": "#2a5ea8", "--t-gold": "#e8b923" };

export const BB_LOOK: SiteLook = {
  display: F.fraunD, text: F.cormD, script: F.caveatS, body: F.cormB, foil: "eubb-ink", accent: "text-[#c9661a]", italic: true, head: "script",
  panel: "eubb-tile", tile: "eubb-tile", line: "border-[var(--t-accent)]/40", band: "eubb-band",
  button: "inline-block rounded-full bg-[var(--t-accent)] px-8 py-3 text-[11px] uppercase tracking-[0.32em] text-white shadow-[4px_4px_0_#f2c230] transition hover:brightness-110",
  Frame: ({ children }) => (
    <div className="relative rotate-[-2deg] rounded-[22px] border-[1.5px] border-[var(--t-accent)] bg-[#fffdf7] p-3 shadow-[10px_10px_0_#f2c230]">
      <div className="aspect-[4/5] overflow-hidden rounded-[14px]">{children}</div>
      <LemonBranch className="pointer-events-none absolute -right-10 -top-10 w-32 -scale-x-100" />
    </div>
  ),
  ornament: <Squiggle className="w-44" />,
};

const FALL = [[8, 0, 300], [22, 0.25, -260], [38, 0.1, 420], [55, 0.35, -380], [70, 0.05, 300], [86, 0.3, -320], [47, 0.5, 200]];

export default function Site(props: SiteProps) {
  const { profile, compact } = props;
  const W = eu(profile);
  const n = names(profile);
  const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

  const opening = (
    <div className="absolute inset-0">
      <div className="eubb-ostripes" />
      <div className="eubb-medal"><Tile className="w-full drop-shadow-[0_20px_30px_rgba(42,94,168,.35)]" /></div>
      {FALL.map(([x, delay, rot], i) => (
        <div key={i} className="eubb-fall" style={{ left: `${x}%`, animationDelay: `${0.9 + delay}s`, "--rot": `${rot}deg` } as CSSProperties}><FallingLemon className="w-full" /></div>
      ))}
    </div>
  );

  const hero = (
    <header className={`relative flex flex-col items-center overflow-hidden px-5 text-center ${compact ? "h-[750px] pt-[140px]" : "min-h-[100svh] pt-[176px] md:pt-[150px]"}`}>
      <Grain opacity={0.06} freq={0.9} />
      <div className="eubb-awning eubb-unroll z-[3]" style={{ ...d(0), "--aw": compact ? "96px" : "clamp(80px,11vw,110px)", "--st": compact ? "44px" : "clamp(32px,4vw,48px)" } as CSSProperties} />
      <div className={`eu-fade pointer-events-none absolute left-0 z-[2] ${compact ? "top-[70px] w-[300px]" : "top-[54px] w-[34vw] max-w-[320px] md:top-[80px] md:w-[30vw]"}`} style={d(0.5)}>
        <div className="eubb-swing"><LemonBranch className="w-full" /></div>
      </div>
      <div className={`eu-fade pointer-events-none absolute right-0 z-[2] ${compact ? "top-[70px] w-[300px]" : "top-[54px] w-[34vw] max-w-[320px] md:top-[80px] md:w-[30vw]"}`} style={d(0.6)}>
        <div className="eubb-swing eubb-swing-r" style={{ animationDelay: "-3s" }}><LemonBranch className="w-full -scale-x-100" /></div>
      </div>
      <div className={`relative z-[2] flex flex-col items-center ${compact ? "" : "max-md:my-auto max-md:pb-10"}`}>
        <p className="eu-in text-[10px] uppercase tracking-[0.5em] text-[var(--t-muted)] md:text-[11px]" style={d(0.7)}>{W.kicker}</p>
        <h1 className={`eu-in mt-2 italic leading-[1] ${compact ? "text-[124px]" : "text-[clamp(4.2rem,17vw,8.4rem)]"}`} style={{ ...d(0.85), fontFamily: F.fraunD, fontWeight: 400 }}>
          <E path="profile.partner1" className="eubb-ink inline-block pr-[0.06em]">{n.a}</E>
          {n.b && <><span className="mx-3 text-[0.5em] text-[#c9661a]" style={{ fontFamily: F.caveatS }}>&amp;</span><E path="profile.partner2" className="eubb-ink inline-block pr-[0.06em]">{n.b}</E></>}
        </h1>
        <p className={`eu-in -mt-1 -rotate-3 text-[#c9661a] ${compact ? "text-[44px]" : "text-[clamp(2.2rem,7vw,3.2rem)]"}`} style={{ ...d(1), fontFamily: F.caveatS }}>{W.title}</p>
        <div className="eu-in mt-4 flex flex-col items-center gap-1.5" style={d(1.15)}>
          <p className="text-[1.3rem] italic md:text-[1.5rem]" style={{ fontFamily: F.cormD }}>{fmt(profile)}</p>
          {(profile.venue || profile.city) && <E as="p" path={profile.venue ? "profile.venue" : "profile.city"} className="block text-[10px] uppercase tracking-[0.42em] text-[var(--t-muted)] md:text-[11px]">{[profile.venue, profile.city].filter(Boolean).join(" · ")}</E>}
        </div>
      </div>
      <div className={`eu-in relative z-[1] mt-auto ${compact ? "w-[680px]" : "w-[min(100vw,680px)] max-md:w-[118vw]"}`} style={d(1.2)}>
        <BrunchTable className="w-full" />
      </div>
    </header>
  );

  return (
    <EuSite
      {...props} id="bridal-brunch" vars={BB_VARS} css={BB_CSS} rootClass="eubb-root" look={BB_LOOK}
      opening={opening} openSec={2.6} heroAt={1.35} hero={hero}
      footer={<div className="mx-auto flex justify-center gap-2">{[0, 1, 2].map((i) => <Tile key={i} className="w-9" />)}</div>}
    />
  );
}
