"use client";
import type { CSSProperties } from "react";
import type { SiteProps } from "../../types";
import { E } from "@/components/designs/Editable";
import { Grain } from "../../celebrate/_shared/ui";
import { F } from "../_shared/fonts";
import { EuSite, type SiteLook } from "../_shared/kit";
import { eu, names, fmt } from "../_shared/words";
import { Bundle, Field, FieldLines, PL_CSS, Spray, Sprig } from "./art";

export const PL_VARS = { "--t-bg": "#f5f1f8", "--t-surface": "#fbf9fc", "--t-ink": "#352a45", "--t-muted": "#857a95", "--t-accent": "#8e6bb8", "--t-gold": "#8fa58a" };

export const PL_LOOK: SiteLook = {
  display: F.italiana, text: F.cormD, script: F.caveatS, body: F.cormB, foil: "text-[var(--t-ink)]", accent: "text-[var(--t-accent)]",
  panel: "eupl-tile shadow-[0_30px_60px_-40px_rgba(80,50,120,.4)]", tile: "eupl-tile", line: "border-[#cbbfdc]", band: "eupl-band",
  button: "inline-block rounded-full border border-[var(--t-accent)] px-8 py-3 text-[11px] uppercase tracking-[0.35em] text-[var(--t-accent)] transition hover:bg-[var(--t-accent)] hover:text-white",
  Frame: ({ children }) => (
    <div className="relative">
      <div className="aspect-[4/5] overflow-hidden rounded-[46%_46%_40%_40%/32%_32%_22%_22%] border-[8px] border-white shadow-[0_30px_60px_-30px_rgba(80,50,120,.5)]">{children}</div>
      <Spray className="pointer-events-none absolute -bottom-6 -left-12 w-32" />
      <Spray className="pointer-events-none absolute -bottom-6 -right-12 w-28 -scale-x-100" />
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
      <div className="eupl-op" />
      <div className="eupl-sun" />
      <FieldLines className="absolute inset-x-0 bottom-0 h-[64%] w-full" />
    </>
  );

  const hero = (
    <header className={`eupl-sky relative flex flex-col items-center overflow-hidden px-5 text-center ${compact ? "h-[750px] pt-14" : "min-h-[100svh] pt-[11svh] md:pt-16"}`}>
      <Grain opacity={0.07} freq={0.85} />
      <div className={`eu-fade absolute inset-x-0 bottom-0 ${compact ? "h-[66%]" : "h-[58%] md:h-[66%]"}`} style={d(0)}>
        <Field className="h-full w-full" />
      </div>
      <div className="relative z-10 flex flex-col items-center">
        <p className="eu-in text-[22px] text-[var(--t-accent)] md:text-[26px]" style={{ ...d(0.2), fontFamily: F.caveatS }}>{W.kicker}</p>
        <h1 className={`eu-in mt-2 leading-[1] ${compact ? "text-[80px]" : "text-[clamp(3.4rem,12vw,6.6rem)]"}`} style={{ ...d(0.4), fontFamily: F.italiana }}>
          <E path="profile.partner1" className="inline-block">{n.a}</E>
          {n.b && <>
            <span className={`mx-4 inline-block text-[var(--t-accent)] max-md:block ${compact ? "text-[52px]" : "text-[clamp(2.4rem,7vw,4rem)]"}`} style={{ fontFamily: F.caveatS }}>&amp;</span>
            <E path="profile.partner2" className="inline-block">{n.b}</E>
          </>}
        </h1>
        <p className="eu-in mt-4 text-[11px] uppercase tracking-[0.5em] md:text-[12px]" style={d(0.7)}>{fmt(profile)}</p>
        {(profile.venue || profile.city) && <E as="p" path={profile.venue ? "profile.venue" : "profile.city"} className="eu-in mt-2 block text-[1.15rem] italic text-[var(--t-muted)] md:text-[1.3rem]" style={{ ...d(0.85), fontFamily: F.cormD }}>{[profile.venue, profile.city].filter(Boolean).join(", ")}</E>}
      </div>
      <div className={`eu-in absolute bottom-[-10px] left-[-30px] ${compact ? "w-[220px]" : "w-[min(40vw,260px)]"}`} style={d(0.5)}><div className="eupl-sway"><Spray className="w-full" /></div></div>
      <div className={`eu-in absolute bottom-[-10px] right-[-30px] ${compact ? "w-[200px]" : "w-[min(36vw,240px)]"}`} style={d(0.6)}><div className="eupl-sway"><Spray className="w-full -scale-x-100" /></div></div>
    </header>
  );

  return (
    <EuSite
      {...props} id="provence-lavender" vars={PL_VARS} css={PL_CSS} rootClass="eupl-root" look={PL_LOOK}
      opening={opening} openSec={2.8} heroAt={1.7} hero={hero}
      footer={<Bundle className="mx-auto w-28" />}
    />
  );
}
