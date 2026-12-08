"use client";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, E, wVars } from "../_shared/kit";
import { cardText, shapeOf, fit, labels, dateParts } from "../_shared/words";
import { S } from "../_shared/fonts";
import { BS_CSS, BS_VARS, Columns, Mark, Signal } from "./art";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const t = cardText(kind, design, profile);
  const L = labels(profile);
  const dp = dateParts(profile);
  const shape = shapeOf(kind);
  const wide = shape === "wide", tall = shape === "tall", square = shape === "square";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const tag = { fontFamily: S.bInter, fontSize: wide ? "1.6cqw" : "2.1cqw", fontWeight: 600, letterSpacing: "0.2em", textTransform: "uppercase" } as const;
  const head = { fontFamily: S.rubik, fontWeight: 700, letterSpacing: "-0.03em" } as const;
  const nameSize = (wide ? 6.4 : tall ? 10.5 : square ? 7.6 : 9) * sc * fit(t.name.text, 9, 0.5);

  if (t.mode === "names") {
    const navyH = wide ? "100%" : tall ? "50%" : square ? "46%" : "48%";
    return (
      <CardShell kind={kind} profile={profile} prefix="bs" animate={animate} vars={wVars("boardroom-summit", theme, design, BS_VARS)} className={`bg-[var(--t-bg)] text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bInter }}>
        <style href="w-bs" precedence="default">{BS_CSS}</style>
        <div className={`bs-navy absolute left-0 top-0 overflow-hidden text-white ${wide ? "w-[42%]" : "w-full"}`} style={{ height: navyH }}>
          <Columns n={wide ? 6 : 12} />
          <div className="absolute flex items-center justify-between" style={{ top: "7%", left: "7%", right: "7%", ...tag, color: "var(--t-gold)" }}>
            <span>{t.line?.text}</span>
            <Mark className="text-white" style={{ width: wide ? "5cqw" : "8cqw" }} />
          </div>
          <Signal className="absolute bottom-0" style={{ left: "7%", width: "86%" }} />
        </div>
        <div className="absolute flex flex-col" style={wide ? { left: "47%", right: "6%", top: "10%", bottom: "10%", gap: "2cqw", justifyContent: "center" } : { left: "7%", right: "7%", top: `calc(${navyH} + 5%)`, bottom: "6%", gap: tall ? "3cqw" : "2cqw" }}>
          {t.eyebrow && <E path={t.eyebrow.path!} as="p" className="bs-up block" style={{ ...tag, color: "var(--t-accent)", animationDelay: ".9s" }}>{t.eyebrow.text}</E>}
          <h1 className="bs-up m-0 font-normal leading-[0.98]" style={{ ...head, fontSize: `${nameSize}cqw`, animationDelay: "1s" }}><E path="profile.partner1">{t.name.text}</E></h1>
          <span className="bs-rule block h-[0.6cqw] w-[14cqw] bg-[var(--t-accent)]" />
          {t.lead && !square && <E path={t.lead.path!} as="p" multiline className="bs-up block" style={{ fontSize: wide ? "2.1cqw" : tall ? "3.3cqw" : "2.8cqw", lineHeight: 1.5, color: "var(--t-muted)", animationDelay: "1.2s" }}>{t.lead.text}</E>}
          <div className="bs-up mt-auto grid grid-cols-2 border-t border-[var(--t-ink)]/15" style={{ gap: "3cqw", paddingTop: "2cqw", animationDelay: "1.35s" }}>
            {t.date && (
              <div>
                <p className="m-0" style={{ ...tag, color: "var(--t-muted)", fontSize: wide ? "1.4cqw" : "1.8cqw" }}>{L.when}</p>
                <p className="m-0" style={{ ...head, fontSize: wide ? "3.4cqw" : "5cqw", marginTop: "0.6cqw" }}>{dp && kind !== "event" ? `${dp.dd}.${dp.mm}.${dp.yy}` : t.date}</p>
                {t.time && <p className="m-0" style={{ fontSize: wide ? "1.7cqw" : "2.3cqw", color: "var(--t-muted)" }}>{t.time}</p>}
              </div>
            )}
            {t.where && (
              <div>
                <p className="m-0" style={{ ...tag, color: "var(--t-muted)", fontSize: wide ? "1.4cqw" : "1.8cqw" }}>{L.where}</p>
                <p className="m-0" style={{ fontWeight: 600, fontSize: wide ? "2.1cqw" : "2.8cqw", marginTop: "0.6cqw", lineHeight: 1.3 }}>{t.where.path ? <E path={t.where.path}>{t.where.text}</E> : t.where.text}</p>
                {t.city && <p className="m-0" style={{ fontSize: wide ? "1.7cqw" : "2.3cqw", color: "var(--t-muted)" }}>{t.city}</p>}
              </div>
            )}
          </div>
          {t.footer && <E path={t.footer.path!} as="p" className="block" style={{ fontSize: "2.2cqw", color: "var(--t-muted)" }}>{t.footer.text}</E>}
        </div>
      </CardShell>
    );
  }

  const list = t.mode === "list";
  return (
    <CardShell kind={kind} profile={profile} prefix="bs" animate={animate} vars={wVars("boardroom-summit", theme, design, BS_VARS)} className={`bs-navy text-white ${className}`} style={{ fontFamily: S.bInter }}>
      <style href="w-bs" precedence="default">{BS_CSS}</style>
      <Columns n={wide ? 12 : 8} />
      <div className="absolute flex items-center justify-between" style={{ top: "6%", left: "8%", right: "8%", ...tag, color: "var(--t-gold)" }}>
        <span>{t.name.text.length > 28 ? "" : t.name.text}</span>
        <Mark className="text-white" style={{ width: wide ? "5cqw" : "8cqw" }} />
      </div>
      <div className="absolute flex flex-col justify-center" style={{ inset: wide ? "18% 8% 10%" : tall ? (list ? "14% 8% 34%" : "16% 8% 10%") : list ? "16% 8% 28%" : "18% 8% 10%" }}>
        <CardCopy
          t={t}
          align="left"
          nameSize={wide ? 7 : 10}
          gap={tall ? 3 : 2}
          s={{
            eyebrow: { ...tag, color: "var(--t-gold)" },
            headline: { ...head, fontSize: list ? (tall ? "10cqw" : "8cqw") : "7cqw", lineHeight: 1 },
            name: head,
            lead: { fontSize: wide ? "2.3cqw" : "3.2cqw", lineHeight: 1.5, opacity: 0.8, margin: 0 },
            footer: { ...tag, color: "rgba(255,255,255,.6)" },
            item: { ...head, fontWeight: 500, fontSize: tall ? "4.6cqw" : "4cqw", letterSpacing: "-0.01em" },
            detail: kind === "program" ? { fontFamily: S.bInter, fontWeight: 600, fontSize: tall ? "3cqw" : "2.6cqw", color: "var(--t-gold)", order: -1 } : { fontFamily: S.bInter, fontSize: tall ? "2.8cqw" : "2.4cqw", color: "rgba(255,255,255,.65)", marginTop: "0.4cqw" },
            number: { ...head, fontSize: "40cqw", color: "var(--t-gold)" },
            hashtag: { ...head, color: "var(--t-gold)" },
          }}
          orn={<span className="bs-rule block h-[0.6cqw] w-[14cqw] bg-[var(--t-accent)]" />}
        />
      </div>
      {t.mode !== "number" && <Signal className={`absolute bottom-0 opacity-60 ${list ? "left-[8%]" : "right-[6%]"}`} style={{ width: wide ? "30%" : list ? "84%" : "50%" }} />}
    </CardShell>
  );
}
