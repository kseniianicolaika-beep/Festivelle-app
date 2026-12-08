"use client";
import type { CSSProperties } from "react";
import type { SiteProps } from "../../types";
import { E } from "@/components/designs/Editable";
import { F } from "../_shared/fonts";
import { EuSite, type SiteLook } from "../_shared/kit";
import { eu, names, fmt, dateParts } from "../_shared/words";
import { Birches, Fjord, NM_CSS, Rule } from "./art";

export const NM_VARS = { "--t-bg": "#f6f6f3", "--t-surface": "#ffffff", "--t-ink": "#1f2429", "--t-muted": "#858d96", "--t-accent": "#5e7a96", "--t-gold": "#b9bfc5" };

export const NM_LOOK: SiteLook = {
  display: F.jostD, script: F.cormD, body: F.jost, foil: "font-light text-[var(--t-ink)]", accent: "text-[var(--t-accent)]", upper: true,
  panel: "eunm-tile", tile: "eunm-tile", line: "border-[#c9ced3]", band: "eunm-band",
  button: "inline-block border border-[var(--t-ink)] px-8 py-3 text-[11px] uppercase tracking-[0.35em] transition hover:bg-[var(--t-ink)] hover:text-white",
  Frame: ({ children }) => (
    <div className="relative">
      <div className="absolute -right-4 -top-4 h-full w-full border border-[#c3c9cf]" />
      <div className="relative aspect-[4/5] overflow-hidden bg-[#e9ebec]">{children}</div>
    </div>
  ),
  ornament: <Rule className="w-28 text-[#a3abb3]" />,
};

/** Name size that keeps the longest word on one line. */
const nameSize = (a: string, b: string, compact?: boolean) => {
  const len = Math.max(a.length, (b ? b.length + 2 : 0), 4);
  const px = Math.min(120, Math.round(600 / (len * 0.8)));
  return compact ? `${px}px` : `min(${Math.min(17, Math.round(100 / len))}vw, ${px}px)`;
};

export default function Site(props: SiteProps) {
  const { profile, compact } = props;
  const W = eu(profile);
  const n = names(profile);
  const dp = dateParts(profile);
  const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;
  const label = "text-[10px] uppercase tracking-[0.42em] text-[var(--t-muted)] md:text-[11px]";

  const opening = (
    <div className="eunm-op">
      <span className="eunm-line eunm-h" />
      <span className="eunm-line eunm-v" />
      <span className="eunm-sq" />
    </div>
  );

  const hero = (
    <header className={`relative flex flex-col px-6 md:px-12 ${compact ? "h-[750px] py-8" : "min-h-[100svh] py-8 md:py-10"}`}>
      {/* masthead */}
      <div className="eu-fade flex items-end justify-between gap-4 border-b border-[var(--t-ink)] pb-3" style={d(0)}>
        <p className={label}>{W.kicker}</p>
        {dp && <p className={`${label} text-[var(--t-ink)]`}>{dp.dd} · {dp.mm} · {dp.year}</p>}
      </div>
      <div className={`grid flex-1 items-center gap-8 py-8 ${compact ? "grid-cols-[1.25fr_1fr]" : "md:grid-cols-[1.25fr_1fr]"}`}>
        <div>
          <h1 className="font-extralight uppercase leading-[0.95] tracking-[0.06em]" style={{ fontFamily: F.jostD, fontSize: nameSize(n.a, n.b, compact) }}>
            <E path="profile.partner1" className="eu-in block" >{n.a}</E>
            {n.b && <span className="eu-in block" style={d(0.15)}><span className="font-light text-[var(--t-accent)]">&amp;&nbsp;</span><E path="profile.partner2">{n.b}</E></span>}
          </h1>
          <div className="eu-in mt-8 flex items-center gap-5" style={d(0.35)}>
            <span className="h-px w-16 bg-[var(--t-ink)]" />
            <p className="text-[1.05rem] font-light tracking-[0.08em] md:text-[1.2rem]">{fmt(profile)}</p>
          </div>
          {(profile.venue || profile.city) && <E as="p" path={profile.venue ? "profile.venue" : "profile.city"} className={`eu-in mt-3 block pl-[84px] ${label}`} style={d(0.45)}>{[profile.venue, profile.city].filter(Boolean).join(" · ")}</E>}
        </div>
        <div className={`eu-fade relative mx-auto w-full ${compact ? "h-[520px] max-w-[420px]" : "h-[46svh] max-w-[440px] md:h-[min(64svh,600px)]"}`} style={d(0.1)}>
          <div className="absolute inset-0 border border-[#cfd4d9] bg-white" />
          <Fjord draw className="absolute inset-x-[6%] bottom-[14%] w-[88%]" style={d(0.2)} />
          <Birches rise className="absolute bottom-[14%] right-[6%] h-[80%] w-auto" />
          <span className="absolute bottom-[14%] left-[6%] right-[6%] h-px bg-[var(--t-ink)]" />
          <p className={`absolute bottom-[5%] left-[6%] ${label}`}>{profile.city}</p>
          <p className={`absolute bottom-[5%] right-[6%] ${label}`}>{dp?.year}</p>
        </div>
      </div>
      <div className="eu-fade flex items-center justify-between border-t border-[var(--t-ink)] pt-3" style={d(0.5)}>
        <p className={label}>{W.line}</p>
        <p className={label}>{compact ? "" : W.scroll}</p>
      </div>
    </header>
  );

  return (
    <EuSite
      {...props} id="nordic-minimal" vars={NM_VARS} css={NM_CSS} rootClass="eunm-root" look={NM_LOOK}
      opening={opening} openSec={3} heroAt={2} hero={hero}
      footer={<Rule className="mx-auto w-24 text-[#a3abb3]" />}
    />
  );
}
