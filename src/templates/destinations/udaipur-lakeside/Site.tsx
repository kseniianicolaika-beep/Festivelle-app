"use client";
import { useId, useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, E, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../../world/_shared/kit";
import { S } from "../../world/_shared/fonts";
import { Bud, Jharokha, UL_CSS, UL_VARS } from "./art";

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const i = siteInfo(profile, design);
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const label = "text-[11px] uppercase tracking-[0.32em] [font-family:var(--ul-lab)]";
  const prata = { fontFamily: S.prata } as const;

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion ul-site ul-paper relative overflow-hidden text-[var(--t-ink)]`} style={{ ...wVars("udaipur-lakeside", theme, design, UL_VARS), fontFamily: S.bCorm, ["--ul-lab" as string]: S.bTenor }}>
      <WStyle />
      <style href="w-ul" precedence="default">{UL_CSS}</style>

      <header className={`relative mx-auto grid max-w-6xl items-center gap-8 px-6 md:grid-cols-[1fr_auto_1fr] md:px-10 ${compact ? "py-10" : "min-h-[100svh] py-14"}`}>
        <div className="pointer-events-none absolute inset-3 border border-[var(--t-accent)]/35 md:inset-5" aria-hidden />
        <div className="relative order-2 text-center md:order-1 md:text-right">
          {i.invocation && <p dir="auto" className="ul-up mb-3 text-xl text-[var(--t-gold)]" style={{ fontFamily: "var(--font-deva), serif" }}>{i.invocation.text}</p>}
          <p className={`ul-up text-[var(--t-accent)] ${label}`} style={{ animationDelay: ".6s" }}>{i.L.invited}</p>
          <h1 className={`ul-up mt-4 leading-[1.02] ${compact ? "text-[clamp(40px,4.6vw,64px)]" : "text-[clamp(3rem,5.4vw,5.4rem)]"}`} style={{ ...prata, animationDelay: ".9s" }}>
            <E path="profile.partner1" className="block">{i.a}</E>
            {i.pair && (
              <>
                <span className="block text-[0.6em] text-[var(--t-accent)]" style={{ fontFamily: S.vibes }}>&amp;</span>
                <E path="profile.partner2" className="block">{i.b}</E>
              </>
            )}
          </h1>
        </div>
        <Jharokha id={uid} className={`relative order-1 mx-auto md:order-2 ${compact ? "w-[280px]" : "w-[min(78vw,380px)]"}`} />
        <div className="relative order-3 text-center md:text-left">
          <p className={`ul-up text-[var(--t-muted)] ${label}`} style={{ animationDelay: "1.1s" }}>{i.line}</p>
          <Bud className="ul-up mx-auto mt-5 w-36 md:mx-0" style={{ animationDelay: "1.2s" }} />
          <p className="ul-up mt-5 text-3xl md:text-4xl" style={{ ...prata, animationDelay: "1.3s" }}>{i.date ? i.date.dayMonth : i.when}</p>
          {i.date && <p className={`ul-up mt-1 capitalize text-[var(--t-muted)] ${label}`} style={{ animationDelay: "1.35s" }}>{i.date.weekday} · {i.date.year}</p>}
          {i.where && <E as="p" path={i.wherePath} className="ul-up mt-4 block text-xl italic">{profile.venue || profile.city}</E>}
          {profile.venue && profile.city && <p className={`ul-up mt-1 text-[var(--t-muted)] ${label}`}>{profile.city}</p>}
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
          big: prata,
          label: `${label} text-[var(--t-accent)]`,
          sec: "py-16 md:py-24",
          inviteClass: "text-[1.9rem] leading-[1.35] md:text-[2.8rem] italic",
          panel: "border border-[var(--t-accent)]/30 bg-[var(--t-surface)]/85 p-7 md:p-10 [box-shadow:inset_0_0_0_6px_var(--t-surface),inset_0_0_0_7px_rgba(197,154,85,.45)]",
          btn: "inline-block border border-[var(--t-accent)] bg-[var(--t-accent)] px-7 py-3 text-[11px] uppercase tracking-[0.26em] text-white transition hover:bg-transparent hover:text-[var(--t-accent)]",
          photo: "rounded-t-[50%_38%] border-[6px] border-[var(--t-surface)] shadow-[0_0_0_1px_var(--t-accent)]",
          galleryItem: "rounded-t-[50%_30%]",
          rowLine: "border-[var(--t-accent)]/25",
          orn: <Bud className="w-44" />,
          countdown: (d) => (
            <p className="flex flex-col items-center">
              <span className="text-6xl leading-none text-[var(--t-accent)]" style={prata}>{d}</span>
              <span className={`mt-2 text-[var(--t-muted)] ${label}`}>{i.L.days}</span>
            </p>
          ),
          head: (_n, title) => (
            <div data-r className="mb-12 flex flex-col items-center text-center">
              <h2 className="text-[2.4rem] leading-tight md:text-[3.4rem]" style={prata}>{title}</h2>
              <Bud className="mt-4 w-40" />
            </div>
          ),
        }}
      />

      <footer className="relative mt-6 flex flex-col items-center px-6 pb-14 pt-10 text-center">
        <Jharokha id={`${uid}f`} className="w-28 opacity-90" />
        <p className="mt-6 text-4xl md:text-5xl" style={prata}>{i.pair ? `${i.a} & ${i.b}` : i.a}</p>
        <p className={`mt-3 text-[var(--t-muted)] ${label}`}>{i.when}{profile.city ? ` · ${profile.city}` : ""}</p>
        {profile.blessing && <E as="p" path="profile.blessing" className="mt-4 block text-xl italic text-[var(--t-muted)]">{profile.blessing}</E>}
        {credit && <div className="mt-8 text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
      </footer>
    </div>
  );
}
