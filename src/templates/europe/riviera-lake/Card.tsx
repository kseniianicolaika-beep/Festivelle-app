"use client";
import type { CardProps } from "../../types";
import { F } from "../_shared/fonts";
import { EuCard } from "../_shared/kit";
import { Balustrade, LakeWindow, Pennant, RL_CSS } from "./art";
import { RL_VARS } from "./Site";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  return (
    <EuCard
      id="riviera-lake" kind={kind} profile={profile} theme={theme} design={design} className={`shadow-[0_50px_100px_-50px_rgba(10,12,40,.8)] ${className}`}
      vars={RL_VARS} css={RL_CSS} rootClass="eurl-root" still={!animate} mode="stack"
      look={{ display: F.gilda, script: F.pinyon, body: F.cormB, foil: `eurl-foil ${animate ? "eurl-shine" : ""}`, accent: "text-[var(--t-accent)]", muted: "text-[var(--t-muted)]", rule: "text-[var(--t-accent)]", upper: true, nameScale: 0.78, amp: "display" }}
      rule={<Pennant className="w-[30cqw]" />}
      art={(s) => <LakeWindow style={{ width: s === "tall" ? "44cqw" : s === "square" ? "17cqw" : s === "wide" ? "62%" : "30cqw" }} />}
      small={<LakeWindow className="w-full" />}
      top="12cqw" bottom="17cqw"
      deco={(s) => (
        <>
          <div className="pointer-events-none absolute inset-[3cqw] border border-[#e2c58e]/70" />
          <div className="pointer-events-none absolute inset-[4.3cqw] border border-[#e2c58e]/30" />
          {s !== "wide" && s !== "square" && <Balustrade className="pointer-events-none absolute inset-x-[4.3cqw] bottom-[4.3cqw] h-[9cqw] w-[calc(100%-8.6cqw)] opacity-85" n={22} />}
        </>
      )}
    />
  );
}
