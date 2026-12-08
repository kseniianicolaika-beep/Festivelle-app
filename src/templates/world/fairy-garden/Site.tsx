"use client";
import { useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, E, Grain, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../_shared/kit";
import { S } from "../_shared/fonts";
import { FG_CSS, FG_VARS, Fireflies, Glade, Moon, Mushroom } from "./art";

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const i = siteInfo(profile, design);
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const label = "text-[12px] font-bold uppercase tracking-[0.3em] text-[var(--t-gold)]";
  const infant = { fontFamily: S.infant, fontStyle: "italic", fontWeight: 600 } as const;
  const glow = "0 0 28px rgba(255,217,122,.45)";

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion fg-site relative overflow-hidden bg-[var(--t-bg)] text-[var(--t-ink)]`} style={{ ...wVars("fairy-garden", theme, design, FG_VARS), fontFamily: S.bNunito }}>
      <WStyle />
      <style href="w-fg" precedence="default">{FG_CSS}</style>

      <header className={`fg-sky relative flex flex-col items-center overflow-hidden px-6 text-center ${compact ? "min-h-[720px] pt-16" : "min-h-[100svh] pt-[12vh]"}`}>
        <Moon className="absolute right-[8%] top-[6%] w-[min(22vw,180px)]" />
        <Fireflies n={compact ? 22 : 30} seed={5} size="16px" area={[3, 8, 97, 88]} />
        {i.invocation && <p dir="auto" className="fg-up relative mb-3 text-xl text-[var(--t-gold)]" style={{ fontFamily: "var(--font-deva), serif" }}>{i.invocation.text}</p>}
        <p className={`fg-up relative ${label}`} style={{ animationDelay: ".5s" }}>{i.L.invited}</p>
        <h1 className={`fg-up relative mt-3 leading-[0.95] ${compact ? "text-[clamp(64px,10vw,124px)]" : "text-[clamp(4.5rem,12vw,10rem)]"}`} style={{ ...infant, textShadow: glow, animationDelay: ".7s" }}>
          <E path="profile.partner1">{i.a}</E>
        </h1>
        <p className="fg-up relative mt-2 text-3xl text-[var(--t-accent)] md:text-4xl" style={{ ...infant, animationDelay: ".9s" }}>{i.line}</p>
        <p className="fg-up relative mt-6 text-lg font-bold text-[var(--t-gold)] md:text-xl" style={{ animationDelay: "1.1s" }}>{i.when}</p>
        {i.where && <E as="p" path={i.wherePath} className="fg-up relative block text-base font-semibold text-[var(--t-muted)]">{[profile.venue, profile.city].filter(Boolean).join(" · ") || i.where}</E>}
        <div className={`pointer-events-none absolute inset-x-0 bottom-0 ${compact ? "h-[300px]" : "h-[min(46vh,420px)]"}`}>
          <Glade slice className="absolute inset-0 h-full w-full" />
        </div>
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
          big: infant,
          label,
          inviteClass: "text-[2rem] leading-[1.3] md:text-[2.9rem]",
          panel: "rounded-[28px] border border-[var(--t-gold)]/25 bg-[var(--t-surface)]/80 p-7 shadow-[0_0_40px_-12px_rgba(255,217,122,.25)] md:p-10",
          btn: "inline-block rounded-full bg-[var(--t-gold)] px-7 py-3 text-sm font-extrabold uppercase tracking-[0.16em] text-[var(--t-bg)] shadow-[0_0_24px_rgba(255,217,122,.45)] transition hover:brightness-110",
          photo: "rounded-t-full border-4 border-[var(--t-gold)]/40",
          galleryItem: "rounded-3xl",
          rowLine: "border-[var(--t-gold)]/20",
          orn: <Mushroom className="w-12" />,
          countdown: (d) => <p className="flex flex-col items-center"><span className="text-7xl leading-none text-[var(--t-gold)]" style={{ ...infant, textShadow: glow }}>{d}</span><span className={`mt-2 ${label}`}>{i.L.days}</span></p>,
          head: (n, title) => (
            <div data-r className="mb-12 flex flex-col items-center text-center">
              <span className="relative flex h-6 w-6 items-center justify-center"><span className="fg-fly !static h-6 w-6" style={{ animation: "none" }} /></span>
              <h2 className="mt-3 text-[2.8rem] leading-none md:text-[3.8rem]" style={{ ...infant, textShadow: glow }}>{title}</h2>
              <Mushroom className="mt-4 w-8" />
            </div>
          ),
        }}
      />

      <footer className="relative mt-10 overflow-hidden pt-10 text-center">
        <p className="text-5xl md:text-6xl" style={{ ...infant, textShadow: glow }}>{i.a}</p>
        <p className="mt-2 text-xl font-bold text-[var(--t-gold)]">{i.L.see}</p>
        {profile.blessing && <E as="p" path="profile.blessing" className="mt-3 block text-lg text-[var(--t-muted)]">{profile.blessing}</E>}
        {credit && <div className="mt-6 text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
        <div className="relative mt-6 h-[200px] md:h-[240px]"><Glade slice delay={0} className="absolute inset-0 h-full w-full" /></div>
      </footer>
      <Grain opacity={0.08} blend="overlay" />
    </div>
  );
}
