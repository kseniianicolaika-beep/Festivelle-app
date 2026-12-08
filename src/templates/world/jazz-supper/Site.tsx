"use client";
import { useId, useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, E, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../_shared/kit";
import { S } from "../_shared/fonts";
import { Bokeh, Flourish, JS_CSS, JS_VARS, Keys, Notes, Sax } from "./art";

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const i = siteInfo(profile, design);
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const label = "text-[11px] font-medium uppercase tracking-[0.34em] text-[var(--t-accent)]";
  const italic = { fontFamily: S.fraun, fontStyle: "italic" } as const;
  const set = profile.language === "ru" ? "Сет" : "Set";

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion js-site relative overflow-hidden bg-[var(--t-bg)] text-[var(--t-ink)]`} style={{ ...wVars("jazz-supper", theme, design, JS_VARS), fontFamily: S.bMont }}>
      <WStyle />
      <style href="w-js" precedence="default">{JS_CSS}</style>

      <header className={`js-bg relative overflow-hidden ${compact ? "pb-0 pt-10" : "flex min-h-[100svh] flex-col justify-end pt-20"}`}>
        <Bokeh />
        <div className="js-beam" style={{ width: compact ? "90%" : "80%" }} />
        <div className="js-pool" style={{ bottom: "6%" }} />
        <Notes n={7} />
        <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center px-6 text-center">
          <Sax id={uid} className={compact ? "w-20" : "w-28 md:w-36"} style={{ transform: "rotate(-14deg)" }} />
          {i.invocation && <p dir="auto" className="js-up mt-4 text-xl text-[var(--t-gold)]" style={{ fontFamily: "var(--font-deva), serif" }}>{i.invocation.text}</p>}
          <p className={`js-up mt-5 ${label}`} style={{ animationDelay: ".4s" }}>{i.L.invited}</p>
          <h1 className={`js-up mt-3 font-normal leading-[0.92] ${compact ? "text-[clamp(56px,9vw,104px)]" : "text-[clamp(4rem,11vw,9.5rem)]"}`} style={{ ...italic, animationDelay: "1.1s", textShadow: "0 0 40px rgba(255,226,160,.25)" }}>
            <E path="profile.partner1">{i.a}</E>
            {i.b && <><span className="mx-3 text-[0.5em] text-[var(--t-gold)]" style={{ fontFamily: S.parisienne, fontStyle: "normal" }}>&</span><E path="profile.partner2">{i.b}</E></>}
          </h1>
          <p className="js-up mt-3 text-[2.2rem] leading-none text-[var(--t-gold)] md:text-[2.8rem]" style={{ fontFamily: S.parisienne, animationDelay: "1.4s" }}>{i.line}</p>
          <div className="js-up mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[12px] uppercase tracking-[0.24em]" style={{ animationDelay: "1.6s" }}>
            <span>{i.when}</span>
            {i.where && <><span className="text-[var(--t-accent)]">♪</span><E path={i.wherePath}>{i.where}</E></>}
          </div>
        </div>
        <Keys className="relative mt-10 block" style={{ width: "100%", height: compact ? 54 : 84 }} delay={1.4} />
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
          inviteClass: "text-[1.9rem] leading-[1.3] md:text-[2.7rem]",
          panel: "rounded-t-[2.5rem] border border-[var(--t-accent)]/45 bg-[var(--t-surface)]/70 px-7 pb-8 pt-10 md:px-10",
          btn: "inline-block rounded-full border border-[var(--t-accent)] px-7 py-3 text-[11px] uppercase tracking-[0.28em] text-[var(--t-gold)] transition hover:bg-[var(--t-accent)] hover:text-[var(--t-bg)]",
          photo: "rounded-t-[999px] border border-[var(--t-accent)]/50",
          galleryItem: "rounded-t-[999px]",
          rowLine: "border-[var(--t-accent)]/25",
          orn: <Flourish className="w-48" />,
          countdown: (d) => (
            <p className="flex flex-col items-center">
              <span className="text-6xl text-[var(--t-gold)]" style={italic}>{d}</span>
              <span className={`mt-2 ${label}`}>{i.L.days}</span>
            </p>
          ),
          head: (n, title) => (
            <div data-r className="mb-12 flex flex-col items-center text-center">
              <span className={label}>{set} {String(n).padStart(2, "0")}</span>
              <h2 className="mt-3 text-[2.6rem] leading-none md:text-[3.6rem]" style={italic}>{title}</h2>
              <Flourish className="mt-5 w-40" />
            </div>
          ),
        }}
      />

      <footer className="relative mt-6 overflow-hidden pt-12 text-center">
        <p className="text-5xl text-[var(--t-gold)] md:text-6xl" style={{ fontFamily: S.parisienne }}>{i.b ? `${i.a} & ${i.b}` : i.a}</p>
        {profile.blessing && <E as="p" path="profile.blessing" className="mx-auto mt-4 block max-w-xl px-6 text-lg text-[var(--t-muted)]">{profile.blessing}</E>}
        {credit && <div className="mt-8 px-6 text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
        <Keys className="mt-10 block" style={{ width: "100%", height: 48 }} delay={0} />
      </footer>
    </div>
  );
}
