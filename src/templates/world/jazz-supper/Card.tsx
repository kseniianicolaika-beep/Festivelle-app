"use client";
import { useId } from "react";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, wVars } from "../_shared/kit";
import { cardText, shapeOf } from "../_shared/words";
import { S } from "../_shared/fonts";
import { Bokeh, Flourish, JS_CSS, JS_VARS, Keys, Notes, Sax } from "./art";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const wide = shape === "wide", tall = shape === "tall", square = shape === "square";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const label = { fontFamily: S.bMont, textTransform: "uppercase", letterSpacing: "0.34em", color: "var(--t-accent)", fontSize: wide ? "1.7cqw" : "2.3cqw", fontWeight: 500 } as const;
  const italic = { fontFamily: S.fraun, fontStyle: "italic" } as const;
  const keysH = wide ? "11%" : tall ? "7%" : square ? "10%" : "9%";

  const styles = {
    eyebrow: label,
    name: { ...italic, fontWeight: 400, color: "var(--t-ink)", textShadow: "0 0 5cqw rgba(255,226,160,.25)" },
    amp: { fontFamily: S.parisienne, fontStyle: "normal", color: "var(--t-gold)" },
    line: { fontFamily: S.parisienne, fontSize: wide ? "4cqw" : "6cqw", color: "var(--t-gold)", lineHeight: 1 },
    lead: { fontFamily: S.bMont, fontWeight: 300, fontSize: wide ? "2.2cqw" : tall ? "3.6cqw" : "3cqw", lineHeight: 1.6, maxWidth: wide ? "52cqw" : "68cqw", margin: 0, opacity: 0.9 },
    meta: { fontFamily: S.bMont, textTransform: "uppercase", letterSpacing: "0.2em", fontSize: wide ? "1.8cqw" : "2.4cqw", lineHeight: 1.9, color: "var(--t-ink)" },
    footer: { fontFamily: S.parisienne, fontSize: wide ? "3.4cqw" : "4.6cqw", color: "var(--t-gold)" },
    headline: { ...italic, fontSize: t.mode === "list" ? (tall ? "10cqw" : "8cqw") : "6.5cqw", color: "var(--t-gold)", lineHeight: 1.05 },
    item: { ...italic, fontSize: tall ? "5.2cqw" : "4.4cqw" },
    detail: { fontFamily: S.bMont, fontSize: tall ? "2.7cqw" : "2.3cqw", color: "var(--t-muted)", letterSpacing: "0.08em" },
    number: { ...italic, fontSize: "40cqw", color: "var(--t-gold)" },
    hashtag: { ...italic, color: "var(--t-gold)" },
    invocation: { color: "var(--t-gold)", fontSize: "3.4cqw" },
  } as const;

  const sax = (w: string, extra?: React.CSSProperties) => <Sax id={uid} style={{ width: w, ...extra }} />;
  let body: React.ReactNode;
  if (t.mode === "names" && wide) {
    body = (
      <div className="grid h-full w-full grid-cols-[30%_1fr] items-center gap-[3cqw]">
        <div className="flex justify-center">{sax("22cqw", { transform: "rotate(-12deg)" })}</div>
        <CardCopy t={t} nameSize={9 * sc} gap={1.6} s={styles} orn={<Flourish style={{ width: "22cqw" }} />} />
      </div>
    );
  } else if (t.mode === "names") {
    body = (
      <div className="flex h-full w-full flex-col items-center justify-between text-center">
        {sax(square ? "17cqw" : tall ? "34cqw" : "25cqw", { transform: "rotate(-14deg)", marginTop: "2cqw" })}
        <CardCopy t={{ ...t, lead: square ? undefined : t.lead }} nameSize={(square ? 12 : tall ? 15 : 13.5) * sc} gap={tall ? 3.2 : 2} s={styles} orn={<Flourish style={{ width: tall ? "40cqw" : "30cqw" }} />} />
      </div>
    );
  } else {
    body = (
      <div className="flex flex-col items-center" style={{ gap: tall ? "4cqw" : "2.4cqw" }}>
        {t.mode !== "number" && sax(wide ? "9cqw" : tall ? "20cqw" : "13cqw")}
        <CardCopy t={t} nameSize={wide ? 9 : 13} gap={tall ? 3.4 : 2.4} s={styles} orn={<Flourish style={{ width: wide ? "20cqw" : "30cqw" }} />} />
      </div>
    );
  }

  return (
    <CardShell kind={kind} profile={profile} prefix="js" animate={animate} vars={wVars("jazz-supper", theme, design, JS_VARS)} className={`js-bg text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bMont }}>
      <style href="w-js" precedence="default">{JS_CSS}</style>
      <Bokeh />
      <div className="js-beam" style={wide ? { width: "80%" } : undefined} />
      <div className="js-pool" />
      {t.mode === "names" && <Notes n={wide ? 4 : 6} />}
      <div className="pointer-events-none absolute inset-[3%] rounded-t-[50cqw] border border-[var(--t-accent)]/45" style={{ bottom: keysH }} aria-hidden />
      <div className="absolute flex items-center justify-center" style={{ top: wide ? "8%" : tall ? "9%" : "8%", left: wide ? "6%" : "10%", right: wide ? "6%" : "10%", bottom: `calc(${keysH} + ${wide ? "4%" : "3.5%"})`, paddingTop: wide || t.mode !== "names" ? 0 : "6%" }}>{body}</div>
      <Keys className="absolute inset-x-0 bottom-0" style={{ height: keysH, width: "100%" }} />
    </CardShell>
  );
}
