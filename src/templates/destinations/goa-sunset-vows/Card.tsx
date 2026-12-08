"use client";
import { useId } from "react";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, wVars } from "../../world/_shared/kit";
import { cardText, shapeOf } from "../../world/_shared/words";
import { S } from "../../world/_shared/fonts";
import { ArchView, GS_CSS, GS_VARS, TILE } from "./art";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const wide = shape === "wide", tall = shape === "tall", square = shape === "square";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const names = t.mode === "names";
  const label = { fontFamily: S.bTenor, textTransform: "uppercase", letterSpacing: "0.3em", fontSize: wide ? "1.6cqw" : "2.2cqw", color: "var(--t-accent)" } as const;
  const tile = wide ? "4.4cqw" : "6cqw";

  const styles = {
    eyebrow: label,
    name: { fontFamily: S.corm, fontStyle: "italic", fontWeight: 500, color: "var(--t-ink)", lineHeight: 0.95 },
    amp: { fontFamily: S.vibes, fontStyle: "normal", color: "var(--t-accent)" },
    line: { ...label, color: "var(--t-muted)", letterSpacing: "0.24em" },
    lead: { fontFamily: S.bCorm, fontStyle: "italic", fontSize: wide ? "2.6cqw" : tall ? "4.2cqw" : "3.5cqw", lineHeight: 1.4, margin: 0, maxWidth: "66cqw", color: "var(--t-ink)" },
    meta: { fontFamily: S.bTenor, fontSize: wide ? "1.9cqw" : "2.6cqw", letterSpacing: "0.14em", textTransform: "uppercase", lineHeight: 1.75, color: "var(--t-ink)" },
    footer: { fontFamily: S.vibes, fontSize: wide ? "3.4cqw" : "4.6cqw", color: "#1e4d9b" },
    headline: { fontFamily: S.corm, fontStyle: "italic", fontWeight: 500, fontSize: t.mode === "list" ? (tall ? "10cqw" : "8.5cqw") : "6cqw", lineHeight: 1, color: "var(--t-accent)" },
    item: { fontFamily: S.corm, fontStyle: "italic", fontWeight: 600, fontSize: tall ? "5.6cqw" : "4.6cqw" },
    detail: { fontFamily: S.bTenor, fontSize: tall ? "2.7cqw" : "2.3cqw", color: "var(--t-muted)", letterSpacing: "0.08em" },
    number: { fontFamily: S.corm, fontStyle: "italic", fontWeight: 500, fontSize: "34cqw", color: "#1e4d9b" },
    hashtag: { fontFamily: S.corm, fontStyle: "italic", fontWeight: 600, color: "#1e4d9b" },
    invocation: { fontSize: "3.2cqw", color: "var(--t-accent)" },
  } as const;

  const archW = wide ? "30cqw" : tall ? "62cqw" : square ? "30cqw" : names ? "44cqw" : "34cqw";
  const nameSize = (wide ? 7.5 : tall ? 13 : square ? 8.5 : 10) * sc;

  let body: React.ReactNode;
  if (wide) {
    body = (
      <div className="grid h-full w-full grid-cols-[auto_1fr] items-center gap-[5cqw]">
        <ArchView id={uid} style={{ width: archW }} />
        <CardCopy t={t} nameSize={nameSize} gap={1.8} stacked={false} s={styles} />
      </div>
    );
  } else {
    body = (
      <div className={`flex h-full w-full flex-col items-center ${tall ? "justify-center gap-[4cqw]" : "justify-start gap-[2.6cqw]"}`}>
        <ArchView id={uid} style={{ width: archW, flex: "none" }} />
        <div className="gs-up w-full" style={{ animationDelay: ".9s" }}>
          <CardCopy
            t={square ? { ...t, lead: undefined, footer: undefined } : t}
            nameSize={nameSize}
            gap={tall ? 2.8 : 1.6}
            stacked={tall}
            s={styles}
          />
        </div>
      </div>
    );
  }

  return (
    <CardShell kind={kind} profile={profile} prefix="gs" animate={animate} vars={wVars("goa-sunset-vows", theme, design, GS_VARS)} className={`text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bCorm, background: "var(--t-bg)" }}>
      <style href="w-gs" precedence="default">{GS_CSS}</style>
      <div aria-hidden className="gs-band absolute inset-0" style={{ backgroundImage: TILE, backgroundSize: `${tile} ${tile}` }} />
      <div className="gs-wall absolute overflow-hidden" style={{ inset: tile, boxShadow: "0 0 0 0.5cqw #b5532f, inset 0 0 6cqw rgba(181,83,47,.12)" }}>
        <div className="absolute flex items-center justify-center" style={{ inset: wide ? "7% 6%" : tall ? "5% 7%" : square ? "5% 7%" : "4.5% 6% 4%" }}>{body}</div>
      </div>
    </CardShell>
  );
}
