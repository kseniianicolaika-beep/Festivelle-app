"use client";
import type { CSSProperties } from "react";
import type { SiteProps } from "../../types";
import { E } from "@/components/designs/Editable";
import { Grain } from "../../celebrate/_shared/ui";
import { F } from "../_shared/fonts";
import { EuSite, type SiteLook } from "../_shared/kit";
import { eu, names, fmt } from "../_shared/words";
import { Arcade, Chandelier, Curtain, Flourish, Floor, VB_CSS, Waltz } from "./art";

export const VB_VARS = { "--t-bg": "#0e0d10", "--t-surface": "#17151a", "--t-ink": "#f1e6cf", "--t-muted": "#a89a7e", "--t-accent": "#d6b36a", "--t-gold": "#c9a45c" };

export const VB_LOOK: SiteLook = {
  display: F.cinzelD, text: F.cormD, script: F.pinyon, body: F.cormB, foil: "euvb-foil", accent: "text-[var(--t-accent)]", upper: true, head: "script",
  panel: "euvb-tile", tile: "euvb-tile", line: "border-[#c9a45c]/50", band: "euvb-band",
  button: "inline-block border border-[#c9a45c] px-8 py-3 text-[11px] uppercase tracking-[0.4em] text-[var(--t-accent)] shadow-[inset_0_0_0_4px_#0e0d10,inset_0_0_0_5px_rgba(214,179,106,.35)] transition hover:bg-[#c9a45c] hover:text-[#0e0d10]",
  Frame: ({ children }) => (
    <div className="relative bg-[linear-gradient(135deg,#7d5f2a,#f0d79a_30%,#a88340_55%,#f5e2b0_80%,#7d5f2a)] p-[8px] shadow-[0_40px_80px_-30px_rgba(214,179,106,.35)] [clip-path:polygon(0_8%,8%_0,92%_0,100%_8%,100%_92%,92%_100%,8%_100%,0_92%)]">
      <div className="aspect-[4/5] overflow-hidden bg-black [clip-path:polygon(0_7.6%,7.6%_0,92.4%_0,100%_7.6%,100%_92.4%,92.4%_100%,7.6%_100%,0_92.4%)]">{children}</div>
    </div>
  ),
  ornament: <Flourish className="w-44" />,
};

export default function Site(props: SiteProps) {
  const { profile, compact } = props;
  const W = eu(profile);
  const n = names(profile);
  const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

  const opening = (
    <div className="absolute inset-0 bg-[#0e0d10]">
      <Curtain side="l" />
      <Curtain side="r" />
      <div className="euvb-pelmet" />
    </div>
  );

  const hero = (
    <header className={`relative flex flex-col items-center overflow-hidden px-5 text-center ${compact ? "h-[750px]" : "min-h-[100svh]"}`}>
      <Arcade className="eu-fade pointer-events-none absolute inset-x-0 top-0 h-[78%] w-full" style={d(0)} />
      <Floor className="eu-fade pointer-events-none absolute inset-x-0 bottom-0 h-[24%] w-full" style={d(0.1)} />
      <Grain opacity={0.08} blend="screen" freq={0.9} />
      <div className={`euvb-sway relative z-[1] ${compact ? "-mt-2 w-[300px]" : "-mt-2 w-[min(78vw,400px)]"}`}>
        <Chandelier lit className="w-full" />
      </div>
      <div className={`relative z-[2] flex flex-col items-center ${compact ? "-mt-1" : "-mt-[4vw] md:-mt-6"}`}>
        <p className="eu-in text-[10px] uppercase tracking-[0.55em] text-[var(--t-muted)] md:text-[11px]" style={d(0.9)}>{W.kicker}</p>
        <h1 className={`eu-in mt-4 uppercase leading-[1.02] tracking-[0.08em] ${compact ? "text-[54px]" : "text-[clamp(2.2rem,8.4vw,4.6rem)]"}`} style={{ ...d(1.05), fontFamily: F.cinzelD }}>
          <E path="profile.partner1" className="euvb-foil euvb-shine">{n.a}</E>
          {n.b && <>
            <span className={`block normal-case tracking-normal text-[var(--t-accent)] ${compact ? "text-[46px] leading-[1.15]" : "text-[clamp(2.4rem,7vw,3.8rem)] leading-[1.15]"}`} style={{ fontFamily: F.pinyon }}>&amp;</span>
            <E path="profile.partner2" className="euvb-foil euvb-shine">{n.b}</E>
          </>}
        </h1>
        <p className="eu-in mt-3 text-[1.4rem] italic text-[var(--t-accent)] md:text-[1.7rem]" style={{ ...d(1.25), fontFamily: F.cormD }}>{W.line}</p>
        <div className="eu-in mt-4 flex items-center gap-4" style={d(1.4)}>
          <span className="h-px w-10 bg-[#c9a45c]/70 md:w-16" />
          <p className="text-[11px] uppercase tracking-[0.42em] md:text-[12px]">{fmt(profile)}</p>
          <span className="h-px w-10 bg-[#c9a45c]/70 md:w-16" />
        </div>
        {(profile.venue || profile.city) && <E as="p" path={profile.venue ? "profile.venue" : "profile.city"} className="eu-in mt-2 block text-[10px] uppercase tracking-[0.42em] text-[var(--t-muted)] md:text-[11px]" style={d(1.5)}>{[profile.venue, profile.city].filter(Boolean).join(" · ")}</E>}
      </div>
      <div className={`eu-fade pointer-events-none absolute bottom-[3%] z-[1] ${compact ? "left-[10%] w-[120px]" : "left-[4%] hidden w-[min(13vw,160px)] md:block"}`} style={d(1.6)}>
        <div className="euvb-spin"><Waltz className="w-full drop-shadow-[0_0_18px_rgba(214,179,106,.25)]" /></div>
      </div>
      <div className={`eu-fade pointer-events-none absolute bottom-[3%] z-[1] ${compact ? "right-[10%] w-[120px]" : "right-[4%] hidden w-[min(13vw,160px)] md:block"}`} style={d(1.75)}>
        <div className="euvb-spin -scale-x-100" style={{ animationDelay: "-3s" }}><Waltz className="w-full drop-shadow-[0_0_18px_rgba(214,179,106,.25)]" /></div>
      </div>
      {!compact && <div className="eu-fade pointer-events-none relative z-[1] mx-auto mt-auto w-[30vw] max-w-[130px] pb-6 md:hidden" style={d(1.6)}><div className="euvb-spin"><Waltz className="w-full" /></div></div>}
    </header>
  );

  return (
    <EuSite
      {...props} id="vienna-ball" vars={VB_VARS} css={VB_CSS} rootClass="euvb-root" look={VB_LOOK}
      opening={opening} openSec={3.2} heroAt={1.2} hero={hero}
      footer={<div className="mx-auto w-28 opacity-90"><Waltz className="w-full" /></div>}
    />
  );
}
