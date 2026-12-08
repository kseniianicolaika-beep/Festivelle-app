"use client";
import { useId, useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, E, Grain, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../_shared/kit";
import { S } from "../_shared/fonts";
import { Chart, FloatBalloon, LE, LE_CSS, LE_VARS, MiniCompass } from "./art";

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const i = siteInfo(profile, design);
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const ru = profile.language === "ru";
  const label = "text-[12px] font-extrabold uppercase tracking-[0.22em] text-[var(--t-muted)]";
  const rubik = { fontFamily: S.rubik } as const;
  const hand = { fontFamily: S.caveat } as const;
  const stamp = { ...rubik, fontWeight: 800, textShadow: `3px 3px 0 ${LE.ink}` } as const;
  const leg = ru ? "Этап" : "Leg";

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion le-site le-chart relative overflow-hidden text-[var(--t-ink)]`} style={{ ...wVars("little-explorers", theme, design, LE_VARS), fontFamily: S.bNunito }}>
      <WStyle />
      <style href="w-le" precedence="default">{LE_CSS}</style>
      <Grain opacity={0.12} />

      <header className={`relative overflow-hidden px-6 ${compact ? "py-12" : "flex min-h-[100svh] flex-col justify-center py-16"}`}>
        <div className={`relative mx-auto grid w-full max-w-6xl items-center gap-10 md:px-6 ${compact ? "md:grid-cols-[1.05fr_1fr]" : "md:grid-cols-[1.05fr_1fr]"}`}>
          <div className="relative order-2 text-center md:order-1 md:text-left">
            {i.invocation && <p dir="auto" className="le-up mb-2 text-xl text-[var(--t-accent)]" style={{ fontFamily: "var(--font-deva), serif" }}>{i.invocation.text}</p>}
            <p className="le-up text-3xl font-bold text-[#2f7f7a] md:text-4xl" style={{ ...hand, animationDelay: ".5s" }}>{i.L.invited}</p>
            <h1 className={`le-up mt-1 uppercase leading-[0.9] text-[var(--t-accent)] ${compact ? "text-[clamp(64px,10vw,132px)]" : "text-[clamp(4rem,10vw,8.5rem)]"}`} style={{ ...stamp, animationDelay: ".7s" }}>
              <E path="profile.partner1">{i.a}</E>
            </h1>
            <p className="le-up mt-2 text-4xl font-bold md:text-5xl" style={{ ...hand, animationDelay: ".9s" }}>{i.line}</p>
            {/* expedition ticket */}
            <div className="le-up relative mt-7 inline-grid grid-cols-[auto_1fr] items-center gap-4 rounded-xl border-2 border-dashed border-[var(--t-ink)]/50 bg-[var(--t-surface)] px-5 py-4 text-left shadow-[0_12px_26px_-18px_rgba(59,47,36,.7)]" style={{ animationDelay: "1.1s" }}>
              <MiniCompass className="w-14" />
              <div>
                <p className={label}>{ru ? "Экспедиция" : "Expedition"}{profile.age ? ` № ${profile.age}` : ""}</p>
                <p className="text-xl font-extrabold">{i.when}</p>
                {i.where && <E as="p" path={i.wherePath} className="block font-bold text-[var(--t-muted)]">{i.where}</E>}
                {profile.venue && profile.city && <p className="text-sm font-semibold text-[var(--t-muted)]">{profile.city}</p>}
              </div>
            </div>
          </div>
          <div className="relative order-1 md:order-2">
            <Chart id={uid} className="relative w-full drop-shadow-[0_18px_22px_rgba(59,47,36,.18)]" />
            <FloatBalloon className="left-[60%] top-[-8%] w-[18%]" delay={0.3} />
            <FloatBalloon className="left-[36%] top-[2%] w-[11%]" a={LE.teal} b={LE.cream} delay={0.6} bobDelay={1.2} />
            <FloatBalloon className="left-[84%] top-[26%] w-[10%]" a={LE.mustard} b={LE.coral} delay={0.9} bobDelay={2.1} />
          </div>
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
          big: { ...rubik, fontWeight: 700 },
          label,
          inviteClass: "text-[1.7rem] leading-[1.35] md:text-[2.3rem]",
          panel: "rounded-2xl border-2 border-dashed border-[var(--t-ink)]/45 bg-[var(--t-surface)] p-7 shadow-[0_14px_30px_-22px_rgba(59,47,36,.7)] md:p-9",
          btn: "inline-block rounded-full border-2 border-[var(--t-ink)] bg-[var(--t-accent)] px-7 py-3 text-sm font-extrabold uppercase tracking-[0.14em] text-[var(--t-surface)] shadow-[3px_3px_0_var(--t-ink)] transition hover:translate-y-[2px] hover:shadow-[1px_1px_0_var(--t-ink)]",
          photo: "rounded-2xl border-[6px] border-[var(--t-surface)] shadow-[0_18px_34px_-20px_rgba(59,47,36,.8)] rotate-[1.5deg]",
          galleryItem: "rounded-xl border-4 border-[var(--t-surface)] shadow-md",
          rowLine: "border-dashed border-[var(--t-ink)]/30",
          orn: <MiniCompass className="w-16" />,
          countdown: (d) => <p className="flex flex-col items-center"><span className="text-6xl leading-none text-[var(--t-accent)]" style={stamp}>{d}</span><span className="mt-2 text-2xl font-bold" style={hand}>{i.L.days}</span></p>,
          head: (n, title) => (
            <div data-r className="mb-10 flex flex-col items-center text-center">
              <span className="text-2xl font-bold text-[#2f7f7a]" style={hand}>{leg} {n}</span>
              <h2 className="mt-1 text-[2.4rem] uppercase leading-none text-[var(--t-accent)] md:text-[3.4rem]" style={stamp}>{title}</h2>
              <svg viewBox="0 0 200 14" className="mt-4 w-40" aria-hidden><path d="M4 8 C 40 0 70 14 100 7 S 160 2 186 8" fill="none" stroke="var(--t-ink)" strokeWidth="2" strokeDasharray="6 6" strokeLinecap="round" /><path d="M188 3 L198 8 L188 13" fill="none" stroke="var(--t-accent)" strokeWidth="2.5" strokeLinecap="round" /></svg>
            </div>
          ),
        }}
      />

      <footer className="relative mt-6 flex flex-col items-center px-6 pb-14 pt-10 text-center">
        <MiniCompass className="w-20" />
        <p className="mt-4 text-5xl uppercase text-[var(--t-accent)]" style={stamp}>{i.a}</p>
        <p className="mt-1 text-3xl font-bold" style={hand}>{i.L.see}</p>
        {profile.blessing && <E as="p" path="profile.blessing" className="mt-3 block text-lg font-semibold text-[var(--t-muted)]">{profile.blessing}</E>}
        {credit && <div className="mt-8 text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
      </footer>
    </div>
  );
}
