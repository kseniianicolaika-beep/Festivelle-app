"use client";
import type { CSSProperties } from "react";
import type { SiteProps } from "../../types";
import { E } from "@/components/designs/Editable";
import { F } from "../_shared/fonts";
import { EuSite, type SiteLook } from "../_shared/kit";
import { eu, names, fmt } from "../_shared/words";
import { AB_CSS, Caldera, DomeVignette, Shutter, Wave } from "./art";

export const AB_VARS = { "--t-bg": "#f6f8fc", "--t-surface": "#ffffff", "--t-ink": "#13294b", "--t-muted": "#6a7d99", "--t-accent": "#1f4e9c", "--t-gold": "#c9a86a" };

export const AB_LOOK: SiteLook = {
  display: F.italiana, text: F.cormD, script: F.vibes, body: F.cormB, foil: "euab-ink", accent: "text-[var(--t-accent)]", head: "label",
  panel: "rounded-t-[160px] border border-[#cfdcee] bg-white pt-16 shadow-[0_40px_80px_-60px_rgba(19,41,75,.6)]",
  tile: "rounded-t-[110px] border border-[#d5e0ef] bg-white/90 pt-14",
  line: "border-[#b9c9e2]", band: "euab-band",
  button: "inline-block rounded-full bg-[var(--t-accent)] px-8 py-3 text-[11px] uppercase tracking-[0.36em] text-white transition hover:brightness-110",
  Frame: ({ children }) => (
    <div className="rounded-t-full border border-[#1f4e9c]/30 bg-white p-[12px] shadow-[0_40px_70px_-45px_rgba(19,41,75,.55)]">
      <div className="aspect-[4/5] overflow-hidden rounded-t-full">{children}</div>
    </div>
  ),
  ornament: <Wave className="w-32" />,
};

export default function Site(props: SiteProps) {
  const { profile, compact } = props;
  const W = eu(profile);
  const n = names(profile);
  const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

  const opening = (
    <div className="euab-op">
      <Shutter side="l" />
      <Shutter side="r" />
    </div>
  );

  const hero = (
    <header className={`relative flex flex-col items-center overflow-hidden text-center ${compact ? "h-[750px]" : "min-h-[100svh]"}`}>
      <Caldera className="eu-fade absolute inset-0 h-full w-full" style={d(0)} />
      <div className={`relative z-10 flex flex-col items-center px-6 ${compact ? "pt-16" : "pt-[11svh] md:pt-[9svh]"}`}>
        <p className="eu-in text-[10px] uppercase tracking-[0.6em] text-[var(--t-muted)] md:text-[11px]" style={d(0.2)}>{W.kicker}</p>
        <h1 className={`eu-in mt-5 leading-[0.95] text-[var(--t-ink)] ${compact ? "text-[84px]" : "text-[clamp(3.4rem,12vw,7rem)]"}`} style={{ ...d(0.35), fontFamily: F.italiana }}>
          <E path="profile.partner1">{n.a}</E>
          {n.b && <>
            <span className={`mx-4 inline-block align-middle text-[var(--t-accent)] max-md:mx-0 max-md:block ${compact ? "text-[50px]" : "text-[clamp(2.2rem,6vw,3.6rem)]"}`} style={{ fontFamily: F.vibes }}>&amp;</span>
            <E path="profile.partner2">{n.b}</E>
          </>}
        </h1>
        <div className="eu-in mt-6 flex items-center gap-4" style={d(0.55)}>
          <span className="h-px w-10 bg-[var(--t-accent)] opacity-50" />
          <p className="text-[1.4rem] italic md:text-[1.6rem]" style={{ fontFamily: F.cormD }}>{fmt(profile)}</p>
          <span className="h-px w-10 bg-[var(--t-accent)] opacity-50" />
        </div>
        {(profile.venue || profile.city) && <E as="p" path={profile.venue ? "profile.venue" : "profile.city"} className="eu-in mt-2 block text-[10px] uppercase tracking-[0.45em] text-[var(--t-muted)] md:text-[11px]" style={d(0.65)}>{[profile.venue, profile.city].filter(Boolean).join(" · ")}</E>}
      </div>
    </header>
  );

  return (
    <EuSite
      {...props} id="aegean-blue" vars={AB_VARS} css={AB_CSS} rootClass="euab-root" look={AB_LOOK}
      opening={opening} openSec={2.4} heroAt={1.1} hero={hero}
      footer={<DomeVignette className="mx-auto w-28" />}
    />
  );
}
