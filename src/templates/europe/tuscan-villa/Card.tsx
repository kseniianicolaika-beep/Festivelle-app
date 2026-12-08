"use client";
import type { CardProps } from "../../types";
import { F } from "../_shared/fonts";
import { EuCard } from "../_shared/kit";
import { Loggia, OliveBranch, Sprig, TV_CSS } from "./art";
import { TV_VARS } from "./Site";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  return (
    <EuCard
      id="tuscan-villa" kind={kind} profile={profile} theme={theme} design={design} className={`shadow-[0_50px_100px_-50px_rgba(90,40,20,.5)] ${className}`}
      vars={TV_VARS} css={TV_CSS} rootClass="eutv-root eutv-linen" still={!animate} mode="stack"
      look={{ display: F.marcellus, script: F.vibes, body: F.cormB, foil: "text-[var(--t-ink)]", accent: "text-[var(--t-accent)]", muted: "text-[var(--t-muted)]", rule: "text-[var(--t-accent)]", upper: true, nameScale: 0.86 }}
      rule={<Sprig className="w-[26cqw]" />}
      art={(s) => s === "wide"
        ? <Loggia style={{ width: "24cqw" }} />
        : <Loggia style={{ width: s === "tall" ? "50cqw" : s === "square" ? "22cqw" : "34cqw" }} />}
      small={<OliveBranch className="w-full" />}
      deco={(s) => (
        <>
          <div className="pointer-events-none absolute inset-[3cqw] border border-[#d9b48f]" />
          {s !== "wide" && <>
            <OliveBranch className="pointer-events-none absolute -left-[3cqw] -top-[2cqw] w-[34cqw] rotate-[10deg]" />
            <OliveBranch className="pointer-events-none absolute -bottom-[3.5cqw] -right-[6cqw] w-[26cqw] rotate-[200deg]" />
          </>}
        </>
      )}
    />
  );
}
