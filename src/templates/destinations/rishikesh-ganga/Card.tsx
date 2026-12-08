"use client";
import { useId } from "react";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, Grain, wVars } from "../../world/_shared/kit";
import { cardText, shapeOf } from "../../world/_shared/words";
import { S } from "../../world/_shared/fonts";
import { DiyaRule, RG_CSS, RG_VARS, Valley } from "./art";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const wide = shape === "wide", tall = shape === "tall", square = shape === "square";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const list = t.mode === "list";
  const scene = tall ? (list ? "36%" : "50%") : square ? "44%" : "50%";
  const label = { fontFamily: S.bTenor, textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--t-accent)", fontSize: wide ? "1.7cqw" : "2.3cqw" } as const;

  return (
    <CardShell kind={kind} profile={profile} prefix="rg" animate={animate} vars={wVars("rishikesh-ganga", theme, design, RG_VARS)} className={`bg-[var(--t-bg)] text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bTenor, fontVariantLigatures: "no-common-ligatures" }}>
      <style href="w-rg" precedence="default">{RG_CSS}</style>
      {wide ? (
        <div className="absolute inset-y-0 left-0 w-[44%] overflow-hidden" style={{ maskImage: "linear-gradient(90deg,#000 68%,transparent)", WebkitMaskImage: "linear-gradient(90deg,#000 68%,transparent)" }}>
          <Valley id={uid} className="absolute inset-0 h-full w-full" />
        </div>
      ) : (
        <div className="absolute inset-x-0 top-0 overflow-hidden" style={{ height: scene, maskImage: "linear-gradient(180deg,#000 74%,transparent)", WebkitMaskImage: "linear-gradient(180deg,#000 74%,transparent)" }}>
          <Valley id={uid} h={tall && !list ? 440 : 400} className="absolute inset-0 h-full w-full" />
        </div>
      )}
      <div className="pointer-events-none absolute border border-[var(--t-accent)]/30" style={{ inset: wide ? "3.2%" : "3%" }} aria-hidden />
      <div className="absolute flex flex-col items-center justify-center text-center" style={wide ? { top: "8%", bottom: "8%", left: "46%", right: "6%" } : { top: `calc(${scene} - ${tall ? 2 : 4}%)`, bottom: tall ? "6%" : "5%", left: "9%", right: "9%" }}>
        <CardCopy
          t={t}
          nameSize={(wide ? 8 : tall ? 13 : square ? 9.5 : 11) * sc}
          gap={wide ? 1.5 : tall ? 3 : square ? 1.2 : 1.8}
          amp={<span style={{ fontFamily: S.parisienne, color: "var(--t-accent)" }}>&amp;</span>}
          stacked={!wide && !square}
          orn={<DiyaRule id={`${uid}o`} style={{ width: wide ? "20cqw" : "30cqw" }} />}
          s={{
            invocation: { color: "var(--t-accent)", fontSize: "3cqw" },
            eyebrow: label,
            name: { fontFamily: S.corm, fontStyle: "italic", fontWeight: 400, color: "var(--t-ink)" },
            amp: { fontSize: "0.5em", lineHeight: 1.1 },
            line: { ...label, color: "var(--t-muted)", letterSpacing: "0.22em", fontSize: wide ? "1.5cqw" : "2cqw" },
            lead: { fontFamily: S.bCorm, fontStyle: "italic", fontSize: wide ? "2.5cqw" : tall ? "4cqw" : square ? "2.8cqw" : "3.3cqw", lineHeight: 1.4, margin: 0, maxWidth: "64cqw", color: "var(--t-ink)" },
            meta: { fontFamily: S.bTenor, fontSize: wide ? "1.9cqw" : tall ? "3cqw" : "2.5cqw", lineHeight: 1.6, letterSpacing: "0.08em", color: "var(--t-muted)" },
            footer: { fontFamily: S.bCorm, fontStyle: "italic", fontSize: wide ? "2.4cqw" : "3.2cqw", color: "var(--t-muted)" },
            headline: { fontFamily: S.corm, fontStyle: "italic", fontSize: list ? (tall ? "9cqw" : "8cqw") : wide ? "5.4cqw" : "6cqw", color: "var(--t-ink)", lineHeight: 1.05 },
            item: { fontFamily: S.corm, fontStyle: "italic", fontSize: tall ? "5.2cqw" : "4.6cqw" },
            detail: { fontFamily: S.bTenor, fontSize: tall ? "2.7cqw" : "2.4cqw", color: "var(--t-muted)", letterSpacing: "0.06em" },
            number: { fontFamily: S.corm, fontStyle: "italic", fontSize: "30cqw", color: "var(--t-accent)" },
            hashtag: { fontFamily: S.corm, fontStyle: "italic", color: "var(--t-accent)" },
          }}
          className="rg-up"
          style={{ animationDelay: "1.4s" }}
        />
      </div>
      <Grain opacity={0.08} />
    </CardShell>
  );
}
