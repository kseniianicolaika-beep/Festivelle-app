"use client";
import { useId } from "react";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, Grain, wVars } from "../../world/_shared/kit";
import { cardText, shapeOf, ratioNum } from "../../world/_shared/words";
import { S } from "../../world/_shared/fonts";
import { ArchPanel, Bloom, Facade, JP, JP_CSS, JP_VARS, Lari, Toran } from "./art";

// Layout per shape, in a 500-wide viewBox: arch x, width, top, spring height; text box follows the arch.
const GEO = {
  portrait: { ax: 55, aw: 390, ay: 175, aa: 150, pad: 32, nameSize: 12.5, bw: 34 },
  tall: { ax: 42, aw: 416, ay: 210, aa: 165, pad: 30, nameSize: 14, bw: 36 },
  square: { ax: 75, aw: 350, ay: 118, aa: 104, pad: 26, nameSize: 9.5, bw: 30 },
  wide: { ax: 45, aw: 410, ay: 66, aa: 74, pad: 24, nameSize: 7.2, bw: 26 },
} as const;

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const g = GEO[shape];
  const W = 500, H = Math.round(W / ratioNum(kind));
  const wide = shape === "wide", tall = shape === "tall";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const ah = H - g.ay - (wide ? 14 : 26);
  const top = ((g.ay + g.aa * 0.92) / H) * 100;
  const side = ((g.ax + g.pad) / W) * 100;
  const k = wide ? 0.8 : 1;
  const label = { fontFamily: S.bTenor, textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--t-accent)", fontSize: `${2.3 * k}cqw` } as const;

  return (
    <CardShell kind={kind} profile={profile} prefix="jp" animate={animate} vars={wVars("jaipur-pink-city", theme, design, JP_VARS)} className={`jp-sand text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bCorm }}>
      <style href="w-jp" precedence="default">{JP_CSS}</style>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
        <Facade id={`${uid}f`} y0={wide ? 22 : 36} x1={W} y1={H} bw={g.bw} />
        <ArchPanel id={`${uid}a`} x={g.ax} y={g.ay} w={g.aw} h={ah} a={g.aa} />
        <g className="jp-toran"><Toran w={W} swags={wide ? 5 : 4} sag={wide ? 16 : 24} r={wide ? 5.5 : 7} /></g>
        {!wide && <g className="jp-lari"><Lari x={16} y={8} n={tall ? 14 : 10} r={6} /></g>}
        {!wide && <g className="jp-lari"><Lari x={W - 16} y={8} n={tall ? 14 : 10} r={6} /></g>}
      </svg>
      <Grain opacity={0.06} blend="multiply" />
      <div className="absolute flex justify-center" style={{ top: `${top}%`, left: `${side}%`, right: `${side}%`, bottom: wide ? "6%" : "6.5%" }}>
        <div className="jp-up flex w-full flex-col items-center justify-center" style={{ animationDelay: ".9s" }}>
          <CardCopy
            t={t}
            nameSize={g.nameSize * sc}
            gap={wide ? 1.3 : tall ? 3 : 2}
            amp={<span style={{ fontFamily: S.vibes, color: "var(--t-gold)" }}>&amp;</span>}
            orn={t.mode === "list" || t.mode === "number" ? <Bloom style={{ width: "26cqw" }} /> : <Bloom style={{ width: wide ? "18cqw" : "24cqw" }} />}
            s={{
              invocation: { color: "var(--t-gold)", fontSize: `${3 * k}cqw` },
              eyebrow: label,
              name: { fontFamily: S.rozha, color: "var(--t-accent)", lineHeight: 1 },
              line: { ...label, color: "var(--t-muted)", letterSpacing: "0.22em" },
              lead: { fontFamily: S.bCorm, fontStyle: "italic", fontSize: `${(tall ? 4.4 : 3.7) * k}cqw`, lineHeight: 1.4, margin: 0 },
              meta: { fontFamily: S.bTenor, fontSize: `${(tall ? 3.2 : 2.7) * k}cqw`, letterSpacing: "0.08em", lineHeight: 1.6 },
              footer: { fontFamily: S.vibes, fontSize: `${(tall ? 5.6 : 4.6) * k}cqw`, color: "var(--t-gold)" },
              headline: { fontFamily: S.rozha, fontSize: t.mode === "list" ? `${tall ? 9 : 7.5}cqw` : `${6 * k}cqw`, color: "var(--t-accent)", lineHeight: 1.05 },
              item: { fontFamily: S.rozha, fontSize: tall ? "4.8cqw" : "4.2cqw", color: JP.deep },
              detail: { fontFamily: S.bCorm, fontStyle: "italic", fontSize: tall ? "3.6cqw" : "3.2cqw", color: "var(--t-muted)" },
              number: { fontFamily: S.rozha, fontSize: "30cqw", color: "var(--t-accent)" },
              hashtag: { fontFamily: S.rozha, color: "var(--t-accent)" },
            }}
          />
        </div>
      </div>
    </CardShell>
  );
}
