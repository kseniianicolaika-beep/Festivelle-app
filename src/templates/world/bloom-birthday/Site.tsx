"use client";
import { useId, useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, E, Grain, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../_shared/kit";
import { S } from "../_shared/fonts";
import { BB_CSS, BB_VARS, Bloom, Corner, SprigRule, Tape } from "./art";

const KIND = ["cosmos", "pansy", "forget"] as const;

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const i = siteInfo(profile, design);
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const label = "text-[11px] uppercase tracking-[0.3em] text-[var(--t-muted)]";
  const corm = { fontFamily: S.corm } as const;
  const ru = profile.language === "ru";
  const specimen = ru ? "Образец" : "Specimen";

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion bb-site bb-paper relative overflow-hidden text-[var(--t-ink)]`} style={{ ...wVars("bloom-birthday", theme, design, BB_VARS), fontFamily: S.bCorm }}>
      <WStyle />
      <style href="w-bb" precedence="default">{BB_CSS}</style>
      <Grain opacity={0.09} />

      <header className={`relative flex flex-col items-center justify-center overflow-hidden px-6 text-center ${compact ? "min-h-[680px] py-24" : "min-h-[100svh] py-28"}`}>
        <svg viewBox="0 0 300 300" className={`pointer-events-none absolute left-0 top-0 ${compact ? "w-[min(46vw,380px)]" : "w-[min(52vw,520px)]"}`} aria-hidden><Corner id={`${uid}a`} w={300} h={300} /></svg>
        <svg viewBox="0 0 300 300" className={`pointer-events-none absolute bottom-0 right-0 ${compact ? "w-[min(46vw,380px)]" : "w-[min(52vw,520px)]"}`} aria-hidden><Corner id={`${uid}b`} w={300} h={300} flip delay={0.4} /></svg>
        {i.invocation && <p dir="auto" className="bb-up relative mb-3 text-xl text-[var(--t-accent)]" style={{ fontFamily: "var(--font-deva), serif", animationDelay: ".6s" }}>{i.invocation.text}</p>}
        <p className={`bb-up relative ${label}`} style={{ animationDelay: ".8s" }}>{i.L.invited}</p>
        <h1 className={`bb-ink relative mt-3 px-4 font-normal leading-[1.05] ${compact ? "text-[clamp(64px,10vw,120px)]" : "text-[clamp(4.5rem,12vw,10rem)]"}`} style={{ fontFamily: S.parisienne }}>
          <E path="profile.partner1">{i.a}</E>
          {i.b && <><span className="mx-3 text-[0.5em]" style={{ ...corm, fontStyle: "italic" }}>&amp;</span><E path="profile.partner2">{i.b}</E></>}
        </h1>
        <p className="bb-up relative mt-2 text-2xl italic text-[var(--t-accent)] md:text-3xl" style={{ ...corm, animationDelay: "1.5s" }}>{i.line}</p>
        <SprigRule className="bb-up relative mt-5 w-56" style={{ animationDelay: "1.6s" }} />
        {/* herbarium label */}
        <div className="bb-up relative mt-8 w-full max-w-sm border border-[var(--t-ink)]/25 bg-[var(--t-surface)] px-6 py-4 text-left shadow-[0_10px_30px_-18px_rgba(74,59,71,.5)]" style={{ animationDelay: "1.8s" }}>
          <svg viewBox="-40 -10 80 20" className="absolute -top-3 left-1/2 w-24 -translate-x-1/2" aria-hidden><Tape w={70} r={-3} /></svg>
          <p className={label}>{specimen}{profile.age ? ` № ${profile.age}` : ""} · {i.a}</p>
          <p className="mt-1 text-xl italic" style={corm}>{i.when}</p>
          {i.where && <E as="p" path={i.wherePath} className="block text-sm uppercase tracking-[0.18em]">{i.where}</E>}
          {profile.venue && profile.city && <p className="text-sm text-[var(--t-muted)]">{profile.city}</p>}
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
          big: { ...corm, fontStyle: "italic" },
          label,
          inviteClass: "text-[2rem] italic leading-[1.3] md:text-[2.9rem]",
          panel: "relative border border-[var(--t-ink)]/15 bg-[var(--t-surface)] p-7 shadow-[0_14px_34px_-22px_rgba(74,59,71,.45)] md:p-10",
          btn: "inline-block rounded-full border border-[var(--t-accent)] px-7 py-3 text-[11px] uppercase tracking-[0.26em] text-[var(--t-accent)] transition hover:bg-[var(--t-accent)] hover:text-[var(--t-bg)]",
          photo: "bg-[var(--t-surface)] p-3 shadow-[0_18px_40px_-24px_rgba(74,59,71,.6)] rotate-[-1.5deg] [&>*]:!inset-3",
          galleryItem: "bg-[var(--t-surface)] p-2 shadow-[0_10px_24px_-18px_rgba(74,59,71,.6)]",
          rowLine: "border-[var(--t-ink)]/15",
          orn: <SprigRule className="w-52" />,
          countdown: (d) => <p className="flex flex-col items-center"><span className="text-6xl leading-none text-[var(--t-accent)]" style={{ fontFamily: S.parisienne }}>{d}</span><span className={`mt-2 ${label}`}>{i.L.days}</span></p>,
          head: (n, title) => (
            <div data-r className="mb-12 flex flex-col items-center text-center">
              <Bloom kind={KIND[n % 3]} className="w-12" />
              <h2 className="mt-3 text-[2.8rem] leading-none md:text-[3.8rem]" style={{ fontFamily: S.parisienne }}>{title}</h2>
              <span className={`mt-3 ${label}`}>№ {String(n).padStart(2, "0")}</span>
            </div>
          ),
        }}
      />

      <footer className="relative mt-6 flex flex-col items-center px-6 pb-14 pt-10 text-center">
        <SprigRule className="w-56" />
        <p className="mt-4 text-5xl md:text-6xl" style={{ fontFamily: S.parisienne }}>{i.b ? `${i.a} & ${i.b}` : i.a}</p>
        {profile.blessing && <E as="p" path="profile.blessing" className="mt-3 block text-lg italic text-[var(--t-muted)]">{profile.blessing}</E>}
        {credit && <div className="mt-8 text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
      </footer>
    </div>
  );
}
