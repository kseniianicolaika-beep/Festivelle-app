"use client";
import type { CSSProperties } from "react";
import type { SiteProps } from "../../types";
import { E } from "@/components/designs/Editable";
import { F } from "../_shared/fonts";
import { EuSite, type SiteLook } from "../_shared/kit";
import { eu, names, fmt } from "../_shared/words";
import { BM, BM_CSS, GRID, MosaicBand, MosaicDisc, Tile, TileRow } from "./art";

export const BM_VARS = { "--t-bg": BM.cream, "--t-surface": "#ffffff", "--t-ink": BM.ink, "--t-muted": "#8f6b5c", "--t-accent": BM.terra, "--t-gold": BM.ochre };

export const BM_LOOK: SiteLook = {
  display: F.unb, text: F.jostD, script: F.caveatS, body: F.jost, foil: "font-medium text-[var(--t-ink)]", accent: "text-[var(--t-accent)]", upper: true, head: "script",
  panel: "eubm-panel", tile: "eubm-tile", line: "border-[#d9b9a0]", band: "eubm-band",
  button: `inline-block rounded-full bg-[#1f4e9c] px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.3em] text-white transition hover:bg-[var(--t-accent)]`,
  Frame: ({ children }) => (
    <div className="relative aspect-square">
      <MosaicDisc className="eubm-spin absolute -inset-[9%] h-[118%] w-[118%]" rays={false} seed={21} />
      <div className="absolute inset-[6%] overflow-hidden rounded-full border-[6px] border-white">{children}</div>
    </div>
  ),
  ornament: <TileRow className="w-28" />,
};

const sizeFor = (a: string, b: string, compact?: boolean) => {
  const len = Math.max(a.length, b ? b.length + 2 : 0, 4);
  const px = Math.min(112, Math.round(560 / (len * 0.98)));
  return compact ? `${px}px` : `min(${Math.min(15, Math.round(78 / len))}vw, ${px}px)`;
};

export default function Site(props: SiteProps) {
  const { profile, compact } = props;
  const W = eu(profile);
  const n = names(profile);
  const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

  const opening = (
    <div className="eubm-grid">
      {GRID.map((g, i) => {
        const col = i % 8, row = Math.floor(i / 8);
        return <span key={i} className="eubm-t" style={{ background: g.c, "--a": `${0.1 + g.k * 0.2}s`, "--b": `${1.5 + (col + row) * 0.06}s` } as CSSProperties} />;
      })}
    </div>
  );

  const hero = (
    <header className={`relative overflow-hidden ${compact ? "h-[750px]" : "min-h-[100svh]"}`}>
      {/* geometry */}
      <div className={`eu-grow absolute ${compact ? "-right-[120px] top-[40px] w-[640px]" : "-right-[24vw] top-[16px] w-[96vw] md:-right-[160px] md:top-[7svh] md:w-[min(62vw,760px)]"}`} style={d(0.1)}>
        <MosaicDisc className="eubm-spin w-full drop-shadow-[0_30px_40px_rgba(59,31,26,.25)]" />
      </div>
      <div className={`eu-fade absolute rounded-t-full ${compact ? "-left-[60px] bottom-[60px] h-[130px] w-[260px]" : "-left-[60px] bottom-[60px] hidden h-[130px] w-[260px] md:block"}`} style={{ ...d(0.3), background: BM.ochre }} />
      <Tile className={`eu-grow absolute rotate-6 shadow-xl ${compact ? "left-[640px] top-[70px] w-[92px]" : "left-[6%] top-[5svh] w-[64px] md:left-[50%] md:top-[9%] md:w-[92px]"}`} style={d(0.5)} />
      <Tile a={BM.terra} b={BM.sand} className={`eu-grow absolute -rotate-3 shadow-xl ${compact ? "left-[570px] top-[150px] w-[64px]" : "hidden md:left-[45%] md:top-[19%] md:block md:w-[64px]"}`} style={d(0.6)} />

      <div className={`relative flex h-full flex-col justify-center ${compact ? "max-w-[620px] pb-[140px] pl-16 pt-10" : "min-h-[100svh] px-6 pb-[150px] pt-[400px] md:max-w-[56%] md:pl-16 md:pt-16"}`}>
        <p className="eu-in inline-flex w-fit items-center gap-3 rounded-full bg-white/80 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.35em] text-[var(--t-accent)] shadow-sm md:text-[11px]" style={d(0.2)}>
          <span className="h-2 w-2 rotate-45 bg-[var(--t-accent)]" />{W.kicker}
        </p>
        <h1 className="mt-5 font-semibold uppercase leading-[0.98] tracking-[-0.01em]" style={{ fontFamily: F.unb, fontSize: sizeFor(n.a, n.b, compact) }}>
          <E path="profile.partner1" className="eu-in block" >{n.a}</E>
          {n.b && <span className="eu-in block" style={d(0.15)}><span className="text-[var(--t-accent)]">&amp; </span><E path="profile.partner2">{n.b}</E></span>}
        </h1>
        <div className="eu-in mt-7 flex flex-wrap items-center gap-3" style={d(0.35)}>
          <p className={`rounded-full bg-[#1f4e9c] px-5 py-2.5 text-[13px] font-medium tracking-[0.12em] text-white md:text-[15px]`} style={{ fontFamily: F.jostD }}>{fmt(profile)}</p>
          {(profile.venue || profile.city) && <E as="p" path={profile.venue ? "profile.venue" : "profile.city"} className="block text-[11px] uppercase tracking-[0.3em] text-[var(--t-muted)] md:text-[12px]">{[profile.venue, profile.city].filter(Boolean).join(" · ")}</E>}
        </div>
      </div>
      <MosaicBand className="eu-fade absolute inset-x-0 bottom-0 h-[110px] w-full" style={d(0.2)} />
    </header>
  );

  return (
    <EuSite
      {...props} id="barcelona-modern" vars={BM_VARS} css={BM_CSS} rootClass="eubm-root" look={BM_LOOK}
      opening={opening} openSec={2.6} heroAt={1.6} hero={hero}
      footer={<MosaicBand className="mx-auto h-[60px] w-full max-w-[520px] rounded-full" seed={9} />}
    />
  );
}
