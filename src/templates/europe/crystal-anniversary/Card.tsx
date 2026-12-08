"use client";
import type { CardProps } from "../../types";
import { F } from "../_shared/fonts";
import { EuCard } from "../_shared/kit";
import { CA_CSS, FacetRule, Gem, Lozenge, Pendant } from "./art";
import { CA_VARS } from "./Site";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  return (
    <EuCard
      id="crystal-anniversary" kind={kind} profile={profile} theme={theme} design={design} className={`shadow-[0_50px_100px_-50px_rgba(60,90,130,.55)] ${className}`}
      vars={CA_VARS} css={CA_CSS} rootClass="euca-root" still={!animate} mode="crest"
      look={{ display: F.italiana, script: F.vibes, body: F.cormB, foil: `euca-foil ${animate ? "euca-shine" : ""}`, accent: "text-[var(--t-accent)]", muted: "text-[var(--t-muted)]", rule: "text-[#9fb3c8]", nameScale: 1.05 }}
      rule={<FacetRule className="w-[34cqw]" />}
      art={(s) => <Gem style={{ width: s === "wide" ? "70%" : s === "tall" ? "46cqw" : s === "square" ? "19cqw" : "34cqw" }} />}
      small={<Gem className="w-full" />}
      top="9cqw"
      deco={(s) => (
        <>
          <div className="pointer-events-none absolute inset-[3.4cqw] border border-[#b9c9d9]" />
          <div className="pointer-events-none absolute inset-[4.6cqw] border border-[#d8e3ee]" />
          {(["left-[2cqw] top-[2cqw]", "right-[2cqw] top-[2cqw]", "bottom-[2cqw] left-[2cqw]", "bottom-[2cqw] right-[2cqw]"]).map((p) => <Lozenge key={p} className={`pointer-events-none absolute w-[2.8cqw] ${p}`} />)}
          {s === "portrait" || s === "tall" ? <>
            <Pendant len={s === "tall" ? 60 : 40} className="pointer-events-none absolute left-[9cqw] top-[4.6cqw] w-[3.6cqw]" />
            <Pendant len={s === "tall" ? 110 : 80} className="pointer-events-none absolute left-[14cqw] top-[4.6cqw] w-[3.6cqw]" />
            <Pendant len={s === "tall" ? 60 : 40} className="pointer-events-none absolute right-[9cqw] top-[4.6cqw] w-[3.6cqw]" />
            <Pendant len={s === "tall" ? 110 : 80} className="pointer-events-none absolute right-[14cqw] top-[4.6cqw] w-[3.6cqw]" />
          </> : null}
        </>
      )}
    />
  );
}
