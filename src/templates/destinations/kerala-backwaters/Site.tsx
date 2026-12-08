"use client";
import { useId, useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, E, Grain, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../../world/_shared/kit";
import { S } from "../../world/_shared/fonts";
import { Backwater, KB_CSS, KB_VARS, KRule, Kasavu } from "./art";

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const i = siteInfo(profile, design);
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const label = "text-[11px] uppercase tracking-[0.32em] text-[var(--t-accent)]";
  const disp = { fontFamily: S.cormG, fontWeight: 500 } as const;

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion kb-site kb-paper relative overflow-hidden text-[var(--t-ink)]`} style={{ ...wVars("kerala-backwaters", theme, design, KB_VARS), fontFamily: S.bTenor }}>
      <WStyle />
      <style href="w-kb" precedence="default">{KB_CSS}</style>
      <Grain opacity={0.06} blend="multiply" />

      <header className={`relative flex flex-col items-center px-6 text-center ${compact ? "pb-14 pt-10" : "min-h-[100svh] justify-center pb-16 pt-12"}`}>
        <Kasavu u="px" k={compact ? 2.4 : 3.4} />
        <div className={`kb-scene relative aspect-[2/1] w-[calc(100%-2rem)] overflow-hidden ${compact ? "max-w-[700px]" : "max-w-[min(1000px,110svh)]"}`}>
          <Backwater id={uid} className="h-full w-full" />
        </div>
        {i.invocation && <p dir="auto" className="kb-up relative mt-2 text-xl text-[var(--t-accent)]" style={{ fontFamily: "var(--font-deva), serif", animationDelay: ".9s" }}>{i.invocation.text}</p>}
        <p className={`kb-up relative mt-2 ${label}`} style={{ animationDelay: "1s" }}>{i.L.invited}</p>
        <h1 className={`kb-up relative mt-4 font-normal leading-[0.95] tracking-[0.03em] ${compact ? "text-[clamp(2.6rem,6vw,4.4rem)]" : "text-[clamp(3rem,7vw,6rem)]"}`} style={{ ...disp, animationDelay: "1.15s" }}>
          <E path="profile.partner1">{i.a}</E>
          {i.pair && <span className="mx-3 text-[0.6em] text-[var(--t-gold)]" style={{ fontFamily: S.parisienne }}>&amp;</span>}
          {i.pair && <E path="profile.partner2">{i.b}</E>}
        </h1>
        <p className="kb-up relative mt-3 text-xl italic text-[var(--t-muted)]" style={{ fontFamily: S.cormG, animationDelay: "1.3s" }}>{i.line}</p>
        <KRule className="kb-up relative mt-5 w-48" style={{ animationDelay: "1.4s" }} />
        <p className="kb-up relative mt-5 text-2xl" style={{ ...disp, animationDelay: "1.5s" }}>{i.when}</p>
        {i.where && <p className="kb-up relative mt-1 text-[12px] uppercase tracking-[0.26em]" style={{ animationDelay: "1.6s" }}><E path={i.wherePath}>{i.where}</E>{profile.venue && profile.city ? ` · ${profile.city}` : ""}</p>}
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
          big: disp,
          label,
          inviteClass: "text-[2rem] italic leading-[1.3] md:text-[2.8rem]",
          panel: "border-2 border-[var(--t-gold)] bg-[var(--t-surface)] p-7 shadow-[inset_0_0_0_5px_var(--t-surface),inset_0_0_0_6px_#8a2f2b] md:p-10",
          btn: "inline-block border border-[var(--t-accent)] px-7 py-3 text-[11px] uppercase tracking-[0.28em] text-[var(--t-accent)] transition hover:bg-[var(--t-accent)] hover:text-[var(--t-bg)]",
          photo: "border-[6px] border-[var(--t-gold)] shadow-[inset_0_0_0_2px_#8a2f2b]",
          galleryItem: "border-4 border-[var(--t-gold)]",
          rowLine: "border-[var(--t-gold)]/45",
          orn: <KRule className="w-44" />,
          countdown: (d) => (
            <p className="flex flex-col items-center">
              <span className="text-6xl leading-none text-[var(--t-accent)]" style={disp}>{d}</span>
              <span className={`mt-2 ${label}`}>{i.L.days}</span>
            </p>
          ),
          head: (n, title) => (
            <div data-r className="mb-12 flex flex-col items-center text-center">
              <h2 className="text-[2.6rem] italic leading-none md:text-[3.6rem]" style={{ fontFamily: S.cormG }}>{title}</h2>
              <KRule className="mt-5 w-40" />
            </div>
          ),
        }}
      />

      <footer className="relative mt-8 px-6 pb-16 pt-14 text-center">
        <Kasavu u="px" k={2} />
        <p className="relative text-4xl md:text-5xl" style={disp}>{i.pair ? `${i.a} & ${i.b}` : i.a}</p>
        <p className={`relative mt-3 ${label}`}>{i.when}{profile.city ? ` · ${profile.city}` : ""}</p>
        {profile.blessing && <E as="p" path="profile.blessing" className="relative mt-4 block text-lg italic text-[var(--t-muted)]">{profile.blessing}</E>}
        {credit && <div className="relative mt-8 text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
      </footer>
    </div>
  );
}
