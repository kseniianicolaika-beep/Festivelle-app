"use client";
import type { CardProps } from "../../types";
import { F } from "../_shared/fonts";
import { EuCard } from "../_shared/kit";
import { Cluster, EG_CSS, Garland, Sprig, TeaSet } from "./art";
import { EG_VARS } from "./Site";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  return (
    <EuCard
      id="english-garden" kind={kind} profile={profile} theme={theme} design={design} className={`shadow-[0_50px_100px_-50px_rgba(120,40,60,.45)] ${className}`}
      vars={EG_VARS} css={EG_CSS} rootClass="eueg-root" still={!animate} mode="stack"
      look={{ display: F.playfair, script: F.marck, body: F.cormB, foil: "text-[var(--t-ink)]", accent: "text-[var(--t-accent)]", muted: "text-[var(--t-muted)]", rule: "text-[var(--t-accent)]", italic: true }}
      rule={<Sprig className="w-[28cqw]" />}
      art={(s) => <TeaSet style={{ width: s === "tall" ? "62cqw" : s === "square" ? "30cqw" : s === "wide" ? "100%" : "60cqw" }} />}
      small={<Cluster className="w-full" />}
      top="15cqw"
      deco={(s) => (
        <>
          <div className="pointer-events-none absolute inset-[3cqw] rounded-[1cqw] border border-[#ebcfd3]" />
          <div className="pointer-events-none absolute inset-[4.2cqw] rounded-[0.8cqw] border border-dashed border-[#f0d9dc]" />
          {s === "wide"
            ? <Cluster className="pointer-events-none absolute -left-[2cqw] -top-[2cqw] w-[20cqw]" />
            : <>
              <Garland className="pointer-events-none absolute inset-x-0 top-0 h-[16cqw] w-full" />
              <Cluster className="pointer-events-none absolute -bottom-[3cqw] -right-[3cqw] w-[22cqw] rotate-180" />
            </>}
        </>
      )}
    />
  );
}
