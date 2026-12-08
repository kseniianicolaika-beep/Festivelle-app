"use client";
import { useId, useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, E, Grain, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../../world/_shared/kit";
import { S } from "../../world/_shared/fonts";
import { Fan, MD_CSS, MD_VARS, Seafront, Stars } from "./art";

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const i = siteInfo(profile, design);
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const label = "text-[11px] uppercase tracking-[0.34em] text-[var(--t-gold)]";
  const deco = { fontFamily: S.poiret, letterSpacing: "0.1em" } as const;

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion md-site relative overflow-hidden bg-[var(--t-bg)] text-[var(--t-ink)]`} style={{ ...wVars("mumbai-marine-drive", theme, design, MD_VARS), fontFamily: S.bMont }}>
      <WStyle />
      <style href="w-md" precedence="default">{MD_CSS}</style>

      <header className={`md-sky relative flex flex-col items-center overflow-hidden px-6 text-center ${compact ? "pb-[calc(min(30vw,300px)+2rem)] pt-12" : "min-h-[100svh] justify-center pb-[calc(min(38vw,46svh)+2rem)] pt-20"}`}>
        <Stars n={60} seed={9} />
        <div className="pointer-events-none absolute inset-4 border border-[var(--t-accent)]/50 md:inset-7" style={{ clipPath: "polygon(14px 0,calc(100% - 14px) 0,100% 14px,100% calc(100% - 14px),calc(100% - 14px) 100%,14px 100%,0 calc(100% - 14px),0 14px)" }} aria-hidden />
        <div className="pointer-events-none absolute inset-6 border border-[#8fd3c1]/30 md:inset-9" aria-hidden />
        <div className={`absolute inset-x-0 bottom-0 ${compact ? "h-[min(30vw,300px)]" : "h-[min(38vw,46svh)]"}`} style={{ WebkitMaskImage: "linear-gradient(180deg,transparent,#000 22%)", maskImage: "linear-gradient(180deg,transparent,#000 22%)" }}>
          <Seafront id={uid} className="h-full w-full" bulbs={52} />
        </div>
        {i.invocation && <p dir="auto" className="md-up relative mb-2 text-xl text-[var(--t-accent)]" style={{ fontFamily: "var(--font-deva), serif", animationDelay: ".3s" }}>{i.invocation.text}</p>}
        <Fan className="relative w-28" />
        <p className={`md-up relative mt-4 ${label}`} style={{ animationDelay: ".5s" }}>{i.L.invited}</p>
        <h1 className={`md-up relative mt-4 font-normal uppercase leading-[1.02] ${compact ? "text-[clamp(2.6rem,6.4vw,4.6rem)]" : "text-[clamp(3rem,8vw,7rem)]"}`} style={{ ...deco, animationDelay: ".7s", textShadow: "0 0 30px rgba(255,217,138,.25)" }}>
          <E path="profile.partner1">{i.a}</E>
          {i.pair && <span className="mx-[0.3em] align-middle text-[0.55em] normal-case tracking-normal text-[var(--t-accent)]" style={{ fontFamily: S.vibes }}>&amp;</span>}
          {i.pair && <E path="profile.partner2">{i.b}</E>}
        </h1>
        <p className="md-up relative mt-4 text-[12px] uppercase tracking-[0.32em] text-[var(--t-accent)]" style={{ animationDelay: ".9s" }}>{i.line}</p>
        <p className="md-up relative mt-5 text-2xl md:text-3xl" style={{ ...deco, animationDelay: "1s" }}>{i.when}</p>
        {i.where && <p className="md-up relative mt-1 text-[12px] uppercase tracking-[0.26em] text-[var(--t-muted)]" style={{ animationDelay: "1.1s" }}><E path={i.wherePath}>{i.where}</E>{profile.venue && profile.city ? ` · ${profile.city}` : ""}</p>}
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
          big: deco,
          label,
          inviteClass: "text-[1.8rem] leading-[1.4] md:text-[2.5rem]",
          panel: "border border-[var(--t-accent)]/45 bg-white/[0.03] p-7 shadow-[inset_0_0_0_6px_var(--t-bg),inset_0_0_0_7px_rgba(143,211,193,.3)] md:p-10",
          btn: "inline-block border border-[var(--t-gold)] px-7 py-3 text-[11px] uppercase tracking-[0.3em] text-[var(--t-gold)] transition hover:bg-[var(--t-gold)] hover:text-[var(--t-bg)]",
          photo: "border border-[var(--t-accent)] p-2 [&>*]:!inset-2",
          galleryItem: "border border-[var(--t-accent)]/50 p-1",
          rowLine: "border-[var(--t-accent)]/25",
          muted: "text-[var(--t-muted)]",
          orn: <Fan className="w-32" />,
          countdown: (d) => (
            <p className="flex flex-col items-center">
              <span className="text-6xl leading-none text-[var(--t-accent)]" style={deco}>{d}</span>
              <span className={`mt-2 ${label}`}>{i.L.days}</span>
            </p>
          ),
          head: (n, title) => (
            <div data-r className="mb-12 flex flex-col items-center text-center">
              <Fan className="w-24" />
              <h2 className="mt-4 text-[2.2rem] uppercase leading-none md:text-[3.2rem]" style={{ ...deco, letterSpacing: "0.14em" }}>{title}</h2>
            </div>
          ),
        }}
      />

      <footer className="relative mt-10 overflow-hidden pb-14 pt-16 text-center">
        <div className="absolute inset-x-0 bottom-0 h-56 opacity-80"><Seafront id={`${uid}f`} className="h-full w-full" bulbs={40} preserve="xMidYMax slice" /></div>
        <div className="relative px-6 pb-56">
          <Fan className="mx-auto w-24" />
          <p className="mt-4 text-3xl uppercase md:text-4xl" style={deco}>{i.pair ? `${i.a} & ${i.b}` : i.a}</p>
          <p className={`mt-3 ${label}`}>{i.when}{profile.city ? ` · ${profile.city}` : ""}</p>
          {profile.blessing && <E as="p" path="profile.blessing" className="mt-4 block text-lg text-[var(--t-muted)]">{profile.blessing}</E>}
          {credit && <div className="mt-8 text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
        </div>
      </footer>
      <Grain opacity={0.06} blend="overlay" />
    </div>
  );
}
