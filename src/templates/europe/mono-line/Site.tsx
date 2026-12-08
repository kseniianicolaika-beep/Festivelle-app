"use client";
import type { CSSProperties } from "react";
import type { SiteProps } from "../../types";
import { E } from "@/components/designs/Editable";
import { F } from "../_shared/fonts";
import { EuSite, type SiteLook } from "../_shared/kit";
import { eu, names, dateParts } from "../_shared/words";
import { Faces, LOOP, ML_CSS, Ring, Squiggle } from "./art";

export const ML_VARS = { "--t-bg": "#fbfaf7", "--t-surface": "#ffffff", "--t-ink": "#1b1b1a", "--t-muted": "#8a8780", "--t-accent": "#c8553d", "--t-gold": "#d8d4cc" };

export const ML_LOOK: SiteLook = {
  display: F.cormD, text: F.cormD, script: F.caveatS, body: F.cormB, foil: "text-[var(--t-ink)]", accent: "text-[var(--t-accent)]", italic: true, head: "script",
  panel: "euml-tile", tile: "euml-tile", line: "border-[#d8d4cc]", band: "euml-band",
  button: "inline-block rounded-full border border-[var(--t-ink)] px-8 py-3 text-[11px] uppercase tracking-[0.32em] transition hover:border-[var(--t-accent)] hover:bg-[var(--t-accent)] hover:text-white",
  Frame: ({ children }) => (
    <div className="relative">
      <div className="aspect-[4/5] overflow-hidden rounded-[999px_999px_6px_6px]">{children}</div>
      <Ring className="absolute -bottom-6 -right-4 w-20 rounded-full bg-[var(--t-bg)] p-2" />
    </div>
  ),
  ornament: <Squiggle className="w-24 text-[var(--t-ink)]" />,
};

export default function Site(props: SiteProps) {
  const { profile, compact } = props;
  const W = eu(profile);
  const n = names(profile);
  const dp = dateParts(profile);
  const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;
  const label = "text-[10px] uppercase tracking-[0.45em] text-[var(--t-muted)] md:text-[11px]";

  const opening = (
    <div className="euml-op">
      <svg viewBox="0 0 1000 300" preserveAspectRatio="xMidYMid meet" className="euml-loop absolute inset-x-0 top-1/2 w-full -translate-y-1/2" fill="none">
        <path d={LOOP} stroke="var(--t-ink)" strokeWidth="1.6" strokeLinecap="round" />
        <circle className="euml-dot" cx="1000" cy="170" r="7" fill="var(--t-accent)" />
      </svg>
    </div>
  );

  const hero = (
    <header className={`relative flex flex-col items-center px-6 text-center ${compact ? "h-[750px] justify-center" : "min-h-[100svh] justify-center py-14"}`}>
      <p className={`eu-fade ${label}`} style={d(0)}>{W.kicker}</p>
      <Faces draw className={`mt-4 ${compact ? "w-[420px]" : "w-[min(86vw,560px)]"}`} style={d(0.2)} />
      <h1 className={`eu-in mt-2 italic leading-[1] ${compact ? "text-[76px]" : "text-[clamp(3.2rem,11vw,6.4rem)]"}`} style={{ ...d(1.8), fontFamily: F.cormD }}>
        <E path="profile.partner1">{n.a}</E>
        {n.b && <>
          <span className="ml-3 mr-5 not-italic text-[var(--t-accent)]" style={{ fontFamily: F.caveatS, fontSize: "0.8em" }}>&amp;</span>
          <E path="profile.partner2">{n.b}</E>
        </>}
      </h1>
      <Squiggle accent className="eu-fade mt-1 w-40" style={d(2.2)} />
      {dp && (
        <div className="eu-in mt-6 flex items-center gap-5" style={d(2.4)}>
          <span className={label}>{W.save}</span>
          <span className="h-8 w-px bg-[var(--t-ink)]" />
          <p className="text-[1.6rem] tracking-[0.18em] md:text-[2rem]" style={{ fontFamily: F.tenorD }}>{dp.dd}.{dp.mm}.{String(dp.year).slice(2)}</p>
        </div>
      )}
      {(profile.venue || profile.city) && <E as="p" path={profile.venue ? "profile.venue" : "profile.city"} className={`eu-in mt-4 block ${label}`} style={d(2.6)}>{[profile.venue, profile.city].filter(Boolean).join(" · ")}</E>}
    </header>
  );

  return (
    <EuSite
      {...props} id="mono-line" vars={ML_VARS} css={ML_CSS} rootClass="euml-root" look={ML_LOOK}
      opening={opening} openSec={2.5} heroAt={1.4} hero={hero}
      footer={<Ring className="mx-auto w-14" />}
    />
  );
}
