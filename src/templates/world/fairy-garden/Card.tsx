"use client";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, Grain, wVars } from "../_shared/kit";
import { cardText, shapeOf } from "../_shared/words";
import { S } from "../_shared/fonts";
import { FG_CSS, FG_VARS, Fireflies, Glade, Moon, Mushroom } from "./art";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const wide = shape === "wide", tall = shape === "tall", square = shape === "square";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const list = t.mode === "list";
  const glow = "0 0 3cqw rgba(255,217,122,.45)";
  const ground = wide ? "40%" : tall ? (list ? "24%" : "32%") : square ? "38%" : "36%";

  return (
    <CardShell kind={kind} profile={profile} prefix="fg" animate={animate} vars={wVars("fairy-garden", theme, design, FG_VARS)} className={`fg-sky text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bNunito }}>
      <style href="w-fg" precedence="default">{FG_CSS}</style>
      <Moon className="absolute" style={{ right: "7%", top: wide ? "6%" : "4%", width: wide ? "14%" : "20%" }} />
      <div className="absolute inset-x-0 bottom-0" style={{ height: ground }}>
        <Glade className="absolute inset-x-0 bottom-0 h-auto w-full" />
      </div>
      <Fireflies n={wide ? 14 : tall ? 20 : 16} seed={kind.length + 2} size={wide ? "1.6cqw" : "2.2cqw"} area={[4, 6, 96, 90]} />
      <div className="absolute flex items-center justify-center" style={{ inset: wide ? "6% 14% 28% 14%" : tall ? "10% 9% 24% 9%" : "7% 9% 26% 9%" }}>
        <CardCopy
          t={t}
          className="fg-copy"
          nameSize={(wide ? 10 : tall ? 17 : square ? 12 : 15) * sc}
          gap={tall ? 3 : wide ? 1.3 : 1.8}
          amp={<span style={{ fontStyle: "italic" }}>&amp;</span>}
          orn={t.mode === "names" || t.mode === "thanks" ? <Mushroom style={{ width: wide ? "5cqw" : "7cqw" }} /> : undefined}
          s={{
            eyebrow: { fontFamily: S.bNunito, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.3em", fontSize: wide ? "1.8cqw" : "2.4cqw", color: "var(--t-gold)" },
            invocation: { color: "var(--t-gold)", fontSize: "3cqw" },
            name: { fontFamily: S.infant, fontStyle: "italic", fontWeight: 600, color: "var(--t-ink)", textShadow: glow },
            line: { fontFamily: S.infant, fontStyle: "italic", fontSize: wide ? "3.4cqw" : tall ? "5.4cqw" : "4.6cqw", color: "var(--t-accent)" },
            lead: { fontSize: wide ? "2.3cqw" : tall ? "3.8cqw" : "3.2cqw", lineHeight: 1.5, maxWidth: "70cqw", margin: 0, opacity: 0.9 },
            meta: { fontSize: wide ? "2.1cqw" : tall ? "3.4cqw" : "2.9cqw", fontWeight: 700, lineHeight: 1.5, color: "var(--t-gold)" },
            footer: { fontFamily: S.infant, fontStyle: "italic", fontSize: wide ? "2.8cqw" : "4cqw", color: "var(--t-muted)" },
            headline: { fontFamily: S.infant, fontStyle: "italic", fontWeight: 600, fontSize: list ? (tall ? "11cqw" : "9cqw") : t.mode === "thanks" ? (wide ? "7cqw" : "10cqw") : "6.5cqw", color: "var(--t-gold)", lineHeight: 1.05, textShadow: glow },
            item: { fontFamily: S.infant, fontWeight: 600, fontSize: tall ? "6cqw" : "5cqw" },
            detail: { fontSize: tall ? "3.3cqw" : "2.8cqw", color: "var(--t-muted)" },
            number: { fontFamily: S.infant, fontStyle: "italic", fontWeight: 600, fontSize: "36cqw", color: "var(--t-gold)", textShadow: glow },
            hashtag: { fontFamily: S.infant, fontStyle: "italic", fontWeight: 600, color: "var(--t-gold)" },
          }}
        />
      </div>
      <Grain opacity={0.1} blend="overlay" />
    </CardShell>
  );
}
