"use client";
import { useId } from "react";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, E, wVars } from "../_shared/kit";
import { cardText, shapeOf, fit } from "../_shared/words";
import { S } from "../_shared/fonts";
import { Festoon, Parapet, RM_CSS, RM_VARS, Skyline } from "./art";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const wide = shape === "wide", tall = shape === "tall", square = shape === "square";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const names = t.mode === "names";
  const label = { fontFamily: S.bInter, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.26em", fontSize: wide ? "1.7cqw" : "2.3cqw" } as const;

  const styles = {
    eyebrow: { ...label, color: "var(--t-gold)" },
    name: { fontFamily: S.brico, fontWeight: 800, letterSpacing: "-0.035em", color: "var(--t-ink)", textShadow: "0 1cqw 4cqw rgba(30,10,50,.45)" },
    line: { fontFamily: S.caveat, fontSize: wide ? "4cqw" : "6cqw", color: "var(--t-gold)", lineHeight: 1 },
    lead: { fontFamily: S.bInter, fontSize: wide ? "2.3cqw" : tall ? "3.7cqw" : "3.1cqw", lineHeight: 1.5, margin: 0, maxWidth: "74cqw", color: "var(--t-ink)" },
    meta: { ...label, letterSpacing: "0.16em", lineHeight: 1.8, color: "var(--t-ink)" },
    footer: { fontFamily: S.caveat, fontSize: wide ? "3.6cqw" : "5cqw", color: "var(--t-gold)" },
    headline: { fontFamily: S.brico, fontWeight: 800, letterSpacing: "-0.03em", fontSize: t.mode === "list" ? (tall ? "10cqw" : "8cqw") : "6.5cqw", lineHeight: 1, color: "var(--t-ink)" },
    item: { fontFamily: S.brico, fontWeight: 700, fontSize: tall ? "5cqw" : "4.2cqw" },
    detail: { fontFamily: S.bInter, fontSize: tall ? "2.9cqw" : "2.5cqw", color: "var(--t-muted)" },
    number: { fontFamily: S.brico, fontWeight: 800, fontSize: "40cqw", color: "var(--t-ink)", textShadow: "0 0 6cqw rgba(255,179,110,.6)" },
    hashtag: { fontFamily: S.brico, fontWeight: 800, color: "var(--t-ink)" },
  } as const;

  // Sky + lights fill the top; the skyline and the rooftop parapet sit at the bottom with the details below.
  const skyH = wide ? "100%" : names ? (tall ? "66%" : square ? "70%" : "62%") : "100%";
  const nameSize = (wide ? 8.5 : tall ? 13 : square ? 10.5 : 11.5) * sc * fit(t.name.text, 9);

  return (
    <CardShell kind={kind} profile={profile} prefix="rm" animate={animate} vars={wVars("rooftop-mixer", theme, design, RM_VARS)} className={`text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bInter, background: "var(--t-bg)" }}>
      <style href="w-rm" precedence="default">{RM_CSS}</style>
      <div className="rm-sky absolute inset-x-0 top-0" style={{ height: skyH }}>
        <div className="rm-sun absolute left-1/2 rounded-full" style={{ width: "36cqw", height: "36cqw", bottom: wide ? "8%" : "10%", marginLeft: "-18cqw", background: "radial-gradient(circle, #fff1c9 0%, #ffc07a 45%, rgba(255,160,100,0) 70%)" }} />
        <div className="rm-dusk absolute inset-0" />
        <Skyline className="absolute inset-x-0 bottom-0 w-full" style={{ height: names && !wide ? "30%" : "36%" }} lit={0.4} />
        <Parapet className="absolute inset-x-0 bottom-0 h-[3.5cqw] w-full" />
      </div>
      <Festoon id={uid} className="absolute inset-x-0 top-0 w-full" style={{ height: wide ? "34%" : "24%" }} sag={wide ? 54 : 64} delay={1.4} />
      {!wide && <Festoon id={`${uid}b`} className="absolute inset-x-0 w-full opacity-70" style={{ top: "3%", height: "18%" }} sag={40} y0={2} y1={30} n={11} delay={2} />}

      {names && !wide && (
        <>
          <div className="absolute inset-x-[8%] flex flex-col items-center text-center" style={{ top: tall ? "20%" : square ? "19%" : "17.5%", gap: "1.6cqw" }}>
            {t.eyebrow && <E path={t.eyebrow.path!} as="p" className="rm-up block" style={{ ...styles.eyebrow, animationDelay: ".4s" }}>{t.eyebrow.text}</E>}
            <h1 className="rm-up m-0 font-normal leading-[0.92]" style={{ ...styles.name, fontSize: `${nameSize}cqw`, animationDelay: ".6s" }}><E path="profile.partner1">{t.name.text}</E></h1>
          </div>
          <div className="rm-up absolute inset-x-[7%] bottom-0 flex flex-col items-center justify-center text-center" style={{ height: `calc(100% - ${skyH})`, gap: "1.2cqw", animationDelay: "1.2s" }}>
            {t.line && <p className="m-0" style={styles.line}>{t.line.text}</p>}
            {t.lead && !square && <E path={t.lead.path!} as="p" multiline className="mb-[1.5cqw] block" style={{ ...styles.lead, color: "var(--t-muted)" }}>{t.lead.text}</E>}
            {t.date && <p className="m-0" style={{ fontFamily: S.brico, fontWeight: 700, fontSize: tall ? "5.4cqw" : "4.6cqw", letterSpacing: "-0.01em" }}>{[t.date, t.time].filter(Boolean).join(" · ")}</p>}
            {t.where && <p className="m-0" style={{ ...label, color: "var(--t-muted)" }}>{t.where.path ? <E path={t.where.path}>{t.where.text}</E> : t.where.text}{t.city ? ` · ${t.city}` : ""}</p>}
            {t.footer && <E path={t.footer.path!} as="p" className="block" style={styles.footer}>{t.footer.text}</E>}
          </div>
        </>
      )}

      {names && wide && (
        <div className="absolute inset-x-[8%] top-[24%] flex flex-col items-start" style={{ gap: "1.4cqw" }}>
          {t.eyebrow && <E path={t.eyebrow.path!} as="p" className="block" style={styles.eyebrow}>{t.eyebrow.text}</E>}
          <h1 className="rm-up m-0 font-normal leading-[0.92]" style={{ ...styles.name, fontSize: `${nameSize}cqw` }}><E path="profile.partner1">{t.name.text}</E></h1>
          {t.line && <p className="m-0" style={styles.line}>{t.line.text}</p>}
          {t.date && <p className="m-0" style={{ ...styles.meta, textShadow: "0 .3cqw 1.5cqw rgba(40,20,60,.6)" }}>{[t.date, t.time].filter(Boolean).join(" · ")}{t.where ? ` · ${t.where.text}` : ""}</p>}
        </div>
      )}

      {!names && (
        <div className="absolute flex items-center justify-center" style={{ inset: wide ? "26% 10% 30%" : tall ? "24% 10% 30%" : "26% 10% 30%" }}>
          <div className="w-full rounded-[3cqw] bg-[#15122f]/55 px-[5cqw] py-[5cqw] backdrop-blur-[1.5cqw]">
            <CardCopy t={t} nameSize={wide ? 8 : 11} gap={tall ? 3 : 2.2} s={styles} />
          </div>
        </div>
      )}
    </CardShell>
  );
}
