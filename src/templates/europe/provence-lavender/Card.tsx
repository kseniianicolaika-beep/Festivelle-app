"use client";
import type { CardProps } from "../../types";
import { F } from "../_shared/fonts";
import { EuCard } from "../_shared/kit";
import { Bundle, Field, PL_CSS, Spray, Sprig } from "./art";
import { PL_VARS } from "./Site";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  return (
    <EuCard
      id="provence-lavender" kind={kind} profile={profile} theme={theme} design={design} className={`shadow-[0_50px_100px_-50px_rgba(80,50,120,.45)] ${className}`}
      vars={PL_VARS} css={PL_CSS} rootClass="eupl-root eupl-wash" still={!animate} mode="crest"
      look={{ display: kind === "table" ? F.cormD : F.italiana, script: F.caveatS, body: F.cormB, foil: "text-[var(--t-ink)]", accent: "text-[var(--t-accent)]", muted: "text-[var(--t-muted)]", rule: "text-[var(--t-accent)]", nameScale: 1.08 }}
      rule={<Sprig className="w-[28cqw]" />}
      art={(s) => s === "wide"
        ? <Bundle style={{ width: "24cqw" }} />
        : <Bundle style={{ width: s === "tall" ? "34cqw" : s === "square" ? "15cqw" : "23cqw" }} />}
      small={<Bundle className="w-full" />}
      top="9cqw"
      deco={(s) => (
        <>
          <div className="pointer-events-none absolute inset-[3cqw] rounded-[2cqw] border border-[#d8cde6]" />
          {s === "tall" && <Field className="pointer-events-none absolute inset-x-0 bottom-0 h-[26%] w-full opacity-35" sun={false} />}
          {s !== "wide" && <>
            <Spray className="pointer-events-none absolute -bottom-[7cqw] -left-[6cqw] w-[32cqw]" />
            <Spray className="pointer-events-none absolute -bottom-[7cqw] -right-[6cqw] w-[29cqw] -scale-x-100" />
          </>}
        </>
      )}
    />
  );
}
