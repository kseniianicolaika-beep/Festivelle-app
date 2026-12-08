"use client";
import { useId } from "react";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, Grain, wVars } from "../_shared/kit";
import { cardText, shapeOf, ratioNum } from "../_shared/words";
import { S } from "../_shared/fonts";
import { BB_CSS, BB_VARS, Corner, SprigRule } from "./art";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const wide = shape === "wide", tall = shape === "tall", square = shape === "square";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const W = 500;
  const H = Math.round(W / ratioNum(kind));
  const cs = wide ? 0.72 : square ? 0.82 : tall ? 1.25 : 1.1;
  const label = { fontFamily: S.bTenor, textTransform: "uppercase", letterSpacing: "0.3em", fontSize: wide ? "1.7cqw" : "2.3cqw", color: "var(--t-muted)" } as const;

  return (
    <CardShell kind={kind} profile={profile} prefix="bb" animate={animate} vars={wVars("bloom-birthday", theme, design, BB_VARS)} className={`bb-paper text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bCorm }}>
      <style href="w-bb" precedence="default">{BB_CSS}</style>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
        <Corner id={`${uid}a`} w={W} h={H} scale={cs} />
        <Corner id={`${uid}b`} w={W} h={H} scale={cs} flip delay={0.4} />
      </svg>
      <div className="absolute flex items-center justify-center" style={{ inset: wide ? "12% 22% 12% 24%" : tall ? "22% 10%" : square ? "18% 14%" : "19% 11%" }}>
        <CardCopy
          t={t}
          className="bb-copy"
          nameSize={(wide ? 10 : tall ? 17 : square ? 13 : 15) * sc}
          gap={tall ? 3.2 : wide ? 1.6 : 2.2}
          amp={<span style={{ fontFamily: S.corm, fontStyle: "italic" }}>&amp;</span>}
          orn={<SprigRule style={{ width: wide ? "22cqw" : "34cqw" }} />}
          s={{
            eyebrow: label,
            invocation: { color: "var(--t-accent)", fontSize: "3.2cqw" },
            name: { fontFamily: S.parisienne, color: "var(--t-ink)", lineHeight: 1.05, padding: "0 2cqw" },
            line: { fontFamily: S.corm, fontStyle: "italic", fontSize: wide ? "3cqw" : "4.4cqw", color: "var(--t-accent)" },
            lead: { fontSize: wide ? "2.6cqw" : tall ? "4.2cqw" : "3.5cqw", lineHeight: 1.4, maxWidth: "66cqw", margin: 0 },
            meta: { fontFamily: S.bTenor, fontSize: wide ? "1.9cqw" : "2.6cqw", letterSpacing: "0.14em", textTransform: "uppercase", lineHeight: 1.8 },
            footer: { fontFamily: S.corm, fontStyle: "italic", fontSize: wide ? "2.6cqw" : "3.6cqw", color: "var(--t-muted)" },
            headline: { fontFamily: S.parisienne, fontSize: t.mode === "list" ? (tall ? "12cqw" : "10cqw") : t.mode === "thanks" ? (wide ? "9cqw" : "12cqw") : "7cqw", color: "var(--t-accent)", lineHeight: 1.1 },
            item: { fontFamily: S.corm, fontSize: tall ? "5.6cqw" : "4.6cqw", fontWeight: 600 },
            detail: { fontFamily: S.corm, fontStyle: "italic", fontSize: tall ? "3.8cqw" : "3.2cqw", color: "var(--t-muted)" },
            number: { fontFamily: S.parisienne, fontSize: "40cqw", color: "var(--t-accent)" },
            hashtag: { fontFamily: S.parisienne, color: "var(--t-accent)" },
          }}
        />
      </div>
      <Grain opacity={0.1} />
    </CardShell>
  );
}
