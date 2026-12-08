"use client";
import { useId } from "react";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, Grain, wVars } from "../_shared/kit";
import { cardText, shapeOf } from "../_shared/words";
import { S } from "../_shared/fonts";
import { CR_CSS, CR_VARS, Flourish, HorsePole, Valance } from "./art";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const wide = shape === "wide", tall = shape === "tall", square = shape === "square";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const top = wide ? "17%" : tall ? "9%" : square ? "15%" : "12%";
  const poleW = wide ? "17cqw" : square ? "21cqw" : tall ? "30cqw" : "26cqw";
  const side = wide ? "10%" : "13%";
  const label = { fontFamily: S.bTenor, textTransform: "uppercase", letterSpacing: "0.3em", fontSize: wide ? "1.7cqw" : "2.3cqw", color: "var(--t-accent)" } as const;

  return (
    <CardShell kind={kind} profile={profile} prefix="cr" animate={animate} vars={wVars("carousel", theme, design, CR_VARS)} className={`cr-paper text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bTenor }}>
      <style href="w-cr" precedence="default">{CR_CSS}</style>
      {/* poles + horses */}
      <div className="absolute bottom-[4%]" style={{ top, left: side, width: 0 }}><HorsePole id={`${uid}l`} width={poleW} delay={1.1} horseAt={tall ? "48%" : "50%"} /></div>
      <div className="absolute bottom-[4%]" style={{ top, right: side, width: 0 }}><HorsePole id={`${uid}r`} width={poleW} flip delay={1.3} phase={1.6} horseAt={tall ? "62%" : "56%"} /></div>
      {/* canopy */}
      <div className="absolute inset-x-0 top-0 z-10">
        <Valance id={uid} bulbs={wide ? 22 : 15} stripe={wide ? "4.5cqw" : "6cqw"} h={wide ? "3.8cqw" : "5.5cqw"} bulb={wide ? "1.3cqw" : "1.7cqw"} />
      </div>
      {/* platform */}
      <div className="absolute inset-x-0 bottom-0 h-[4%] border-t-[0.5cqw] border-[var(--t-gold)] cr-stripes" />
      <div className="absolute flex items-center justify-center" style={{ top: `calc(${top} + 3%)`, bottom: "7%", left: wide ? "20%" : "26%", right: wide ? "20%" : "26%" }}>
        <CardCopy
          t={t}
          className="cr-copy"
          nameSize={(wide ? 9 : tall ? 13 : square ? 9.5 : 11.5) * sc}
          gap={tall ? 3 : wide ? 1.3 : 1.8}
          amp={<span style={{ fontFamily: S.vibes, color: "var(--t-accent)" }}>&amp;</span>}
          orn={<Flourish style={{ width: wide ? "18cqw" : "30cqw" }} />}
          s={{
            eyebrow: label,
            invocation: { color: "var(--t-accent)", fontSize: "3cqw" },
            name: { fontFamily: S.prata, color: "var(--t-ink)", lineHeight: 1.02 },
            line: { fontFamily: S.playfair, fontStyle: "italic", fontSize: wide ? "2.8cqw" : tall ? "4.4cqw" : "3.8cqw", color: "var(--t-accent)" },
            lead: { fontSize: wide ? "2.1cqw" : tall ? "3.4cqw" : "2.8cqw", lineHeight: 1.5, margin: 0 },
            meta: { fontSize: wide ? "1.9cqw" : tall ? "3cqw" : "2.6cqw", lineHeight: 1.6, letterSpacing: "0.08em", textTransform: "uppercase" },
            footer: { fontFamily: S.playfair, fontStyle: "italic", fontSize: wide ? "2.4cqw" : "3.4cqw", color: "var(--t-muted)" },
            headline: { fontFamily: S.prata, fontSize: t.mode === "list" ? (tall ? "8cqw" : "7cqw") : t.mode === "thanks" ? (wide ? "5.6cqw" : "8cqw") : "5.6cqw", color: "var(--t-accent)", lineHeight: 1.1 },
            item: { fontFamily: S.prata, fontSize: tall ? "4.4cqw" : "3.8cqw" },
            detail: { fontFamily: S.playfair, fontStyle: "italic", fontSize: tall ? "3cqw" : "2.6cqw", color: "var(--t-muted)" },
            number: { fontFamily: S.prata, fontSize: "30cqw", color: "var(--t-accent)" },
            hashtag: { fontFamily: S.prata, color: "var(--t-accent)" },
          }}
        />
      </div>
      <Grain opacity={0.08} />
    </CardShell>
  );
}
