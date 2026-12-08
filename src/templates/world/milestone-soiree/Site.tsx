"use client";
import { useId, useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, E, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../_shared/kit";
import { S } from "../_shared/fonts";
import { Coupes, MS_CSS, MS_VARS, Rule, Sparkles } from "./art";

const roman = (n: number) => ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][n] ?? String(n);

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const i = siteInfo(profile, design);
  const age = profile.age;
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const label = "text-[11px] uppercase tracking-[0.32em] text-[var(--t-accent)]";
  const italic = { fontFamily: S.bodoni, fontStyle: "italic" } as const;

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion ms-site relative overflow-hidden bg-[var(--t-bg)] text-[var(--t-ink)]`} style={{ ...wVars("milestone-soiree", theme, design, MS_VARS), fontFamily: S.bTenor }}>
      <WStyle />
      <style href="w-ms" precedence="default">{MS_CSS}</style>
      <div className="ms-pin pointer-events-none absolute inset-0" aria-hidden />

      <header className={`ms-bg relative flex flex-col items-center justify-center overflow-hidden px-6 text-center ${compact ? "py-14" : "min-h-[100svh] py-20"}`}>
        <div className="ms-pin pointer-events-none absolute inset-0" aria-hidden />
        <Sparkles n={compact ? 16 : 26} seed={7} />
        <div className="pointer-events-none absolute inset-4 border border-[var(--t-accent)]/40 md:inset-8" aria-hidden />
        <div className="pointer-events-none absolute inset-6 border border-[var(--t-accent)]/20 md:inset-10" aria-hidden />
        {i.invocation && <p dir="auto" className="ms-up relative mb-3 text-xl text-[var(--t-gold)]" style={{ fontFamily: "var(--font-deva), serif" }}>{i.invocation.text}</p>}
        <p className={`ms-up relative ${label}`} style={{ animationDelay: ".3s" }}>{i.L.invited}</p>
        {age ? (
          <div className="relative mt-2 flex flex-col items-center">
            <p aria-hidden className={`ms-foil m-0 select-none leading-[0.82] tracking-[-0.04em] ${compact ? "text-[clamp(150px,22vw,260px)]" : "text-[clamp(12rem,34vw,26rem)]"}`} style={{ ...italic, fontWeight: 500 }}>{age}</p>
            <h1 className={`ms-up relative font-normal leading-none ${compact ? "-mt-[clamp(3.5rem,6vw,6rem)] text-[clamp(56px,8vw,96px)]" : "-mt-[clamp(4rem,9vw,8rem)] text-[clamp(4rem,10vw,8.5rem)]"}`} style={{ animationDelay: "1.4s", fontFamily: S.vibes, textShadow: "0 6px 26px rgba(4,22,16,.7)" }}>
              <E path="profile.partner1">{i.a}</E>
            </h1>
          </div>
        ) : (
          <h1 className={`ms-up relative mt-4 font-normal leading-[0.95] ${compact ? "text-[72px]" : "text-[clamp(4.5rem,12vw,10rem)]"}`} style={{ ...italic, animationDelay: ".6s" }}><E path="profile.partner1">{i.a}</E></h1>
        )}
        <p className={`ms-up relative mt-4 ${label}`} style={{ animationDelay: "1.5s" }}>{i.line}</p>
        <Rule className="ms-up relative mt-6 w-44" style={{ animationDelay: "1.6s" }} />
        <p className="ms-up relative mt-5 text-2xl md:text-3xl" style={{ ...italic, animationDelay: "1.7s" }}>{i.when}</p>
        {i.where && <E as="p" path={i.wherePath} className="ms-up relative mt-2 block text-[12px] uppercase tracking-[0.26em] text-[var(--t-ink)]/85">{i.where}</E>}
        <Coupes id={uid} className={`relative ${compact ? "mt-6 w-48" : "mt-10 w-64 md:w-80"}`} />
      </header>

      <Chapters
        profile={profile}
        design={design}
        heroUrl={heroUrl}
        calendarUrl={calendarUrl}
        rsvp={children}
        compact={compact}
        className="relative mx-auto max-w-5xl px-6 md:px-10"
        skin={{
          center: true,
          big: italic,
          label,
          sec: "py-16 md:py-24",
          inviteClass: "text-[1.9rem] leading-[1.3] md:text-[2.8rem]",
          panel: "border border-[var(--t-accent)]/45 bg-[var(--t-surface)]/70 p-7 md:p-10",
          btn: "inline-block border border-[var(--t-accent)] px-7 py-3 text-[11px] uppercase tracking-[0.28em] text-[var(--t-gold)] transition hover:bg-[var(--t-accent)] hover:text-[var(--t-bg)]",
          photo: "border border-[var(--t-accent)]/50 p-2 [&>*]:!inset-2",
          galleryItem: "border border-[var(--t-accent)]/40 p-1.5",
          rowLine: "border-[var(--t-accent)]/30",
          orn: <Rule className="w-40" />,
          countdown: (d) => (
            <p className="flex flex-col items-center">
              <span className="ms-foil text-6xl leading-none" style={{ ...italic, animation: "none" }}>{d}</span>
              <span className={`mt-2 ${label}`}>{i.L.days}</span>
            </p>
          ),
          head: (n, title) => (
            <div data-r className="mb-12 flex flex-col items-center text-center">
              <span className={label}>{roman(n)}</span>
              <h2 className="mt-3 text-[2.6rem] leading-none md:text-[3.6rem]" style={italic}>{title}</h2>
              <Rule className="mt-5 w-36" />
            </div>
          ),
        }}
      />

      <footer className="relative mt-6 flex flex-col items-center px-6 pb-14 pt-12 text-center">
        <Rule className="w-48" />
        <p className="mt-6 text-5xl md:text-6xl" style={{ fontFamily: S.vibes, color: "var(--t-gold)" }}>{i.a}</p>
        {age ? <p className={`mt-2 ${label}`}>{i.line}</p> : null}
        {profile.blessing && <E as="p" path="profile.blessing" className="mt-4 block text-lg text-[var(--t-muted)]">{profile.blessing}</E>}
        {credit && <div className="mt-8 text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
      </footer>
    </div>
  );
}
