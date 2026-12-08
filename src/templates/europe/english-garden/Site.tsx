"use client";
import type { CSSProperties } from "react";
import type { SiteProps } from "../../types";
import { E } from "@/components/designs/Editable";
import { Grain } from "../../celebrate/_shared/ui";
import { F } from "../_shared/fonts";
import { EuSite, type SiteLook } from "../_shared/kit";
import { eu, names, fmt } from "../_shared/words";
import { Cluster, EG_CSS, Garland, Hedge, Sprig, TeaSet, Trellis } from "./art";

export const EG_VARS = { "--t-bg": "#fbf0f0", "--t-surface": "#fffaf8", "--t-ink": "#4a2230", "--t-muted": "#9a7480", "--t-accent": "#c0617a", "--t-gold": "#7e9a6e" };

export const EG_LOOK: SiteLook = {
  display: F.playfair, text: F.cormD, script: F.marck, body: F.cormB, foil: "text-[var(--t-ink)]", accent: "text-[var(--t-accent)]", italic: true, head: "script",
  panel: "eueg-tile", tile: "eueg-tile", line: "border-[#e6c4ca]", band: "eueg-band",
  button: "inline-block rounded-full bg-[var(--t-accent)] px-8 py-3 text-[11px] uppercase tracking-[0.32em] text-white shadow-[0_10px_24px_-12px_rgba(192,97,122,.8)] transition hover:brightness-110",
  Frame: ({ children }) => (
    <div className="relative">
      <div className="aspect-[4/5] overflow-hidden rounded-[50%] border-[8px] border-white shadow-[0_0_0_1px_#ebcfd3,0_30px_60px_-30px_rgba(120,40,60,.45)]">{children}</div>
      <Cluster className="pointer-events-none absolute -left-8 -top-6 w-32" />
      <Cluster className="pointer-events-none absolute -bottom-6 -right-8 w-28 rotate-180" />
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
      <div className="eueg-gate eueg-gate-l"><Trellis className="h-full w-full" /></div>
      <div className="eueg-gate eueg-gate-r"><Trellis className="h-full w-full" flip /></div>
    </>
  );

  const hero = (
    <header className={`eueg-sky relative flex flex-col items-center overflow-hidden px-5 text-center ${compact ? "h-[750px] pt-[132px]" : "min-h-[100svh] pt-[17svh] md:pt-40"}`}>
      <Grain opacity={0.06} freq={0.9} />
      <Garland bloom className="absolute inset-x-0 top-0 h-[110px] w-full md:h-[150px]" />
      <div className={`eu-fade absolute bottom-0 left-0 ${compact ? "h-[640px] w-[230px]" : "h-[78%] w-[15vw] max-w-[260px] md:h-[86%] md:w-[22vw]"}`} style={d(0)}><Trellis bloom className="h-full w-full" /></div>
      <div className={`eu-fade absolute bottom-0 right-0 ${compact ? "h-[640px] w-[230px]" : "h-[78%] w-[15vw] max-w-[260px] md:h-[86%] md:w-[22vw]"}`} style={d(0)}><Trellis bloom flip className="h-full w-full" /></div>
      <Hedge className={`eu-fade absolute inset-x-0 bottom-0 w-full ${compact ? "h-[170px]" : "h-[150px] md:h-[19svh]"}`} style={d(0.1)} />
      <div className="relative z-10 flex flex-col items-center">
        <p className="eu-in text-[26px] text-[var(--t-accent)] md:text-[30px]" style={{ ...d(0.3), fontFamily: F.marck }}>{W.kicker}</p>
        <h1 className={`eu-in mt-2 italic leading-[1.02] ${compact ? "text-[72px]" : "text-[clamp(3rem,11vw,6rem)]"}`} style={{ ...d(0.5), fontFamily: F.playfair }}>
          <E path="profile.partner1" className="inline-block pr-[0.06em]">{n.a}</E>
          {n.b && <>
            <span className={`mx-3 inline-block not-italic text-[var(--t-accent)] max-md:block ${compact ? "text-[56px]" : "text-[clamp(2.4rem,7vw,4.2rem)]"}`} style={{ fontFamily: F.marck }}>&amp;</span>
            <E path="profile.partner2" className="inline-block pr-[0.06em]">{n.b}</E>
          </>}
        </h1>
        <div className="eu-in mt-4 flex items-center gap-3" style={d(0.8)}>
          <Sprig className="w-16 -scale-x-100 md:w-20" />
          <p className="text-[1.35rem] md:text-[1.6rem]" style={{ fontFamily: F.cormD }}>{fmt(profile)}</p>
          <Sprig className="w-16 md:w-20" />
        </div>
        {(profile.venue || profile.city) && <E as="p" path={profile.venue ? "profile.venue" : "profile.city"} className="eu-in mt-1 block max-w-[64vw] text-[10px] uppercase tracking-[0.42em] md:max-w-none text-[var(--t-muted)] md:text-[11px]" style={d(0.95)}>{[profile.venue, profile.city].filter(Boolean).join(" · ")}</E>}
      </div>
      <div className={`eu-grow relative z-10 mt-auto ${compact ? "w-[470px]" : "w-[min(88vw,520px)]"}`} style={d(1)}>
        <TeaSet className="relative z-10 -mb-[18px] w-full" />
        <div className="relative mx-[-12%] h-[46px] rounded-t-[6px] bg-[linear-gradient(180deg,#fffaf8,#f6e6e7)] shadow-[0_-1px_0_#ebcfd3]">
          <div className="eueg-lace absolute inset-x-0 -bottom-[11px] h-3" />
        </div>
      </div>
    </header>
  );

  return (
    <EuSite
      {...props} id="english-garden" vars={EG_VARS} css={EG_CSS} rootClass="eueg-root" look={EG_LOOK}
      opening={opening} openSec={2.6} heroAt={1.1} hero={hero}
      footer={<Cluster className="mx-auto w-28" />}
    />
  );
}
