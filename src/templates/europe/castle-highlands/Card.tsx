"use client";
import type { CardProps } from "../../types";
import { F } from "../_shared/fonts";
import { EuCard } from "../_shared/kit";
import { names, dateParts } from "../_shared/words";
import { CH_CSS, Crest, HeatherRule } from "./art";
import { CH_VARS } from "./Site";

const MERLONS = "repeating-linear-gradient(90deg,#8a9184 0 4cqw,transparent 4cqw 7cqw)";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const n = names(profile);
  const year = dateParts(profile)?.year;
  return (
    <EuCard
      id="castle-highlands" kind={kind} profile={profile} theme={theme} design={design} className={`shadow-[0_50px_100px_-50px_rgba(38,51,42,.55)] ${className}`}
      vars={CH_VARS} css={CH_CSS} rootClass="euch-root" still={!animate} mode="crest"
      look={{ display: F.cinzelD, script: F.vibes, body: F.cormB, foil: "euch-foil", accent: "text-[var(--t-accent)]", muted: "text-[var(--t-muted)]", rule: "text-[#a8955f]", nameScale: 0.82 }}
      rule={<HeatherRule className="w-[30cqw]" />}
      art={(s) => <Crest initials={n.initials} year={year} style={{ width: s === "tall" ? "36cqw" : s === "square" ? "15cqw" : s === "wide" ? "70%" : "25cqw" }} />}
      small={<Crest initials={n.initials} year={year} className="w-full" />}
      top="14cqw"
      deco={(s) => (
        <>
          <div className="pointer-events-none absolute inset-x-[4cqw] top-[4cqw] h-[2.2cqw] opacity-80" style={{ backgroundImage: MERLONS }} />
          <div className="pointer-events-none absolute inset-x-[4cqw] bottom-[4cqw] top-[6.2cqw] border-[0.5cqw] border-[#8a9184]" />
          <div className="pointer-events-none absolute inset-x-[5.6cqw] bottom-[5.6cqw] top-[7.8cqw] border border-[#b9b08a]" />
          {s !== "wide" && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.6cqw] bg-[var(--t-accent)] opacity-80" />}
        </>
      )}
    />
  );
}
