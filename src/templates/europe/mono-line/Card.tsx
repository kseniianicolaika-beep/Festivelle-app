"use client";
import type { CardProps } from "../../types";
import { F } from "../_shared/fonts";
import { EuCard } from "../_shared/kit";
import { Faces, ML_CSS, Ring, Squiggle } from "./art";
import { ML_VARS } from "./Site";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  return (
    <EuCard
      id="mono-line" kind={kind} profile={profile} theme={theme} design={design} className={`shadow-[0_40px_90px_-50px_rgba(27,27,26,.4)] ${className}`}
      vars={ML_VARS} css={ML_CSS} rootClass="euml-root" still={!animate} mode="crest"
      look={{ display: F.cormD, script: F.caveatS, body: F.cormB, foil: "", accent: "text-[var(--t-accent)]", muted: "text-[var(--t-muted)]", rule: "text-[var(--t-ink)]", italic: true, stack: false, nameScale: 0.95 }}
      rule={<Squiggle accent className="w-[26cqw]" />}
      art={(s) => <Faces width={1.3} style={{ width: s === "wide" ? "100%" : s === "square" ? "42cqw" : s === "tall" ? "70cqw" : "58cqw" }} />}
      small={<Ring className="mx-auto w-[60%]" />}
      deco={(s) => s === "wide" ? null : (
        <svg className="pointer-events-none absolute inset-[5cqw] h-[calc(100%-10cqw)] w-[calc(100%-10cqw)]" fill="none" aria-hidden>
          <rect x=".5" y=".5" width="99.7%" height="99.8%" rx="2" stroke="var(--t-ink)" strokeOpacity=".22" strokeDasharray="1 0" />
        </svg>
      )}
    />
  );
}
