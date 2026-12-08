"use client";
import { useId, useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, E, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../_shared/kit";
import { S } from "../_shared/fonts";
import { Festoon, Parapet, RM_CSS, RM_VARS, Skyline } from "./art";

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const i = siteInfo(profile, design);
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const label = "text-[11px] font-semibold uppercase tracking-[0.26em]";
  const big = { fontFamily: S.brico, fontWeight: 800, letterSpacing: "-0.03em" } as const;

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion rm-site relative overflow-hidden bg-[var(--t-bg)] text-[var(--t-ink)]`} style={{ ...wVars("rooftop-mixer", theme, design, RM_VARS), fontFamily: S.bInter }}>
      <WStyle />
      <style href="w-rm" precedence="default">{RM_CSS}</style>

      <header className={`rm-sky relative overflow-hidden ${compact ? "h-[640px]" : "h-[100svh] min-h-[620px]"}`}>
        <div className="rm-sun absolute bottom-[14%] left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full" style={{ background: "radial-gradient(circle, #fff1c9 0%, #ffc07a 40%, rgba(255,160,100,0) 70%)" }} />
        <div className="rm-dusk absolute inset-0" />
        <Festoon id={uid} className="absolute inset-x-0 top-0 h-[34%] w-full" sag={70} n={17} delay={1.3} />
        <Festoon id={`${uid}b`} className="absolute inset-x-0 top-[2%] h-[26%] w-full opacity-70" sag={40} y0={2} y1={34} n={14} delay={1.9} />
        <div className="relative z-10 flex flex-col items-center px-6 pt-[19%] text-center md:pt-[11%]">
          <p className={`rm-up text-[var(--t-gold)] ${label}`} style={{ animationDelay: ".4s" }}>{i.L.invited}</p>
          <h1 className={`rm-up mt-3 leading-[0.92] ${compact ? "text-[clamp(44px,7vw,84px)]" : "text-[clamp(3.2rem,9vw,8rem)]"}`} style={{ ...big, animationDelay: ".6s", textShadow: "0 10px 40px rgba(30,10,50,.45)" }}>
            <E path="profile.partner1">{i.a}</E>
          </h1>
          <p className="rm-up mt-3 text-4xl text-[var(--t-gold)] md:text-5xl" style={{ fontFamily: S.caveat, animationDelay: ".8s" }}>{i.line}</p>
          <p className={`rm-up mt-5 ${label}`} style={{ animationDelay: "1s", textShadow: "0 2px 12px rgba(40,20,60,.6)" }}>{i.when}{i.where ? ` · ${i.where}` : ""}</p>
        </div>
        <Skyline className="absolute inset-x-0 bottom-0 h-[40%] w-full" lit={0.45} repeat={compact ? 3 : 4} />
        <Parapet className="absolute inset-x-0 bottom-0 h-6 w-full" />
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
          big,
          label: `${label} text-[var(--t-accent)]`,
          sec: "py-16 md:py-24",
          inviteClass: "text-[2rem] leading-[1.2] md:text-[3rem]",
          center: true,
          panel: "rounded-2xl border border-white/10 bg-white/[0.05] p-7 md:p-10",
          btn: "inline-block rounded-full bg-[var(--t-accent)] px-7 py-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#15122f] transition hover:bg-[var(--t-gold)]",
          photo: "rounded-2xl",
          galleryItem: "rounded-xl",
          rowLine: "border-white/12",
          countdown: (d) => (
            <p className="inline-flex items-baseline gap-3 rounded-full border border-white/15 px-6 py-3">
              <span className="text-4xl" style={big}>{d}</span>
              <span className={`${label} text-[var(--t-muted)]`}>{i.L.days}</span>
            </p>
          ),
          head: (n, title) => (
            <div data-r className="mb-10 flex flex-col items-center text-center">
              <span className="text-3xl text-[var(--t-gold)]" style={{ fontFamily: S.caveat }}>No. {n}</span>
              <h2 className="mt-1 text-[2.4rem] leading-none md:text-[3.6rem]" style={big}>{title}</h2>
            </div>
          ),
        }}
      />

      <footer className="relative mt-10 overflow-hidden">
        <div className="rm-sky relative h-56 opacity-90">
          <Skyline className="absolute inset-x-0 bottom-0 h-full w-full" lit={0.3} repeat={4} />
        </div>
        <div className="relative bg-[#100d26] px-6 pb-12 pt-8 text-center">
          <p className="text-3xl md:text-5xl" style={big}>{i.a}</p>
          <p className="mt-1 text-3xl text-[var(--t-gold)]" style={{ fontFamily: S.caveat }}>{i.line}</p>
          {profile.blessing && <E as="p" path="profile.blessing" className="mt-4 block text-lg text-[var(--t-muted)]">{profile.blessing}</E>}
          {credit && <div className="mt-8 text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
        </div>
      </footer>
    </div>
  );
}
