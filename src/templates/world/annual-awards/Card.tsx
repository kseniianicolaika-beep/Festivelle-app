"use client";
import { useId } from "react";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, wVars } from "../_shared/kit";
import { cardText, shapeOf } from "../_shared/words";
import { S } from "../_shared/fonts";
import { AA_CSS, AA_FOIL, AA_VARS, Flecks, StarRule, Trophy } from "./art";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const wide = shape === "wide", tall = shape === "tall", square = shape === "square";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const names = t.mode === "names";
  const caps = { fontFamily: S.bMont, textTransform: "uppercase", letterSpacing: "0.3em", fontSize: wide ? "1.7cqw" : "2.3cqw" } as const;
  const cinzel = { fontFamily: S.cinzel, fontWeight: 600, letterSpacing: "0.04em" } as const;
  const foil = { backgroundImage: AA_FOIL, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent" } as const;

  const styles = {
    eyebrow: { ...caps, color: "var(--t-accent)" },
    name: { ...cinzel, ...foil, lineHeight: 1.08 },
    line: { ...caps, letterSpacing: "0.22em", color: "var(--t-ink)", opacity: 0.85 },
    lead: { fontFamily: S.bMont, fontWeight: 300, fontSize: wide ? "2.2cqw" : tall ? "3.5cqw" : "3cqw", lineHeight: 1.6, maxWidth: wide ? "52cqw" : "68cqw", margin: 0, opacity: 0.88 },
    meta: { ...caps, letterSpacing: "0.22em", lineHeight: 1.9, fontSize: wide ? "1.8cqw" : "2.5cqw", color: "var(--t-gold)" },
    footer: { ...caps, letterSpacing: "0.2em", color: "var(--t-muted)" },
    headline: { ...cinzel, ...foil, fontSize: t.mode === "list" ? (tall ? "8.5cqw" : "7cqw") : "6.5cqw", lineHeight: 1.1 },
    item: { ...cinzel, fontSize: tall ? "4.4cqw" : "3.8cqw", color: "var(--t-ink)" },
    detail: { fontFamily: S.bMont, fontSize: tall ? "2.7cqw" : "2.3cqw", color: "var(--t-muted)", letterSpacing: "0.06em" },
    number: { ...cinzel, ...foil, fontSize: "36cqw" },
    hashtag: { ...cinzel, ...foil },
    invocation: { color: "var(--t-gold)", fontSize: "3.2cqw" },
  } as const;

  const trophyW = wide ? "24cqw" : tall ? (names ? "56cqw" : "40cqw") : square ? (names ? "28cqw" : "26cqw") : names ? "40cqw" : "30cqw";
  const trophy = <Trophy id={uid} style={{ width: trophyW }} />;
  const copy = <CardCopy t={{ ...t, lead: square ? undefined : t.lead }} nameSize={(wide ? 6.6 : tall ? 10 : square ? 7.6 : 8.6) * sc} gap={tall ? 3 : wide ? 1.6 : 2.1} s={styles} orn={<StarRule style={{ width: wide ? "22cqw" : "32cqw" }} />} />;

  return (
    <CardShell kind={kind} profile={profile} prefix="aa" animate={animate} vars={wVars("annual-awards", theme, design, AA_VARS)} className={`aa-bg text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bMont }}>
      <style href="w-aa" precedence="default">{AA_CSS}</style>
      <div className="aa-beam aa-beam-l" />
      <div className="aa-beam aa-beam-r" />
      <Flecks n={wide ? 12 : 18} />
      <div className="pointer-events-none absolute inset-[3.5%] border border-[var(--t-accent)]/40" aria-hidden />
      <div className="pointer-events-none absolute inset-x-[3.5%] bottom-[3.5%] h-[22%] bg-[radial-gradient(60%_80%_at_50%_100%,rgba(212,175,55,.22),transparent)]" aria-hidden />
      {wide ? (
        <div className="absolute inset-[8%] grid grid-cols-[34%_1fr] items-center gap-[4cqw]">
          <div className="flex justify-center">{trophy}</div>
          <div className="aa-up" style={{ animationDelay: "1.5s" }}>{copy}</div>
        </div>
      ) : (
        <div className="absolute flex flex-col items-center justify-center text-center" style={{ inset: tall ? "7% 9%" : "6.5% 9%", gap: tall ? "5cqw" : "1.5cqw" }}>
          {trophy}
          <div className="aa-up" style={{ animationDelay: "1.5s" }}>{copy}</div>
        </div>
      )}
    </CardShell>
  );
}
