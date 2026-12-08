"use client";
import type { CSSProperties } from "react";
import type { CardProps } from "../../types";
import { F } from "../_shared/fonts";
import { EuCard } from "../_shared/kit";
import { BB_CSS, BrunchTable, LemonBranch, Squiggle, Tile } from "./art";
import { BB_VARS } from "./Site";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  return (
    <EuCard
      id="bridal-brunch" kind={kind} profile={profile} theme={theme} design={design} className={`shadow-[0_40px_90px_-50px_rgba(120,80,10,.55)] ${className}`}
      vars={BB_VARS} css={BB_CSS} rootClass="eubb-root" still={!animate} mode="stack"
      look={{ display: F.fraunD, script: F.caveatS, body: F.cormB, foil: "eubb-ink", accent: "text-[#c9661a]", muted: "text-[var(--t-muted)]", rule: "text-[var(--t-accent)]", italic: true, nameScale: 1.15 }}
      rule={<Squiggle className="w-[32cqw]" />}
      art={(s) => s === "wide"
        ? <LemonBranch className="w-[90%]" />
        : <BrunchTable style={{ width: s === "tall" ? "84cqw" : s === "square" ? "44cqw" : "70cqw" }} />}
      small={<Tile className="w-full" />}
      top="19cqw" bottom="9cqw"
      deco={(s) => {
        const sq = s === "square";
        return (
          <>
            {s !== "wide" && <div className="eubb-awning" style={{ "--aw": sq ? "4.5cqw" : "13cqw", "--st": sq ? "2.5cqw" : "6cqw" } as CSSProperties} />}
            <div className="pointer-events-none absolute inset-[3cqw] rounded-[3cqw] border-[0.4cqw] border-[var(--t-accent)]" style={s === "wide" ? undefined : { top: sq ? "5.5cqw" : "16cqw" }} />
            {s !== "wide" && <>
              <LemonBranch className={`pointer-events-none absolute left-0 ${sq ? "top-[1.5cqw] w-[15cqw]" : "top-[7cqw] w-[30cqw]"}`} />
              <LemonBranch className={`pointer-events-none absolute right-0 -scale-x-100 ${sq ? "top-[1.5cqw] w-[15cqw]" : "top-[7cqw] w-[30cqw]"}`} />
            </>}
            {s === "wide" && <div className="eubb-awning" style={{ "--aw": "9cqw", "--st": "4.5cqw" } as CSSProperties} />}
          </>
        );
      }}
    />
  );
}
