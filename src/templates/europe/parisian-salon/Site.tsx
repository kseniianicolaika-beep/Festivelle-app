"use client";
import type { CSSProperties } from "react";
import type { SiteProps } from "../../types";
import { E } from "@/components/designs/Editable";
import { Grain } from "../../celebrate/_shared/ui";
import { F } from "../_shared/fonts";
import { EuSite, type SiteLook } from "../_shared/kit";
import { eu, names, fmt } from "../_shared/words";
import { Balcony, Cartouche, Fleuron, Mirror, Panel, PS_CSS, WaxSeal } from "./art";

export const PS_VARS = { "--t-bg": "#f4ede1", "--t-surface": "#fbf7ef", "--t-ink": "#2b2620", "--t-muted": "#8c7c66", "--t-accent": "#8a2c3a", "--t-gold": "#b99a5b" };

export const PS_LOOK: SiteLook = {
  display: F.bodoni, text: F.cormD, script: F.pinyon, body: F.cormB, foil: "eups-foil", accent: "text-[var(--t-accent)]", italic: true, head: "script",
  panel: "eups-tile", tile: "eups-tile", line: "border-[#cdb68a]", band: "eups-band",
  button: "inline-block border border-[#b99a5b] bg-[var(--t-surface)] px-8 py-3 text-[11px] uppercase tracking-[0.38em] text-[var(--t-ink)] shadow-[inset_0_0_0_4px_var(--t-surface),inset_0_0_0_5px_#e2d0aa] transition hover:bg-white",
  Frame: ({ children }) => (
    <div className="relative rounded-t-[999px] bg-[linear-gradient(135deg,#8a6a33,#e2c98f_35%,#a8843f_55%,#ecd9a8_80%,#8a6a33)] p-[10px] shadow-[0_40px_70px_-40px_rgba(80,55,20,.55)]">
      <div className="aspect-[4/5] overflow-hidden rounded-t-[999px] border-[6px] border-[var(--t-surface)]">{children}</div>
    </div>
  ),
  ornament: <Fleuron className="w-40" />,
};

export default function Site(props: SiteProps) {
  const { profile, compact } = props;
  const W = eu(profile);
  const n = names(profile);
  const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

  const opening = (
    <>
      <div className="eups-door eups-door-l">
        <Panel className="left-[14%] right-[10%] top-[8%] h-[38%]" />
        <Panel className="bottom-[8%] left-[14%] right-[10%] h-[38%]" />
        <span className="eups-knob right-[3.5%]" />
        <div className="eups-ribbon right-0" />
      </div>
      <div className="eups-door eups-door-r">
        <Panel className="left-[10%] right-[14%] top-[8%] h-[38%]" />
        <Panel className="bottom-[8%] left-[10%] right-[14%] h-[38%]" />
        <span className="eups-knob left-[3.5%]" />
        <div className="eups-ribbon left-0" />
      </div>
      <div className="eups-seal"><WaxSeal initials={n.initials} ribbon={false} className="w-full drop-shadow-[0_14px_18px_rgba(60,10,20,.35)]" /></div>
    </>
  );

  const hero = (
    <header className={`relative flex flex-col items-center overflow-hidden px-5 text-center ${compact ? "min-h-[750px] pt-8" : "min-h-[100svh] pt-10 md:pt-14"}`}>
      <Grain opacity={0.07} freq={0.9} />
      {/* boiserie walls */}
      <div className="eu-fade pointer-events-none absolute inset-y-0 left-0 hidden w-[24%] md:block" style={d(0)}>
        <Panel className="inset-x-[16%] top-[6%] h-[42%]" />
        <Panel className="inset-x-[16%] top-[52%] h-[30%]" />
      </div>
      <div className="eu-fade pointer-events-none absolute inset-y-0 right-0 hidden w-[24%] md:block" style={d(0)}>
        <Panel className="inset-x-[16%] top-[6%] h-[42%]" />
        <Panel className="inset-x-[16%] top-[52%] h-[30%]" />
      </div>
      {/* the mirror */}
      <div className={`eu-grow relative ${compact ? "h-[690px] w-[440px]" : "h-[min(88svh,880px)] min-h-[620px] w-[min(90vw,540px)]"}`} style={d(0.1)}>
        <Mirror className="absolute inset-0 h-full w-full drop-shadow-[0_30px_40px_rgba(110,80,30,.25)]" />
        <div className={`relative flex h-full flex-col items-center justify-center px-[13%] ${compact ? "pb-16 pt-10" : "pb-24 pt-16"}`}>
          <div className="eu-in w-[30%]" style={d(0.4)}><Cartouche initials={n.initials} className="w-full" /></div>
          <p className="eu-in mt-3 text-[10px] uppercase tracking-[0.55em] text-[var(--t-muted)] md:text-[11px]" style={d(0.6)}>{W.kicker}</p>
          <h1 className={`eu-in mt-3 italic leading-[0.92] ${compact ? "text-[64px]" : "text-[clamp(3.2rem,11vw,5.6rem)]"}`} style={{ ...d(0.75), fontFamily: F.bodoni }}>
            <E path="profile.partner1" className="eups-foil eups-shine inline-block pb-[0.08em] pr-[0.06em]">{n.a}</E>
            {n.b && <>
              <span className={`block not-italic text-[var(--t-accent)] ${compact ? "my-0 text-[58px] leading-[1.1]" : "my-0 text-[clamp(3rem,8vw,4.4rem)] leading-[1.1]"}`} style={{ fontFamily: F.pinyon }}>&amp;</span>
              <E path="profile.partner2" className="eups-foil eups-shine inline-block pb-[0.08em] pr-[0.06em]">{n.b}</E>
            </>}
          </h1>
          <div className="eu-in mt-5 flex w-full items-center justify-center gap-3" style={d(1)}>
            <span className="h-px flex-1 bg-[#cdb68a]" />
            <p className="whitespace-nowrap text-[1.35rem] italic md:text-[1.6rem]" style={{ fontFamily: F.cormD }}>{fmt(profile)}</p>
            <span className="h-px flex-1 bg-[#cdb68a]" />
          </div>
          {(profile.venue || profile.city) && <E as="p" path={profile.venue ? "profile.venue" : "profile.city"} className="eu-in mt-2 block text-[10px] uppercase tracking-[0.42em] text-[var(--t-muted)] md:text-[11px]" style={d(1.1)}>{[profile.venue, profile.city].filter(Boolean).join(" · ")}</E>}
        </div>
      </div>
      <Balcony className={`eu-fade absolute inset-x-0 bottom-0 w-full h-[90px] opacity-90`} style={d(0.3)} />
    </header>
  );

  return (
    <EuSite
      {...props} id="parisian-salon" vars={PS_VARS} css={PS_CSS} rootClass="eups-root" look={PS_LOOK}
      opening={opening} openSec={3.1} heroAt={1.7} hero={hero}
      footer={<div className="mx-auto flex w-24 justify-center"><WaxSeal initials={n.initials} ribbon={false} className="w-full" /></div>}
    />
  );
}

