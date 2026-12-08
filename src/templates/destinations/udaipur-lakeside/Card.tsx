"use client";
import { useId } from "react";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, wVars } from "../../world/_shared/kit";
import { cardText, shapeOf } from "../../world/_shared/words";
import { S } from "../../world/_shared/fonts";
import { Bud, Jharokha, UL_CSS, UL_VARS } from "./art";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const wide = shape === "wide", tall = shape === "tall", square = shape === "square";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const names = t.mode === "names";
  const label = { fontFamily: S.bTenor, textTransform: "uppercase", letterSpacing: "0.32em", fontSize: wide ? "1.6cqw" : "2.2cqw", color: "var(--t-accent)" } as const;

  const styles = {
    eyebrow: label,
    name: { fontFamily: S.prata, color: "var(--t-ink)", lineHeight: 1 },
    amp: { fontFamily: S.vibes, color: "var(--t-accent)" },
    line: { ...label, color: "var(--t-muted)", letterSpacing: "0.24em" },
    lead: { fontFamily: S.bCorm, fontStyle: "italic", fontSize: wide ? "2.6cqw" : tall ? "4.2cqw" : "3.5cqw", lineHeight: 1.4, margin: 0, maxWidth: "68cqw" },
    meta: { fontFamily: S.bTenor, fontSize: wide ? "1.9cqw" : "2.6cqw", letterSpacing: "0.14em", textTransform: "uppercase", lineHeight: 1.75 },
    footer: { fontFamily: S.vibes, fontSize: wide ? "3.4cqw" : "4.8cqw", color: "var(--t-accent)" },
    headline: { fontFamily: S.prata, fontSize: t.mode === "list" ? (tall ? "9cqw" : "7.5cqw") : "5.6cqw", lineHeight: 1.05, color: "var(--t-accent)" },
    item: { fontFamily: S.prata, fontSize: tall ? "4.8cqw" : "4cqw" },
    detail: { fontFamily: S.bTenor, fontSize: tall ? "2.7cqw" : "2.3cqw", color: "var(--t-muted)", letterSpacing: "0.08em" },
    number: { fontFamily: S.prata, fontSize: "32cqw", color: "var(--t-accent)" },
    hashtag: { fontFamily: S.prata, color: "var(--t-accent)" },
    invocation: { fontSize: "3.2cqw", color: "var(--t-gold)" },
  } as const;

  const winW = wide ? "28cqw" : tall ? "60cqw" : square ? "28cqw" : names ? "46cqw" : "34cqw";
  const nameSize = (wide ? 7 : tall ? 12 : square ? 8 : 9.2) * sc;
  const orn = <Bud style={{ width: wide ? "18cqw" : "26cqw" }} />;

  const body = wide ? (
    <div className="grid h-full w-full grid-cols-[auto_1fr] items-center gap-[5cqw]">
      <Jharokha id={uid} style={{ width: winW }} />
      <CardCopy t={t} nameSize={nameSize} gap={1.8} stacked={false} s={styles} orn={orn} />
    </div>
  ) : (
    <div className={`flex h-full w-full flex-col items-center ${tall ? "justify-center gap-[4cqw]" : "justify-start gap-[2.4cqw]"}`}>
      <Jharokha id={uid} style={{ width: winW, flex: "none" }} />
      <div className="ul-up w-full" style={{ animationDelay: "1s" }}>
        <CardCopy t={square ? { ...t, lead: undefined, footer: undefined } : t} nameSize={nameSize} gap={tall ? 2.6 : 1.5} stacked={tall} s={styles} orn={names && !square ? orn : undefined} />
      </div>
    </div>
  );

  return (
    <CardShell kind={kind} profile={profile} prefix="ul" animate={animate} vars={wVars("udaipur-lakeside", theme, design, UL_VARS)} className={`ul-paper text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bCorm }}>
      <style href="w-ul" precedence="default">{UL_CSS}</style>
      <div aria-hidden className="pointer-events-none absolute border border-[var(--t-accent)]/50" style={{ inset: "3.2%" }} />
      <div aria-hidden className="pointer-events-none absolute border border-[var(--t-gold)]/60" style={{ inset: "4.2%" }} />
      <div className="absolute flex items-center justify-center" style={{ inset: wide ? "9% 7%" : tall ? "6% 8%" : square ? "6% 8%" : "6.5% 7% 5%" }}>{body}</div>
    </CardShell>
  );
}
