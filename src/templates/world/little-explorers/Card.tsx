"use client";
import { useId } from "react";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, E, Grain, wVars } from "../_shared/kit";
import { cardText, shapeOf, type CardText } from "../_shared/words";
import { S } from "../_shared/fonts";
import { Chart, FloatBalloon, LE, LE_CSS, LE_VARS, MiniCompass } from "./art";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const wide = shape === "wide", tall = shape === "tall", square = shape === "square";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const list = t.mode === "list";
  const meta = (c: CardText) => (c.date || c.where) && (
    <div className="flex flex-col items-center rounded-[1.4cqw] border-[0.35cqw] border-dashed border-[var(--t-ink)]/45 bg-[var(--t-surface)]/70" style={{ padding: wide ? "1cqw 2.6cqw" : "1.4cqw 3.6cqw", fontSize: wide ? "2.1cqw" : tall ? "3.3cqw" : "2.9cqw", fontWeight: 700, lineHeight: 1.45 }}>
      {c.date && <p className="m-0">{[c.date, c.time].filter(Boolean).join(" · ")}</p>}
      {c.where && <p className="m-0 font-semibold text-[var(--t-muted)]">{c.where.path ? <E path={c.where.path}>{c.where.text}</E> : c.where.text}{c.city ? `, ${c.city}` : ""}</p>}
    </div>
  );

  // Art block: the chart on top (left on the wide thank-you card), balloons drifting over it.
  const art = (
    <div className={`absolute ${wide ? "inset-y-0 left-0 w-[50%]" : list ? "inset-x-0 top-0 h-[26%]" : tall ? "inset-x-0 top-[3%] h-[40%]" : square ? "inset-x-0 top-0 h-[44%]" : "inset-x-0 top-[2%] h-[46%]"}`}>
      <Chart id={uid} className="absolute inset-0 h-full w-full" style={{ objectFit: "contain" }} compass={!list} />
      {!list && <FloatBalloon className={wide ? "left-[58%] top-[8%] w-[22%]" : "left-[66%] top-[2%] w-[15%]"} delay={0.3} />}
      {!list && <FloatBalloon className={wide ? "left-[10%] top-[52%] w-[14%]" : "left-[42%] top-[8%] w-[9%]"} a={LE.teal} b={LE.cream} delay={0.6} bobDelay={1.1} />}
      {!list && !wide && <FloatBalloon className="left-[85%] top-[30%] w-[8%]" a={LE.mustard} b={LE.coral} delay={0.9} bobDelay={2} />}
      {list && <MiniCompass className="absolute left-[6%] top-[14%] w-[16%]" />}
    </div>
  );

  return (
    <CardShell kind={kind} profile={profile} prefix="le" animate={animate} vars={wVars("little-explorers", theme, design, LE_VARS)} className={`le-chart text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bNunito }}>
      <style href="w-le" precedence="default">{LE_CSS}</style>
      <div className="pointer-events-none absolute inset-[2.4%] rounded-[1cqw] border-[0.4cqw] border-[var(--t-ink)]/70" aria-hidden />
      <div className="pointer-events-none absolute inset-[3.6%] rounded-[0.6cqw] border border-[var(--t-ink)]/35" aria-hidden />
      {art}
      <div className="absolute flex items-center justify-center" style={wide ? { inset: "10% 6% 10% 52%" } : list ? { inset: "28% 9% 6%" } : tall ? { inset: "44% 9% 6%" } : square ? { inset: "45% 8% 6%" } : { inset: "48% 8% 6%" }}>
        <CardCopy
          t={t}
          className="le-copy"
          nameSize={(wide ? 9 : tall ? 15 : square ? 10 : 13) * sc}
          gap={tall ? 2.4 : wide ? 1.4 : 1.5}
          metaRender={meta}
          s={{
            eyebrow: { fontFamily: S.caveat, fontSize: wide ? "3.4cqw" : tall ? "5.6cqw" : "4.6cqw", color: "var(--t-teal, #2f7f7a)", fontWeight: 700 },
            invocation: { color: "var(--t-accent)", fontSize: "3cqw" },
            name: { fontFamily: S.rubik, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.01em", color: "var(--t-accent)", textShadow: `0.5cqw 0.5cqw 0 ${LE.ink}`, lineHeight: 0.95 },
            line: { fontFamily: S.caveat, fontWeight: 700, fontSize: wide ? "3.6cqw" : tall ? "6cqw" : "5cqw", color: "var(--t-ink)" },
            lead: { fontSize: wide ? "2.3cqw" : tall ? "3.6cqw" : "3cqw", lineHeight: 1.4, maxWidth: "72cqw", margin: 0, fontWeight: 600 },
            footer: { fontFamily: S.caveat, fontSize: wide ? "3.2cqw" : "4.4cqw", fontWeight: 700, color: "var(--t-muted)" },
            headline: { fontFamily: S.rubik, fontWeight: 800, textTransform: "uppercase", fontSize: list ? (tall ? "9cqw" : "7.5cqw") : t.mode === "thanks" ? (wide ? "6cqw" : "8cqw") : "6cqw", color: "var(--t-accent)", lineHeight: 1, textShadow: `0.4cqw 0.4cqw 0 ${LE.ink}` },
            item: { fontFamily: S.rubik, fontWeight: 700, fontSize: tall ? "5.2cqw" : "4.4cqw" },
            detail: { fontFamily: S.caveat, fontSize: tall ? "4.6cqw" : "3.8cqw", color: "var(--t-muted)", fontWeight: 700 },
            number: { fontFamily: S.rubik, fontWeight: 800, fontSize: "30cqw", color: "var(--t-accent)", textShadow: `1cqw 1cqw 0 ${LE.ink}` },
            hashtag: { fontFamily: S.rubik, fontWeight: 800, color: "var(--t-accent)" },
          }}
        />
      </div>
      <Grain opacity={0.14} />
    </CardShell>
  );
}
