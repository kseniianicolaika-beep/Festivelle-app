"use client";
import type { CardProps } from "../../types";
import { F } from "../_shared/fonts";
import { EuCard } from "../_shared/kit";
import { Bracket, Chandelier, Flourish, VB_CSS, Waltz } from "./art";
import { VB_VARS } from "./Site";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  return (
    <EuCard
      id="vienna-ball" kind={kind} profile={profile} theme={theme} design={design} className={`shadow-[0_50px_100px_-40px_rgba(0,0,0,.7)] ${className}`}
      vars={VB_VARS} css={VB_CSS} rootClass="euvb-root" still={!animate} mode="crest"
      look={{ display: F.cinzelD, script: F.pinyon, body: F.cormB, foil: `euvb-foil ${animate ? "euvb-shine" : ""}`, accent: "text-[var(--t-accent)]", muted: "text-[var(--t-muted)]", rule: "text-[#c9a45c]", upper: true, nameScale: 0.9 }}
      rule={<Flourish className="w-[34cqw]" />}
      art={(s) => s === "wide"
        ? <Waltz className="w-[62%]" />
        : <Chandelier style={{ width: s === "tall" ? "60cqw" : s === "square" ? "26cqw" : "50cqw" }} />}
      small={<Chandelier className="w-full" />}
      top="6cqw"
      deco={(s) => (
        <>
          <div className="pointer-events-none absolute inset-[3cqw] border border-[#c9a45c]/80" />
          <div className="pointer-events-none absolute inset-[4.2cqw] border border-[#c9a45c]/35" />
          {s !== "wide" && <>
            <Bracket className="pointer-events-none absolute left-[4.2cqw] top-[4.2cqw] w-[11cqw]" />
            <Bracket className="pointer-events-none absolute right-[4.2cqw] top-[4.2cqw] w-[11cqw] -scale-x-100" />
            <Bracket className="pointer-events-none absolute bottom-[4.2cqw] left-[4.2cqw] w-[11cqw] -scale-y-100" />
            <Bracket className="pointer-events-none absolute bottom-[4.2cqw] right-[4.2cqw] w-[11cqw] -scale-100" />
          </>}
        </>
      )}
    />
  );
}
