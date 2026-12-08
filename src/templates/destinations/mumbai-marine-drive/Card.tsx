"use client";
import { useId } from "react";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, Grain, wVars } from "../../world/_shared/kit";
import { cardText, shapeOf } from "../../world/_shared/words";
import { S } from "../../world/_shared/fonts";
import { DecoFrame, Fan, MD_CSS, MD_VARS, Seafront, Stars } from "./art";

// Scene height (bottom band) and text box per shape.
const GEO = {
  portrait: { scene: 44, top: 9, bottom: 27, side: 11, name: 11, k: 1 },
  tall: { scene: 40, top: 9, bottom: 27, side: 11, name: 13, k: 1.15 },
  square: { scene: 38, top: 9, bottom: 25, side: 12, name: 8.5, k: 0.85 },
  wide: { scene: 46, top: 9, bottom: 31, side: 14, name: 6.4, k: 0.72 },
} as const;

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const g = GEO[shape];
  const k = g.k;
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const small = t.mode === "list" || t.mode === "number";
  const scene = small ? 24 : g.scene;
  const bottom = small ? 16 : g.bottom;
  const label = { fontFamily: S.bMont, textTransform: "uppercase", letterSpacing: "0.34em", color: "var(--t-gold)", fontSize: `${2.1 * k}cqw` } as const;

  return (
    <CardShell kind={kind} profile={profile} prefix="md" animate={animate} vars={wVars("mumbai-marine-drive", theme, design, MD_VARS)} className={`md-sky text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bMont }}>
      <style href="w-md" precedence="default">{MD_CSS}</style>
      <Stars n={shape === "tall" ? 40 : 28} seed={kind.length + 3} />
      <div className="absolute inset-x-0 bottom-0" style={{ height: `${scene}%` }}>
        <Seafront id={uid} className="h-full w-full" bulbs={shape === "wide" ? 40 : 34} />
      </div>
      <DecoFrame inset={shape === "wide" ? "4%" : "4.2%"} />
      <Grain opacity={0.08} blend="overlay" />
      <div className="absolute flex items-center justify-center" style={{ top: `${g.top}%`, bottom: `${bottom}%`, left: `${g.side}%`, right: `${g.side}%` }}>
        <div className="md-up flex w-full justify-center" style={{ animationDelay: ".6s" }}>
          <CardCopy
            t={t}
            nameSize={g.name * sc}
            gap={shape === "wide" ? 1.3 : 2 * k}
            amp={<span style={{ fontFamily: S.vibes, color: "var(--t-accent)", textTransform: "none", letterSpacing: 0 }}>&amp;</span>}
            orn={<Fan style={{ width: `${(shape === "wide" ? 16 : 22) * k}cqw` }} />}
            s={{
              invocation: { color: "var(--t-accent)", fontSize: `${3 * k}cqw` },
              eyebrow: label,
              name: { fontFamily: S.poiret, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--t-ink)", lineHeight: 1.05, textShadow: "0 0 3cqw rgba(255,217,138,.25)" },
              line: { ...label, color: "var(--t-accent)", letterSpacing: "0.28em" },
              lead: { fontFamily: S.bMont, fontWeight: 300, fontSize: `${2.7 * k}cqw`, lineHeight: 1.6, margin: 0, opacity: 0.9 },
              meta: { fontFamily: S.poiret, fontSize: `${3.4 * k}cqw`, letterSpacing: "0.12em", lineHeight: 1.45 },
              footer: { fontFamily: S.vibes, fontSize: `${4.8 * k}cqw`, color: "var(--t-accent)" },
              headline: { fontFamily: S.poiret, textTransform: "uppercase", letterSpacing: "0.16em", fontSize: t.mode === "list" ? "7.5cqw" : `${5.6 * k}cqw`, color: "var(--t-accent)", lineHeight: 1.1 },
              item: { fontFamily: S.poiret, fontSize: shape === "tall" ? "5.2cqw" : "4.4cqw", letterSpacing: "0.06em" },
              detail: { fontFamily: S.bMont, fontWeight: 300, fontSize: shape === "tall" ? "2.9cqw" : "2.5cqw", color: "var(--t-muted)" },
              number: { fontFamily: S.poiret, fontSize: "34cqw", color: "var(--t-accent)" },
              hashtag: { fontFamily: S.poiret, color: "var(--t-gold)", letterSpacing: "0.04em" },
            }}
          />
        </div>
      </div>
    </CardShell>
  );
}
