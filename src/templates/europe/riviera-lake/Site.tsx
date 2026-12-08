"use client";
import type { CSSProperties } from "react";
import type { SiteProps } from "../../types";
import { E } from "@/components/designs/Editable";
import { F } from "../_shared/fonts";
import { EuSite, type SiteLook } from "../_shared/kit";
import { eu, names, fmt } from "../_shared/words";
import { Balustrade, Lake, LakeWindow, Launch, Pennant, RL_CSS } from "./art";

export const RL_VARS = { "--t-bg": "#141833", "--t-surface": "#1b2044", "--t-ink": "#f3e9d6", "--t-muted": "#a9a8c6", "--t-accent": "#e2c58e", "--t-gold": "#d8bd84" };

export const RL_LOOK: SiteLook = {
  display: F.gilda, text: F.cormD, script: F.pinyon, body: F.cormB, foil: "eurl-foil", accent: "text-[var(--t-accent)]", upper: true, head: "script",
  panel: "eurl-tile", tile: "eurl-tile", line: "border-[#e2c58e]/40", band: "eurl-band",
  button: "inline-block border border-[var(--t-accent)] px-8 py-3 text-[11px] uppercase tracking-[0.4em] text-[var(--t-accent)] transition hover:bg-[var(--t-accent)] hover:text-[#141833]",
  Frame: ({ children }) => (
    <div className="relative border border-[#e2c58e]/60 p-[10px] shadow-[0_50px_80px_-40px_rgba(0,0,0,.7)]">
      <div className="aspect-[4/5] overflow-hidden rounded-t-[999px] border border-[#e2c58e]/40">{children}</div>
    </div>
  ),
  ornament: <Pennant className="w-36" />,
};

export default function Site(props: SiteProps) {
  const { profile, compact } = props;
  const W = eu(profile);
  const n = names(profile);
  const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

  const opening = (
    <div className="eurl-op">
      <div className="eurl-op-glow" />
      <div className="eurl-op-line" />
      <svg viewBox="-100 0 300 34" className="eurl-op-boat" aria-hidden><Launch /></svg>
    </div>
  );

  const hero = (
    <header className={`relative flex flex-col items-center overflow-hidden text-center ${compact ? "h-[750px]" : "min-h-[100svh]"}`}>
      <Lake className="eu-fade absolute inset-0 h-full w-full" style={d(0)} />
      <div className={`relative z-10 flex flex-col items-center px-6 ${compact ? "pt-14" : "pt-[10svh]"}`}>
        <p className="eu-in text-3xl text-[var(--t-accent)] md:text-4xl" style={{ ...d(0.2), fontFamily: F.pinyon }}>{W.kicker}</p>
        <h1 className={`eu-in mt-4 uppercase leading-[1.02] tracking-[0.12em] ${compact ? "text-[62px]" : "text-[clamp(2.4rem,9vw,5.2rem)]"}`} style={{ ...d(0.35), fontFamily: F.gilda }}>
          <E path="profile.partner1" className="eurl-foil eurl-shine inline-block">{n.a}</E>
          {n.b && <>
            <span className={`block normal-case tracking-normal text-[var(--t-accent)] ${compact ? "my-1 text-[44px]" : "my-1 text-[clamp(2.2rem,6vw,3.4rem)]"}`} style={{ fontFamily: F.pinyon }}>&amp;</span>
            <E path="profile.partner2" className="eurl-foil eurl-shine inline-block">{n.b}</E>
          </>}
        </h1>
        <div className="eu-in mt-6 flex items-center gap-4 text-[var(--t-accent)]" style={d(0.55)}>
          <span className="h-px w-12 bg-current opacity-60" />
          <p className="text-[1.35rem] italic text-[var(--t-ink)] md:text-[1.55rem]" style={{ fontFamily: F.cormD }}>{fmt(profile)}</p>
          <span className="h-px w-12 bg-current opacity-60" />
        </div>
        {(profile.venue || profile.city) && <E as="p" path={profile.venue ? "profile.venue" : "profile.city"} className="eu-in mt-2 block text-[10px] uppercase tracking-[0.45em] text-[var(--t-muted)] md:text-[11px]" style={d(0.65)}>{[profile.venue, profile.city].filter(Boolean).join(" · ")}</E>}
      </div>
    </header>
  );

  return (
    <EuSite
      {...props} id="riviera-lake" vars={RL_VARS} css={RL_CSS} rootClass="eurl-root" look={RL_LOOK}
      opening={opening} openSec={2.8} heroAt={1.6} hero={hero}
      footer={<div className="mx-auto flex flex-col items-center gap-6"><LakeWindow className="w-24" /><Balustrade className="h-10 w-[min(90%,520px)] opacity-80" n={13} /></div>}
    />
  );
}
