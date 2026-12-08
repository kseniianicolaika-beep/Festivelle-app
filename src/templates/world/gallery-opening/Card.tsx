"use client";
import type { CardProps } from "../../types";
import { CardShell, CardCopy, E, wVars } from "../_shared/kit";
import { cardText, shapeOf, fit } from "../_shared/words";
import { S } from "../_shared/fonts";
import { Bench, Canvas, Dot, GO_CSS, GO_VARS, Track, privateView } from "./art";

export default function Card({ kind, profile, theme, design, animate = true, className = "" }: CardProps) {
  const t = cardText(kind, design, profile);
  const shape = shapeOf(kind);
  const wide = shape === "wide", tall = shape === "tall", square = shape === "square";
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4);
  const small = { fontFamily: S.bInter, fontSize: wide ? "1.8cqw" : "2.4cqw", lineHeight: 1.5, letterSpacing: "0.02em" } as const;
  const tag = { ...small, textTransform: "uppercase", letterSpacing: "0.22em", fontWeight: 600 } as const;
  const bold = { fontFamily: S.unb, fontWeight: 700, letterSpacing: "-0.04em", textTransform: "uppercase" } as const;
  const nameSize = (wide ? 6.2 : tall ? 10 : square ? 8 : 9) * sc * fit(t.name.text, 8, 0.5);

  const label = (
    <div className="flex flex-col" style={{ gap: wide ? "1.4cqw" : "2cqw" }}>
      {t.invocation && <p className="m-0" dir="auto" style={{ fontFamily: "var(--font-deva), serif", fontSize: "3cqw" }}>{t.invocation}</p>}
      {t.eyebrow && <E path={t.eyebrow.path!} as="p" className="go-up block" style={{ ...tag, color: "var(--t-accent)", animationDelay: "2.2s" }}>{t.eyebrow.text}</E>}
      <h1 className="go-up m-0 font-normal leading-[0.92]" style={{ ...bold, fontSize: `${nameSize}cqw`, animationDelay: "2.35s" }}>
        <E path="profile.partner1">{t.name.text}</E>
        {t.name2 && <> <span style={{ color: "var(--t-accent)" }}>+</span> <E path={t.name2.path!}>{t.name2.text}</E></>}
      </h1>
      <div className="go-up grid border-t border-[var(--t-ink)]" style={{ gridTemplateColumns: "1fr 1fr", gap: "2cqw", paddingTop: "1.6cqw", animationDelay: "2.5s", ...small }}>
        <div>
          <p className="m-0" style={{ fontWeight: 600 }}>{privateView(profile.language)} <Dot size={wide ? "1.4cqw" : "1.9cqw"} /></p>
          {t.date && <p className="m-0">{[t.date, t.time].filter(Boolean).join(" · ")}</p>}
        </div>
        <div>
          {t.where && <p className="m-0" style={{ fontWeight: 600 }}>{t.where.path ? <E path={t.where.path}>{t.where.text}</E> : t.where.text}</p>}
          {t.city && <p className="m-0">{t.city}</p>}
        </div>
      </div>
      {t.lead && !square && <E path={t.lead.path!} as="p" multiline className="go-up block" style={{ ...small, fontSize: wide ? "2cqw" : tall ? "3.4cqw" : "2.7cqw", color: "var(--t-muted)", animationDelay: "2.6s", maxWidth: "62cqw" }}>{t.lead.text}</E>}
      {t.footer && <E path={t.footer.path!} as="p" className="block" style={{ ...small, fontStyle: "italic" }}>{t.footer.text}</E>}
    </div>
  );

  const styles = {
    eyebrow: { ...tag, color: "var(--t-accent)" },
    name: bold,
    headline: { ...bold, fontSize: t.mode === "list" ? (tall ? "9cqw" : "7cqw") : "7cqw", lineHeight: 0.95 },
    lead: { ...small, fontSize: wide ? "2.3cqw" : "3.2cqw", color: "var(--t-muted)", margin: 0 },
    footer: { ...tag, color: "var(--t-muted)" },
    item: { fontFamily: S.bInter, fontWeight: 600, fontSize: tall ? "4.4cqw" : "3.8cqw" },
    detail: { ...small, color: "var(--t-muted)", fontSize: tall ? "2.8cqw" : "2.4cqw" },
    number: { ...bold, fontSize: "42cqw", color: "var(--t-accent)" },
    hashtag: { ...bold, color: "var(--t-accent)" },
  } as const;

  let body: React.ReactNode;
  if (t.mode === "names" && wide) {
    body = (
      <div className="absolute inset-0 grid grid-cols-[38%_1fr] items-center gap-[5cqw] px-[7cqw] pt-[6cqw]">
        <div className="go-canvas"><Canvas className="block w-full" /></div>
        {label}
      </div>
    );
  } else if (t.mode === "names") {
    body = (
      <div className="absolute inset-0 flex flex-col" style={{ padding: tall ? "16% 9% 9%" : square ? "12% 8% 7%" : "13% 9% 8%" }}>
        <div className="flex flex-1 items-start justify-center">
          <div className="go-canvas" style={{ width: tall ? "58cqw" : square ? "28cqw" : "40cqw" }}><Canvas className="block w-full" /></div>
        </div>
        <div style={{ marginTop: tall ? "8cqw" : "5cqw" }}>{label}</div>
      </div>
    );
  } else {
    body = (
      <div className={`absolute inset-0 flex flex-col ${tall ? "justify-center" : "justify-end"}`} style={{ padding: wide ? "12% 8% 8%" : tall ? "20% 9% 12%" : "16% 9% 10%" }}>
        {t.mode !== "number" && <div className="go-canvas" style={{ width: wide ? "16cqw" : tall ? "40cqw" : "26cqw", marginBottom: "5cqw" }}><Canvas className="block w-full" /></div>}
        <CardCopy t={t} align="left" nameSize={wide ? 7 : 10} gap={tall ? 3 : 2.2} s={styles} orn={<span className="block h-[0.5cqw] w-[14cqw] bg-[var(--t-ink)]" />} />
      </div>
    );
  }

  return (
    <CardShell kind={kind} profile={profile} prefix="go" animate={animate} vars={wVars("gallery-opening", theme, design, GO_VARS)} className={`go-wall text-[var(--t-ink)] ${className}`} style={{ fontFamily: S.bInter }}>
      <style href="w-go" precedence="default">{GO_CSS}</style>
      <Track spots={wide ? [20, 50, 80] : [25, 50, 75]} railTop="4%" />
      <div className="absolute inset-x-0 bottom-0 h-[4%] bg-[#d9d5cc]" aria-hidden />
      {t.mode === "names" && !wide && <Bench className="absolute bottom-[4%] right-[8%]" style={{ width: "22cqw" }} />}
      {body}
      <div className="go-dim" aria-hidden />
    </CardShell>
  );
}
