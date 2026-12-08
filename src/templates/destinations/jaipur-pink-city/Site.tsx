"use client";
import { useId, useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, Countdown, E, Grain, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../../world/_shared/kit";
import { S } from "../../world/_shared/fonts";
import { ArchBody, ArchCrown, Bloom, Facade, JP_CSS, JP_VARS, Lari, Toran } from "./art";

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const i = siteInfo(profile, design);
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const label = "text-[11px] uppercase tracking-[0.3em] text-[var(--t-accent)]";
  const disp = { fontFamily: S.rozha } as const;

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion jp-site relative overflow-hidden bg-[var(--t-bg)] text-[var(--t-ink)]`} style={{ ...wVars("jaipur-pink-city", theme, design, JP_VARS), fontFamily: S.bCorm }}>
      <WStyle />
      <style href="w-jp" precedence="default">{JP_CSS}</style>

      <header className={`jp-sand relative overflow-hidden px-5 ${compact ? "pt-20" : "flex min-h-[100svh] flex-col justify-end pt-28"}`}>
        <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
          <Facade id={`${uid}f`} y0={60} x1={1600} y1={1000} bw={58} />
        </svg>
        <Grain opacity={0.06} blend="multiply" />
        <svg viewBox="0 0 1600 70" preserveAspectRatio="xMidYMin slice" className="absolute inset-x-0 top-0 h-[70px] w-full" aria-hidden>
          <g className="jp-toran"><Toran w={1600} swags={9} sag={26} r={8} /></g>
        </svg>
        <svg viewBox="0 0 30 300" className="absolute left-2 top-0 h-[300px] w-[30px]" aria-hidden><g className="jp-lari"><Lari x={15} y={6} n={15} r={7} /></g></svg>
        <svg viewBox="0 0 30 300" className="absolute right-2 top-0 h-[300px] w-[30px]" aria-hidden><g className="jp-lari"><Lari x={15} y={6} n={15} r={7} /></g></svg>

        <div className="jp-arch relative mx-auto w-full max-w-[560px]">
          <ArchCrown id={uid} />
          <ArchBody>
            <div className="pt-5 flex flex-col items-center text-center">
              {i.invocation && <p dir="auto" className="jp-up mb-3 text-xl text-[var(--t-gold)]" style={{ fontFamily: "var(--font-deva), serif", animationDelay: ".8s" }}>{i.invocation.text}</p>}
              <p className={`jp-up ${label}`} style={{ animationDelay: ".9s" }}>{i.L.invited}</p>
              <h1 className="jp-up mt-4 font-normal leading-[0.95] text-[var(--t-accent)]" style={{ ...disp, animationDelay: "1s", fontSize: compact ? "clamp(2.6rem,7vw,4.2rem)" : "clamp(2.8rem,8vw,5.2rem)" }}>
                <E path="profile.partner1" className="block">{i.a}</E>
                {i.pair && <span className="block py-1 text-[0.5em] text-[var(--t-gold)]" style={{ fontFamily: S.vibes }}>&amp;</span>}
                {i.pair && <E path="profile.partner2" className="block">{i.b}</E>}
              </h1>
              <p className="jp-up mt-4 text-[12px] uppercase tracking-[0.26em] text-[var(--t-muted)]" style={{ animationDelay: "1.15s" }}>{i.line}</p>
              <Bloom className="jp-up mt-5 w-36" style={{ animationDelay: "1.25s" }} />
              <p className="jp-up mt-4 text-2xl italic" style={{ animationDelay: "1.35s" }}>{i.when}</p>
              {i.where && <E as="p" path={i.wherePath} className="jp-up mt-1 block text-[12px] uppercase tracking-[0.24em]">{i.where}</E>}
              {profile.venue && profile.city && <p className="jp-up text-[12px] uppercase tracking-[0.24em] text-[var(--t-muted)]">{profile.city}</p>}
            </div>
          </ArchBody>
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
        override={{
          invitation: (
            <section className="py-16 text-center md:py-24">
              <E as="p" multiline path="profile.inviteLine" className="mx-auto block max-w-3xl text-[2rem] italic leading-[1.3] md:text-[2.8rem]" style={{ fontFamily: S.cormG }}>{i.invite}</E>
              <div data-r className="mt-10 flex justify-center"><Bloom className="w-40" /></div>
              {!compact && <Countdown date={profile.date}>{(d) => <p data-r className="mt-10 flex flex-col items-center"><span className="text-6xl leading-none text-[var(--t-accent)]" style={disp}>{d}</span><span className={`mt-2 ${label}`}>{i.L.days}</span></p>}</Countdown>}
            </section>
          ),
        }}
        skin={{
          center: true,
          big: disp,
          label,
          inviteClass: "text-[1.9rem] italic leading-[1.35] md:text-[2.6rem]",
          panel: "rounded-t-[7rem] border border-[var(--t-accent)]/35 bg-[var(--t-surface)] px-6 pb-8 pt-14 shadow-[0_20px_40px_-30px_rgba(110,36,51,.5)] md:px-10",
          btn: "inline-block rounded-full border border-[var(--t-accent)] px-7 py-3 text-[11px] uppercase tracking-[0.26em] text-[var(--t-accent)] transition hover:bg-[var(--t-accent)] hover:text-[var(--t-bg)]",
          photo: "rounded-t-full border-[6px] border-[var(--t-accent)]",
          galleryItem: "rounded-t-[50%] border-4 border-[var(--t-accent)]/80",
          rowLine: "border-[var(--t-accent)]/25",
          orn: <Bloom className="w-40" />,
          countdown: (d) => (
            <p className="flex flex-col items-center">
              <span className="text-6xl leading-none text-[var(--t-accent)]" style={disp}>{d}</span>
              <span className={`mt-2 ${label}`}>{i.L.days}</span>
            </p>
          ),
          head: (n, title) => (
            <div data-r className="mb-12 flex flex-col items-center text-center">
              <Bloom className="w-28" />
              <h2 className="mt-4 text-[2.4rem] leading-none text-[var(--t-accent)] md:text-[3.4rem]" style={disp}>{title}</h2>
            </div>
          ),
        }}
      />

      <footer className="jp-sand relative mt-10 overflow-hidden px-6 pb-14 pt-24 text-center">
        <svg viewBox="0 0 1600 70" preserveAspectRatio="xMidYMin slice" className="absolute inset-x-0 top-0 h-[70px] w-full" aria-hidden><Toran w={1600} swags={9} sag={26} r={8} /></svg>
        <p className="relative text-4xl text-[var(--t-ink)] md:text-5xl" style={disp}>{i.pair ? `${i.a} & ${i.b}` : i.a}</p>
        <p className="relative mt-3 text-[12px] uppercase tracking-[0.3em]">{i.when}{profile.city ? ` · ${profile.city}` : ""}</p>
        {profile.blessing && <E as="p" path="profile.blessing" className="relative mt-4 block text-lg italic">{profile.blessing}</E>}
        {credit && <div className="relative mt-8 text-[11px] tracking-wide opacity-80">{credit}</div>}
      </footer>
    </div>
  );
}
