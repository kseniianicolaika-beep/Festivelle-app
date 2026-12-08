"use client";
import { useId } from "react";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, E, wVars } from "../_shared/kit";
import { cardText, shapeOf, fit, type CardText } from "../_shared/words";
import { S } from "../_shared/fonts";
import { Coupes, Frame, MS_CSS, MS_VARS, Rule, Sparkles } from "./art";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const wide = shape === "wide", tall = shape === "tall", square = shape === "square";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const age = profile.age;
  const showAge = !!age && t.mode === "names";
  const label = { fontFamily: S.bTenor, textTransform: "uppercase", letterSpacing: "0.32em", color: "var(--t-accent)", fontSize: wide ? "1.8cqw" : "2.4cqw" } as const;

  const meta = (c: CardText) => (c.date || c.where) && (
    <div className="ms-up flex flex-col items-center" style={{ animationDelay: "1.6s", gap: "0.8cqw" }}>
      {c.date && <p className="m-0" style={{ fontFamily: S.bodoni, fontStyle: "italic", fontSize: wide ? "3cqw" : tall ? "4.6cqw" : "4cqw" }}>{[c.date, c.time].filter(Boolean).join(" · ")}</p>}
      {c.where && <p className="m-0" style={{ ...label, letterSpacing: "0.22em", color: "var(--t-ink)", fontSize: wide ? "1.8cqw" : "2.5cqw" }}>{c.where.path ? <E path={c.where.path}>{c.where.text}</E> : c.where.text}{c.city ? ` · ${c.city}` : ""}</p>}
    </div>
  );

  // The signature composition: foil number behind, script name in front.
  const hero = (
    <div className="relative flex w-full flex-col items-center">
      <p className="ms-foil m-0 select-none leading-[0.8]" aria-hidden style={{ fontFamily: S.bodoni, fontStyle: "italic", fontWeight: 500, fontSize: `${(wide ? 30 : tall ? 58 : square ? 40 : 50) * sc}cqw`, letterSpacing: "-0.04em" }}>{age}</p>
      <h1 className="ms-up relative m-0 font-normal leading-[1]" style={{ animationDelay: "1.4s", fontFamily: S.vibes, fontSize: `${(wide ? 9 : tall ? 15 : 13) * sc * fit(t.name.text, 8)}cqw`, marginTop: wide ? "-6cqw" : "-11cqw", textShadow: "0 0.6cqw 2cqw rgba(4,22,16,.65)" }}>
        <E path="profile.partner1">{t.name.text}</E>
      </h1>
      {t.line && <p className="ms-up m-0" style={{ ...label, animationDelay: "1.5s", marginTop: "1.2cqw" }}>{t.line.text}</p>}
    </div>
  );

  const styles = {
    eyebrow: label,
    name: { fontFamily: S.bodoni, fontStyle: "italic", color: "var(--t-ink)" },
    line: { ...label },
    lead: { fontFamily: S.bTenor, fontSize: wide ? "2.4cqw" : tall ? "3.8cqw" : "3.1cqw", lineHeight: 1.55, maxWidth: wide ? "60cqw" : "70cqw", margin: 0, opacity: 0.92 },
    meta: { fontFamily: S.bodoni, fontStyle: "italic", fontSize: wide ? "2.8cqw" : "4cqw", lineHeight: 1.5 },
    footer: { fontFamily: S.vibes, fontSize: wide ? "3.6cqw" : "5cqw", color: "var(--t-gold)" },
    headline: { fontFamily: S.bodoni, fontStyle: "italic", fontSize: t.mode === "list" ? (tall ? "9cqw" : "8cqw") : "6cqw", color: "var(--t-gold)", lineHeight: 1.05 },
    item: { fontFamily: S.bodoni, fontSize: tall ? "5cqw" : "4.4cqw" },
    detail: { fontFamily: S.bTenor, fontSize: tall ? "2.9cqw" : "2.5cqw", color: "var(--t-muted)", letterSpacing: "0.06em" },
    number: { fontFamily: S.bodoni, fontStyle: "italic", fontSize: "44cqw" },
    hashtag: { fontFamily: S.bodoni, fontStyle: "italic", color: "var(--t-gold)" },
  } as const;

  let body: React.ReactNode;
  if (t.mode === "number") {
    body = <CardCopy t={t} s={{ ...styles, number: { ...styles.number }, footer: { ...styles.footer } }} gap={1.5} orn={<Rule style={{ width: "30cqw" }} />} />;
  } else if (t.mode !== "names") {
    body = (
      <div className="flex flex-col items-center" style={{ gap: tall ? "5cqw" : "3cqw" }}>
        <Coupes id={uid} style={{ width: wide ? "18cqw" : tall ? "40cqw" : "30cqw" }} />
        <CardCopy t={t} nameSize={wide ? 9 : 13} gap={tall ? 3.4 : 2.6} s={styles} orn={<Rule style={{ width: wide ? "20cqw" : "30cqw" }} />} />
      </div>
    );
  } else if (wide) {
    body = (
      <div className="grid h-full w-full grid-cols-[1fr_1.1fr] items-center gap-[4cqw]">
        <div className="flex flex-col items-center">{showAge ? hero : <CardCopy t={{ ...t, lead: undefined, date: undefined, where: undefined, footer: undefined }} nameSize={9} s={styles} />}</div>
        <div className="flex flex-col items-center gap-[2cqw] text-center">
          {t.eyebrow && <E path={t.eyebrow.path!} as="p" className="block" style={label}>{t.eyebrow.text}</E>}
          <Coupes id={uid} style={{ width: "26cqw" }} />
          {t.lead && <E path={t.lead.path!} as="p" multiline className="block" style={styles.lead}>{t.lead.text}</E>}
          {meta(t)}
        </div>
      </div>
    );
  } else {
    body = (
      <div className={`flex h-full w-full flex-col items-center text-center ${tall ? "justify-center gap-[4cqw]" : "justify-between"}`} style={{ padding: tall ? "4cqw 0" : "1.5cqw 0" }}>
        {t.invocation && <p className="m-0" dir="auto" style={{ fontFamily: "var(--font-deva), serif", color: "var(--t-gold)", fontSize: "3.4cqw" }}>{t.invocation}</p>}
        {t.eyebrow && <E path={t.eyebrow.path!} as="p" className="ms-up block" style={{ ...label, animationDelay: ".3s" }}>{t.eyebrow.text}</E>}
        {showAge ? hero : <CardCopy t={{ ...t, eyebrow: undefined, lead: undefined, date: undefined, where: undefined, footer: undefined }} nameSize={square ? 13 : 15} s={styles} />}
        <Coupes id={uid} style={{ width: square ? "30cqw" : tall ? "50cqw" : "36cqw", marginTop: square ? "-2cqw" : 0 }} />
        {t.lead && !square && <E path={t.lead.path!} as="p" multiline className="ms-up block" style={{ ...styles.lead, animationDelay: "1.55s" }}>{t.lead.text}</E>}
        {meta(t)}
        {t.footer && <E path={t.footer.path!} as="p" className="ms-up block" style={{ ...styles.footer, animationDelay: "1.7s" }}>{t.footer.text}</E>}
      </div>
    );
  }

  return (
    <CardShell kind={kind} profile={profile} prefix="ms" animate={animate} vars={wVars("milestone-soiree", theme, design, MS_VARS)} className={`ms-bg text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bTenor }}>
      <style href="w-ms" precedence="default">{MS_CSS}</style>
      <div className="ms-pin absolute inset-0" aria-hidden />
      <Sparkles n={wide ? 10 : 14} seed={kind.length} />
      <Frame inset={wide ? "4%" : "4.5%"} />
      <div className="absolute flex items-center justify-center" style={{ inset: wide ? "9% 8%" : tall ? "8% 11%" : "9% 10%" }}>{body}</div>
    </CardShell>
  );
}
