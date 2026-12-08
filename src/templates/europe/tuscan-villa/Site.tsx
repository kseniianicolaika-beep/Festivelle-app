"use client";
import type { CSSProperties } from "react";
import type { SiteProps } from "../../types";
import { E } from "@/components/designs/Editable";
import { Grain } from "../../celebrate/_shared/ui";
import { F } from "../_shared/fonts";
import { EuSite, type SiteLook } from "../_shared/kit";
import { eu, names, fmt } from "../_shared/words";
import { Hills, LongTable, OliveBranch, Sprig, TV_CSS } from "./art";

export const TV_VARS = { "--t-bg": "#f7eee5", "--t-surface": "#fbf6ef", "--t-ink": "#3e2418", "--t-muted": "#8f7262", "--t-accent": "#b8572f", "--t-gold": "#a89060" };

export const TV_LOOK: SiteLook = {
  display: F.marcellus, text: F.cormD, script: F.vibes, body: F.cormB, foil: "text-[var(--t-ink)]", accent: "text-[var(--t-accent)]", upper: true, head: "script",
  panel: "eutv-tile eutv-linen", tile: "eutv-tile eutv-linen", line: "border-[#d4b08f]", band: "eutv-band eutv-linen",
  button: "inline-block rounded-full bg-[var(--t-accent)] px-8 py-3 text-[11px] uppercase tracking-[0.35em] text-[#fbf6ef] transition hover:brightness-110",
  Frame: ({ children }) => (
    <div className="relative rounded-t-[999px] border-[10px] border-[var(--t-accent)] bg-[var(--t-accent)] shadow-[0_0_0_6px_#f7eee5,0_0_0_8px_#d9b48f,0_40px_60px_-30px_rgba(90,40,20,.45)]">
      <div className="aspect-[4/5] overflow-hidden rounded-t-[999px]">{children}</div>
    </div>
  ),
  ornament: <Sprig className="w-32" />,
};

export default function Site(props: SiteProps) {
  const { profile, compact } = props;
  const W = eu(profile);
  const n = names(profile);
  const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

  const opening = (
    <>
      <div className="eutv-dawn" />
      <div className="eutv-night" />
      <div className="eutv-sun" />
      <div className="eutv-ridge eutv-ridge-a"><Hills sun={false} className="h-full w-full" /></div>
    </>
  );

  const hero = (
    <header className={`eutv-sky relative flex flex-col items-center overflow-hidden px-5 text-center ${compact ? "h-[750px] pt-[72px]" : "min-h-[100svh] pt-[16svh] md:pt-24"}`}>
      <Grain opacity={0.08} freq={0.8} />
      <OliveBranch draw className={`absolute -left-6 -top-4 rotate-[8deg] ${compact ? "w-[300px]" : "w-[min(46vw,300px)]"}`} style={d(0.2)} />
      <OliveBranch draw className={`absolute -right-6 -top-4 -scale-x-100 rotate-[-8deg] ${compact ? "w-[300px]" : "w-[min(46vw,300px)]"}`} style={d(0.35)} />
      <div className="relative z-10 flex flex-col items-center">
        <p className="eu-in text-[10px] uppercase tracking-[0.55em] text-[var(--t-muted)] md:text-[11px]" style={d(0.2)}>{W.kicker}</p>
        <h1 className={`eu-in mt-5 uppercase leading-[1.02] tracking-[0.06em] ${compact ? "text-[64px]" : "text-[clamp(2.6rem,10vw,5.4rem)]"}`} style={{ ...d(0.4), fontFamily: F.marcellus }}>
          <E path="profile.partner1" className="inline-block">{n.a}</E>
          {n.b && <>
            <span className={`mx-3 inline-block normal-case text-[var(--t-accent)] ${compact ? "text-[54px]" : "text-[clamp(2.4rem,8vw,4.4rem)]"} max-md:block`} style={{ fontFamily: F.vibes }}>&amp;</span>
            <E path="profile.partner2" className="inline-block">{n.b}</E>
          </>}
        </h1>
        <div className="eu-in mt-5 flex items-center gap-4 text-[var(--t-accent)]" style={d(0.7)}>
          <span className="h-px w-10 bg-current md:w-16" />
          <p className="text-[1.4rem] italic text-[var(--t-ink)] md:text-[1.7rem]" style={{ fontFamily: F.cormD }}>{fmt(profile)}</p>
          <span className="h-px w-10 bg-current md:w-16" />
        </div>
        {(profile.venue || profile.city) && <E as="p" path={profile.venue ? "profile.venue" : "profile.city"} className="eu-in mt-2 block text-[10px] uppercase tracking-[0.42em] text-[var(--t-muted)] md:text-[11px]" style={d(0.85)}>{[profile.venue, profile.city].filter(Boolean).join(" · ")}</E>}
      </div>
      <div className={`eu-fade absolute inset-x-0 bottom-0 ${compact ? "h-[60%]" : "h-[52%] md:h-[60%]"}`} style={d(0)}>
        <Hills className="h-full w-full" />
      </div>
    </header>
  );

  return (
    <EuSite
      {...props} id="tuscan-villa" vars={TV_VARS} css={TV_CSS} rootClass="eutv-root eutv-linen" look={TV_LOOK}
      opening={opening} openSec={2.6} heroAt={1.4} hero={hero}
      footer={<LongTable className="mx-auto w-[min(92vw,640px)]" />}
    />
  );
}
