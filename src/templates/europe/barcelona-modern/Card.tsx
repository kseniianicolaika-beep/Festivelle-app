"use client";
import type { CardProps } from "../../types";
import { F } from "../_shared/fonts";
import { EuCard } from "../_shared/kit";
import { BM, BM_CSS, MosaicBand, MosaicDisc, Tile, TileRow } from "./art";
import { BM_VARS } from "./Site";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  return (
    <EuCard
      id="barcelona-modern" kind={kind} profile={profile} theme={theme} design={design} className={`shadow-[0_40px_90px_-50px_rgba(59,31,26,.55)] ${className}`}
      vars={BM_VARS} css={BM_CSS} rootClass="eubm-root" still={!animate} mode="stack"
      look={{ display: F.unb, script: F.caveatS, body: F.jost, foil: "font-semibold", accent: "text-[var(--t-accent)]", muted: "text-[var(--t-muted)]", rule: "text-[var(--t-accent)]", upper: true, amp: "display", nameScale: 0.74 }}
      rule={<TileRow className="w-[22cqw]" />}
      art={(s) => s === "wide"
        ? <MosaicDisc className="w-[88%]" />
        : <div className="relative" style={{ width: s === "tall" ? "60cqw" : s === "square" ? "30cqw" : "46cqw" }}>
            <MosaicDisc className="w-full" />
            <Tile className="absolute -right-[6%] -top-[4%] w-[24%] rotate-6 drop-shadow-md" />
          </div>}
      small={<Tile className="mx-auto w-[70%]" a={BM.terra} b={BM.sand} />}
      top="17cqw" bottom="13cqw"
      deco={(s) => s === "wide" ? (
        <MosaicBand className="pointer-events-none absolute inset-x-0 bottom-0 h-[9cqw] w-full" seed={5} />
      ) : (
        <>
          <MosaicBand className="pointer-events-none absolute inset-x-0 top-0 h-[11cqw] w-full rotate-180" seed={4} />
          <MosaicBand className="pointer-events-none absolute inset-x-0 bottom-0 h-[8cqw] w-full" seed={8} />
        </>
      )}
    />
  );
}
