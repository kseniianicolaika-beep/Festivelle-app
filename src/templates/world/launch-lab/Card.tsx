"use client";
import { useId } from "react";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, E, wVars } from "../_shared/kit";
import { cardText, dateParts, shapeOf, fit, labels } from "../_shared/words";
import { S } from "../_shared/fonts";
import { Bar, Brackets, Floor, LL_CSS, LL_VARS, Mesh, Orb } from "./art";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const wide = shape === "wide", tall = shape === "tall", square = shape === "square";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const dp = dateParts(profile);
  const L = labels(profile);
  const mono = { fontFamily: S.mono, textTransform: "uppercase", letterSpacing: "0.18em", fontSize: wide ? "1.7cqw" : "2.3cqw" } as const;
  const stamp = dp ? `T–${dp.dd}.${dp.mm}.${dp.yy}` : "T–00";

  const styles = {
    eyebrow: { ...mono, color: "var(--t-muted)" },
    name: { fontFamily: S.unb, fontWeight: 700, letterSpacing: "-0.04em", textTransform: "uppercase" },
    line: { ...mono, color: "var(--t-gold)" },
    lead: { fontFamily: S.bInter, fontSize: wide ? "2.3cqw" : tall ? "3.8cqw" : "3.1cqw", lineHeight: 1.5, color: "var(--t-ink)", opacity: 0.85, margin: 0, maxWidth: "72cqw" },
    meta: { ...mono, lineHeight: 1.8, color: "var(--t-ink)" },
    footer: { ...mono, color: "var(--t-muted)" },
    headline: { fontFamily: S.unb, fontWeight: 700, textTransform: "uppercase", letterSpacing: "-0.03em", fontSize: t.mode === "list" ? (tall ? "8cqw" : "7cqw") : "6cqw", lineHeight: 1 },
    item: { fontFamily: S.unb, fontWeight: 600, fontSize: tall ? "4.4cqw" : "3.8cqw", letterSpacing: "-0.02em" },
    detail: { ...mono, color: "var(--t-gold)" },
    number: { fontFamily: S.unb, fontWeight: 800, fontSize: "40cqw", background: "linear-gradient(120deg,#c9b8ff,#7fb0ff 50%,#ffb0a4)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" },
    hashtag: { fontFamily: S.unb, fontWeight: 700, color: "var(--t-ink)" },
  } as const;

  const glass = "ll-glass relative rounded-[3cqw] border border-white/20 bg-white/[0.07] shadow-[0_3cqw_8cqw_-2cqw_rgba(0,0,0,.6)] backdrop-blur-[3cqw]";
  const nameSize = (wide ? 7.5 : tall ? 12 : square ? 10 : 11) * sc * fit(t.name.text.toUpperCase(), 7, 0.4);

  let body: React.ReactNode;
  if (t.mode !== "names") {
    body = (
      <div className={`${glass} flex w-full flex-col items-center px-[6cqw] py-[7cqw]`}>
        <Brackets size="3cqw" />
        <CardCopy t={t} nameSize={wide ? 8 : 11} gap={tall ? 3.2 : 2.4} s={styles} orn={<Bar style={{ width: "22cqw", height: "0.7cqw" }} />} />
      </div>
    );
  } else if (wide) {
    body = (
      <div className="grid h-full w-full grid-cols-[1.15fr_1fr] items-center gap-[4cqw]">
        <div className={`${glass} px-[4cqw] py-[5cqw]`}>
          <Brackets size="2.4cqw" />
          {t.eyebrow && <E path={t.eyebrow.path!} as="p" className="block" style={styles.eyebrow}>{t.eyebrow.text}</E>}
          <h1 className="ll-mask m-0 mt-[1.5cqw] font-normal leading-[0.92]" style={{ ...styles.name, fontSize: `${nameSize}cqw` }}><E path="profile.partner1">{t.name.text}</E></h1>
          <Bar className="mt-[2cqw]" style={{ width: "18cqw", height: "0.6cqw" }} />
          {t.line && <p className="m-0 mt-[1.5cqw]" style={styles.line}>{t.line.text}</p>}
        </div>
        <div className="ll-up flex flex-col gap-[2cqw]" style={{ animationDelay: "1.3s" }}>
          {t.lead && <E path={t.lead.path!} as="p" multiline className="block" style={styles.lead}>{t.lead.text}</E>}
          <Specs t={t} mono={mono} when={L.when} where={L.where} />
        </div>
      </div>
    );
  } else {
    body = (
      <div className={`flex h-full w-full flex-col ${tall ? "justify-center gap-[6cqw]" : "justify-between"}`}>
        <div className={`${glass} px-[6cqw] ${square ? "py-[5cqw]" : "py-[7cqw]"}`}>
          <Brackets size="3cqw" />
          {t.invocation && <p className="m-0" style={styles.eyebrow}>{t.invocation}</p>}
          {t.eyebrow && <E path={t.eyebrow.path!} as="p" className="block" style={styles.eyebrow}>{t.eyebrow.text}</E>}
          <h1 className="ll-mask m-0 mt-[2cqw] font-normal leading-[0.92]" style={{ ...styles.name, fontSize: `${nameSize}cqw` }}><E path="profile.partner1">{t.name.text}</E></h1>
          <Bar className="mt-[3cqw]" style={{ width: "26cqw", height: "0.8cqw" }} />
          {t.line && <p className="m-0 mt-[2cqw]" style={styles.line}>{t.line.text}</p>}
        </div>
        {!square && <Orb id={uid} className="mx-auto" style={{ width: tall ? "62cqw" : "44cqw", animationDelay: "1s" }} />}
        <div className="ll-up flex flex-col gap-[3cqw]" style={{ animationDelay: "1.3s" }}>
          {t.lead && !square && <E path={t.lead.path!} as="p" multiline className="block" style={styles.lead}>{t.lead.text}</E>}
          <Specs t={t} mono={mono} when={L.when} where={L.where} />
          {t.footer && <E path={t.footer.path!} as="p" className="block" style={styles.footer}>{t.footer.text}</E>}
        </div>
      </div>
    );
  }

  return (
    <CardShell kind={kind} profile={profile} prefix="ll" animate={animate} vars={wVars("launch-lab", theme, design, LL_VARS)} className={`ll-bg text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bInter }}>
      <style href="w-ll" precedence="default">{LL_CSS}</style>
      <Mesh blur="9cqw" />
      <Floor h={wide ? "40%" : "30%"} cell={wide ? 26 : 30} />
      <div className="absolute inset-x-[6%] top-[4%] flex items-center justify-between" style={{ ...mono, fontSize: wide ? "1.5cqw" : "2cqw", color: "var(--t-muted)" }}>
        <span><span style={{ color: "var(--t-gold)" }}>●</span> {dp?.year ?? ""}</span>
        <span className="ll-flip" style={{ animationDelay: "1.6s", color: "var(--t-ink)" }}>{stamp}</span>
      </div>
      <div className="absolute flex items-center justify-center" style={{ inset: wide ? "13% 6% 10%" : tall ? "10% 8% 9%" : "11% 7% 7%" }}>{body}</div>
    </CardShell>
  );
}

function Specs({ t, mono, when, where }: { t: ReturnType<typeof cardText>; mono: React.CSSProperties; when: string; where: string }) {
  if (!t.date && !t.where) return null;
  return (
    <div className="grid grid-cols-2 border-t border-white/25 pt-[2cqw]" style={{ ...mono, gap: "1.5cqw 3cqw" }}>
      {t.date && (
        <div>
          <p className="m-0" style={{ color: "var(--t-muted)", fontSize: "0.8em" }}>{when}</p>
          <p className="m-0 mt-[0.6cqw]" style={{ color: "var(--t-ink)" }}>{t.date}{t.time ? ` · ${t.time}` : ""}</p>
        </div>
      )}
      {t.where && (
        <div>
          <p className="m-0" style={{ color: "var(--t-muted)", fontSize: "0.8em" }}>{where}</p>
          <p className="m-0 mt-[0.6cqw]" style={{ color: "var(--t-ink)" }}>{t.where.path ? <E path={t.where.path}>{t.where.text}</E> : t.where.text}{t.city ? `, ${t.city}` : ""}</p>
        </div>
      )}
    </div>
  );
}
