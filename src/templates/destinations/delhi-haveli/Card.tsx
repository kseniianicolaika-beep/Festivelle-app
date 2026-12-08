"use client";
import { useId } from "react";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, wVars } from "../../world/_shared/kit";
import { cardText, ratioNum, shapeOf } from "../../world/_shared/words";
import { S } from "../../world/_shared/fonts";
import { DH, DH_CSS, DH_VARS, Doors, JaaliDefs, Lantern, LanternGlowDef, Rosette, archPath } from "./art";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const wide = shape === "wide", tall = shape === "tall", square = shape === "square";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const W = 500;
  const H = Math.round(W / ratioNum(kind));
  const m = wide ? 22 : 28;
  const base = H - m;
  const outer = archPath(W / 2, base, W - m * 2, H - m * 2, wide ? 13 : 9, wide ? 0.32 : tall ? 0.8 : 0.62);
  const inner = archPath(W / 2, base - 10, W - m * 2 - 22, H - m * 2 - 22, wide ? 13 : 9, wide ? 0.32 : tall ? 0.8 : 0.62);
  const top = ((inner.spring + (wide ? 6 : 14)) / H) * 100;
  const label = { fontFamily: S.bTenor, textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--t-accent)", fontSize: wide ? "1.8cqw" : "2.4cqw" } as const;
  const list = t.mode === "list";

  return (
    <CardShell kind={kind} profile={profile} prefix="dh" animate={animate} vars={wVars("delhi-haveli", theme, design, DH_VARS)} className={`dh-bg dh-stage text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bTenor, fontVariantLigatures: "no-common-ligatures" }}>
      <style href="w-dh" precedence="default">{DH_CSS}</style>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <JaaliDefs id={`${uid}-j`} size={18} color={DH.gold} width={0.8} />
          <JaaliDefs id={`${uid}-jb`} size={26} color={DH.gold} width={0.5} />
          <LanternGlowDef id={uid} />
          <clipPath id={`${uid}-lun`}><path d={inner.d} /></clipPath>
        </defs>
        {/* faint lattice across the whole sheet, emerald field inside the arch */}
        <rect width={W} height={H} fill={`url(#${uid}-jb)`} opacity=".14" />
        <path d={outer.d} fill="var(--t-bg)" />
        <path d={outer.d} fill="none" stroke={DH.gold} strokeWidth="2.4" />
        <path d={inner.d} fill="none" stroke={DH.pale} strokeWidth=".9" opacity=".65" />
        {/* jaali lunette in the crown */}
        <g clipPath={`url(#${uid}-lun)`}>
          <rect className="dh-jaali" x="0" y="0" width={W} height={inner.spring} fill={`url(#${uid}-j)`} opacity=".5" />
        </g>
        <line x1={m + 11} x2={W - m - 11} y1={inner.spring} y2={inner.spring} stroke={DH.gold} strokeWidth="1.4" />
        <line x1={m + 11} x2={W - m - 11} y1={inner.spring + 4} y2={inner.spring + 4} stroke={DH.gold} strokeWidth=".6" opacity=".6" />
        {!wide && <Lantern id={uid} x={W / 2} y={inner.spring - (tall ? 150 : square ? 70 : 110)} s={tall ? 1.3 : square ? 0.8 : 1.1} drop={tall ? 60 : 30} />}
        {tall && Array.from({ length: 5 }, (_, k) => {
          const w = (W - m * 2 - 40) / 5;
          const a = archPath(m + 20 + w * k + w / 2, base - 16, w - 8, 70, 5, 0.9);
          return <path key={k} d={a.d} fill={`url(#${uid}-j)`} stroke={DH.gold} strokeWidth="1.2" opacity=".75" />;
        })}
        {/* spandrel rosettes */}
        {[m + 14, W - m - 14].map((x) => <circle key={x} cx={x} cy={m + 14} r="4" fill={DH.gold} />)}
      </svg>

      <div className="absolute flex flex-col items-center justify-center text-center" style={{ top: `${top}%`, bottom: wide ? "9%" : tall ? "13%" : "7%", left: wide ? "12%" : "14%", right: wide ? "12%" : "14%" }}>
        <CardCopy
          t={t}
          nameSize={(wide ? 8 : tall ? 13 : square ? 10 : 12) * sc}
          gap={wide ? 1.4 : tall ? 3.2 : square ? 1.6 : 2.2}
          amp={<span style={{ fontFamily: S.parisienne, color: "var(--t-gold)" }}>&amp;</span>}
          stacked={!wide}
          orn={<Rosette style={{ width: wide ? "20cqw" : "34cqw" }} />}
          s={{
            invocation: { color: "var(--t-gold)", fontSize: "3.2cqw" },
            eyebrow: label,
            name: { fontFamily: S.prata, color: "var(--t-ink)", letterSpacing: "0.01em" },
            amp: { fontSize: "0.55em" },
            line: { ...label, color: "var(--t-ink)", letterSpacing: "0.22em", fontSize: wide ? "1.6cqw" : "2.2cqw", opacity: 0.85 },
            lead: { fontFamily: S.bCorm, fontStyle: "italic", fontSize: wide ? "2.6cqw" : tall ? "4.2cqw" : square ? "3cqw" : "3.6cqw", lineHeight: 1.4, margin: 0, maxWidth: "62cqw" },
            meta: { fontFamily: S.prata, fontSize: wide ? "2.4cqw" : tall ? "3.8cqw" : "3.2cqw", lineHeight: 1.55, color: "var(--t-gold)" },
            footer: { fontFamily: S.bCorm, fontStyle: "italic", fontSize: wide ? "2.4cqw" : "3.2cqw", color: "var(--t-muted)" },
            headline: { fontFamily: S.prata, fontSize: list ? (tall ? "8cqw" : "7cqw") : wide ? "5cqw" : "6cqw", color: "var(--t-gold)", lineHeight: 1.1 },
            item: { fontFamily: S.prata, fontSize: tall ? "4.6cqw" : "4.2cqw" },
            detail: { fontFamily: S.bTenor, fontSize: tall ? "2.8cqw" : "2.5cqw", color: "var(--t-muted)", letterSpacing: "0.08em" },
            number: { fontFamily: S.prata, fontSize: "34cqw", color: "var(--t-gold)" },
            hashtag: { fontFamily: S.prata, color: "var(--t-gold)" },
          }}
          className="dh-up"
          style={{ animationDelay: "1.9s" }}
        />
      </div>
      <Doors />
    </CardShell>
  );
}
