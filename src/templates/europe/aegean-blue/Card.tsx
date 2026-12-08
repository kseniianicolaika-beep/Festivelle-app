"use client";
import type { CardProps } from "../../types";
import { F } from "../_shared/fonts";
import { EuCard } from "../_shared/kit";
import { AB_CSS, DomeVignette, Wave } from "./art";
import { AB_VARS } from "./Site";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  return (
    <EuCard
      id="aegean-blue" kind={kind} profile={profile} theme={theme} design={design} className={`shadow-[0_50px_100px_-50px_rgba(19,41,75,.5)] ${className}`}
      vars={AB_VARS} css={AB_CSS} rootClass="euab-root" still={!animate} mode="crest"
      look={{ display: F.italiana, script: F.vibes, body: F.cormB, foil: "euab-ink", accent: "text-[var(--t-accent)]", muted: "text-[var(--t-muted)]", rule: "text-[var(--t-accent)]", amp: "script" }}
      rule={<Wave className="w-[24cqw]" />}
      art={(s) => <DomeVignette style={{ width: s === "tall" ? "50cqw" : s === "square" ? "20cqw" : s === "wide" ? "100%" : "38cqw" }} />}
      small={<DomeVignette className="w-full" />}
      top="15cqw"
      deco={(s) => s === "wide" ? (
        <div className="pointer-events-none absolute inset-[3.5cqw] rounded-[2cqw] border border-[var(--t-accent)]/40" />
      ) : (
        <>
          <div className="pointer-events-none absolute inset-[4cqw] rounded-t-[46cqw] border border-[var(--t-accent)]/45" />
          <div className="pointer-events-none absolute inset-[5.4cqw] rounded-t-[44cqw] border border-[var(--t-accent)]/20" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.2cqw] bg-[var(--t-accent)]" />
        </>
      )}
    />
  );
}
