"use client";
import { useId, type CSSProperties } from "react";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, Grain, wVars } from "../../world/_shared/kit";
import { cardText, shapeOf } from "../../world/_shared/words";
import { S } from "../../world/_shared/fonts";
import { Backwater, KB_CSS, KB_VARS, KRule, Kasavu } from "./art";

const GEO: Record<"portrait" | "tall" | "square" | "wide", { scene: CSSProperties; text: CSSProperties; name: number; k: number }> = {
  portrait: { scene: { left: "10%", right: "10%", top: "9.5%", height: "38%" }, text: { left: "12%", right: "12%", top: "45%", bottom: "9%" }, name: 10.5, k: 1 },
  tall: { scene: { left: "10%", right: "10%", top: "8%", height: "34%" }, text: { left: "12%", right: "12%", top: "41%", bottom: "8%" }, name: 13, k: 1.15 },
  square: { scene: { left: "11%", right: "11%", top: "10%", height: "32%" }, text: { left: "13%", right: "13%", top: "40%", bottom: "10%" }, name: 8, k: 0.85 },
  wide: { scene: { left: "8%", width: "42%", top: "12%", bottom: "12%" }, text: { left: "54%", right: "8%", top: "12%", bottom: "12%" }, name: 6.2, k: 0.7 },
};

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const g = GEO[shape];
  const k = g.k;
  const wide = shape === "wide";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const plain = t.mode === "number" || t.mode === "hashtag";
  const list = t.mode === "list" && !wide;
  const label = { fontFamily: S.bTenor, textTransform: "uppercase", letterSpacing: "0.32em", color: "var(--t-accent)", fontSize: `${2.2 * k}cqw` } as const;

  return (
    <CardShell kind={kind} profile={profile} prefix="kb" animate={animate} vars={wVars("kerala-backwaters", theme, design, KB_VARS)} className={`kb-paper text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bTenor }}>
      <style href="w-kb" precedence="default">{KB_CSS}</style>
      <Grain opacity={0.07} blend="multiply" />
      <Kasavu u="cqw" k={wide ? 0.75 : 1} />
      {!plain && (
        <div className={`absolute overflow-hidden ${wide ? "border border-[var(--t-gold)]" : "kb-scene"}`} style={list ? { ...g.scene, height: "24%" } : g.scene}>
          <Backwater id={uid} className="h-full w-full" />
        </div>
      )}
      <div className="absolute flex items-center justify-center" style={plain ? { left: "13%", right: "13%", top: "12%", bottom: "12%" } : list ? { ...g.text, top: "32%" } : g.text}>
        <div className="kb-up flex w-full justify-center" style={{ animationDelay: "1.1s" }}>
          <CardCopy
            t={t}
            nameSize={g.name * sc}
            gap={wide ? 1.4 : 2.1 * k}
            amp={<span style={{ fontFamily: S.parisienne, color: "var(--t-gold)", textTransform: "none" }}>&amp;</span>}
            orn={<KRule style={{ width: `${(wide ? 20 : 26) * k}cqw` }} />}
            s={{
              invocation: { color: "var(--t-accent)", fontSize: `${3 * k}cqw` },
              eyebrow: label,
              name: { fontFamily: S.cormG, fontWeight: 500, letterSpacing: "0.04em", color: "var(--t-ink)", lineHeight: 1 },
              line: { fontFamily: S.cormG, fontStyle: "italic", fontSize: `${3.6 * k}cqw`, color: "var(--t-muted)" },
              lead: { fontFamily: S.bTenor, fontSize: `${2.8 * k}cqw`, lineHeight: 1.6, margin: 0, color: "var(--t-ink)" },
              meta: { fontFamily: S.cormG, fontSize: `${3.6 * k}cqw`, lineHeight: 1.35 },
              footer: { fontFamily: S.parisienne, fontSize: `${4.6 * k}cqw`, color: "var(--t-accent)" },
              headline: { fontFamily: S.cormG, fontStyle: "italic", fontSize: t.mode === "list" ? "9cqw" : `${6.5 * k}cqw`, color: "var(--t-accent)", lineHeight: 1.05 },
              item: { fontFamily: S.cormG, fontWeight: 500, fontSize: shape === "tall" ? "5.4cqw" : "4.6cqw" },
              detail: { fontFamily: S.bTenor, fontSize: shape === "tall" ? "3cqw" : "2.6cqw", color: "var(--t-muted)", letterSpacing: "0.06em" },
              number: { fontFamily: S.cormG, fontSize: "40cqw", color: "var(--t-accent)" },
              hashtag: { fontFamily: S.cormG, fontStyle: "italic", color: "var(--t-accent)" },
            }}
          />
        </div>
      </div>
    </CardShell>
  );
}
