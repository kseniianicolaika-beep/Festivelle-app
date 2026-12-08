"use client";
import type { CardProps } from "../../types";
import { F } from "../_shared/fonts";
import { EuCard } from "../_shared/kit";
import { names } from "../_shared/words";
import { Cartouche, Corner, Fleuron, PS_CSS, WaxSeal } from "./art";
import { PS_VARS } from "./Site";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const n = names(profile);
  return (
    <EuCard
      id="parisian-salon" kind={kind} profile={profile} theme={theme} design={design} className={`shadow-[0_50px_100px_-50px_rgba(80,55,20,.55)] ${className}`}
      vars={PS_VARS} css={PS_CSS} rootClass="eups-root" still={!animate} mode="crest"
      look={{ display: F.bodoni, script: F.pinyon, body: F.cormB, foil: `eups-foil ${animate ? "eups-shine" : ""}`, accent: "text-[var(--t-accent)]", muted: "text-[var(--t-muted)]", rule: "text-[#b99a5b]", italic: true, amp: "display" }}
      rule={<Fleuron className="w-[30cqw]" />}
      art={(s) => s === "wide"
        ? <WaxSeal initials={n.initials} ribbon={false} className="w-[70%]" />
        : <Cartouche initials={n.initials} style={{ width: s === "tall" ? "36cqw" : s === "square" ? "16cqw" : "27cqw" }} />}
      small={<WaxSeal initials={n.initials} ribbon={false} className="w-full" />}
      top="12cqw"
      deco={(s) => (
        <>
          <div className="pointer-events-none absolute inset-[3.2cqw] border border-[#c7ad78]" />
          <div className="pointer-events-none absolute inset-[4.4cqw] border border-[#dccaa3]" />
          {s !== "wide" && <>
            <Corner className="pointer-events-none absolute left-[4.4cqw] top-[4.4cqw] w-[15cqw]" />
            <Corner className="pointer-events-none absolute right-[4.4cqw] top-[4.4cqw] w-[15cqw] -scale-x-100" />
            <Corner className="pointer-events-none absolute bottom-[4.4cqw] left-[4.4cqw] w-[15cqw] -scale-y-100" />
            <Corner className="pointer-events-none absolute bottom-[4.4cqw] right-[4.4cqw] w-[15cqw] -scale-100" />
          </>}
        </>
      )}
    />
  );
}
