"use client";
import type { CardProps } from "../../types";
import { F } from "../_shared/fonts";
import { EuCard } from "../_shared/kit";
import { Birches, Fjord, NM_CSS, Rule } from "./art";
import { NM_VARS } from "./Site";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  return (
    <EuCard
      id="nordic-minimal" kind={kind} profile={profile} theme={theme} design={design} className={`shadow-[0_40px_90px_-50px_rgba(31,36,41,.45)] ${className}`}
      vars={NM_VARS} css={NM_CSS} rootClass="eunm-root" still={!animate} mode="left"
      look={{ display: F.jostD, script: F.cormD, body: F.jost, foil: "font-light", accent: "text-[var(--t-accent)]", muted: "text-[var(--t-muted)]", rule: "text-[var(--t-ink)]", upper: true, amp: "display", nameScale: 0.92 }}
      rule={<Rule className="w-[26cqw] text-[var(--t-ink)]" />}
      art={(s) => <Fjord style={{ width: s === "wide" ? "100%" : s === "square" ? "40cqw" : s === "tall" ? "74cqw" : "62cqw" }} />}
      small={<Birches className="mx-auto h-[24cqw] w-auto" />}
      deco={(s) => (
        <>
          <div className="pointer-events-none absolute inset-[4cqw] border border-[#cfd4d9]" />
          {s !== "wide" && s !== "square" && <Birches className="pointer-events-none absolute bottom-[4cqw] right-[7cqw] h-[34cqw] w-auto opacity-90" />}
        </>
      )}
    />
  );
}
