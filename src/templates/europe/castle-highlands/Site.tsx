"use client";
import type { CSSProperties } from "react";
import type { SiteProps } from "../../types";
import { E } from "@/components/designs/Editable";
import { F } from "../_shared/fonts";
import { EuSite, type SiteLook } from "../_shared/kit";
import { eu, names, fmt, dateParts } from "../_shared/words";
import { CH_CSS, Crest, HeatherRule, Highlands } from "./art";

export const CH_VARS = { "--t-bg": "#eef0e8", "--t-surface": "#f8f9f4", "--t-ink": "#26332a", "--t-muted": "#6f7d6f", "--t-accent": "#7b4a7a", "--t-gold": "#a8955f" };

export const CH_LOOK: SiteLook = {
  display: F.cinzelD, text: F.cormD, script: F.vibes, body: F.cormB, foil: "euch-foil", accent: "text-[var(--t-accent)]", head: "script",
  panel: "euch-tile", tile: "euch-tile", line: "border-[#b9b08a]", band: "euch-band",
  button: "inline-block border border-[var(--t-ink)] bg-[var(--t-ink)] px-8 py-3 text-[11px] uppercase tracking-[0.38em] text-[#f8f9f4] transition hover:bg-transparent hover:text-[var(--t-ink)]",
  Frame: ({ children }) => (
    <div className="relative border border-[#b9b08a] bg-[#f8f9f4] p-[10px] shadow-[0_40px_70px_-45px_rgba(38,51,42,.6)]">
      <div className="aspect-[4/5] overflow-hidden [clip-path:polygon(0_8%,8%_8%,8%_0,92%_0,92%_8%,100%_8%,100%_100%,0_100%)]">{children}</div>
    </div>
  ),
  ornament: <HeatherRule className="w-36" />,
};

export default function Site(props: SiteProps) {
  const { profile, compact } = props;
  const W = eu(profile);
  const n = names(profile);
  const year = dateParts(profile)?.year;
  const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

  const opening = (
    <div className="euch-op">
      <div className="euch-cloud euch-c4" />
      <div className="euch-cloud euch-c1" />
      <div className="euch-cloud euch-c2" />
      <div className="euch-cloud euch-c3" />
    </div>
  );

  const hero = (
    <header className={`relative flex flex-col items-center overflow-hidden bg-[linear-gradient(180deg,#d9dfd5,#e3e8df)] text-center ${compact ? "h-[750px]" : "min-h-[100svh]"}`}>
      <Highlands className={`eu-fade absolute inset-x-0 bottom-0 w-full ${compact ? "h-[58%]" : "h-[50%] md:h-[55%]"}`} style={d(0)} />
      <div className={`relative z-10 flex flex-col items-center px-6 ${compact ? "pt-10" : "pt-[5svh]"}`}>
        <Crest initials={n.initials} year={year} className={`eu-grow ${compact ? "w-[92px]" : "w-[min(26vw,110px)]"}`} style={d(0.1)} />
        <p className="eu-in mt-3 text-3xl text-[var(--t-accent)] md:text-4xl" style={{ ...d(0.3), fontFamily: F.vibes }}>{W.kicker}</p>
        <h1 className={`eu-in mt-2 leading-[1.05] tracking-[0.06em] ${compact ? "text-[58px]" : "text-[clamp(2.4rem,9vw,4.3rem)]"}`} style={{ ...d(0.45), fontFamily: F.cinzelD }}>
          <E path="profile.partner1">{n.a}</E>
          {n.b && <>
            <span className="mx-3 inline-block align-middle text-[0.6em] text-[var(--t-accent)] max-md:mx-0 max-md:block" style={{ fontFamily: F.vibes }}>&amp;</span>
            <E path="profile.partner2">{n.b}</E>
          </>}
        </h1>
        <div className="eu-in mt-4 flex items-center gap-4 text-[#a8955f]" style={d(0.6)}>
          <span className="h-px w-12 bg-current" />
          <p className="text-[1.35rem] italic text-[var(--t-ink)] md:text-[1.55rem]" style={{ fontFamily: F.cormD }}>{fmt(profile)}</p>
          <span className="h-px w-12 bg-current" />
        </div>
        {(profile.venue || profile.city) && <E as="p" path={profile.venue ? "profile.venue" : "profile.city"} className="eu-in mt-1 block text-[10px] uppercase tracking-[0.45em] text-[var(--t-muted)] md:text-[11px]" style={d(0.7)}>{[profile.venue, profile.city].filter(Boolean).join(" · ")}</E>}
      </div>
    </header>
  );

  return (
    <EuSite
      {...props} id="castle-highlands" vars={CH_VARS} css={CH_CSS} rootClass="euch-root" look={CH_LOOK}
      opening={opening} openSec={3} heroAt={1.3} hero={hero}
      footer={<Crest initials={n.initials} year={year} className="mx-auto w-24" />}
    />
  );
}
