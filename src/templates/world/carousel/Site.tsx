"use client";
import { useId, useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, E, Grain, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../_shared/kit";
import { S } from "../_shared/fonts";
import { Carousel, CR_CSS, CR_VARS, Flourish, Valance } from "./art";

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const i = siteInfo(profile, design);
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const label = "text-[11px] uppercase tracking-[0.3em] text-[var(--t-accent)]";
  const prata = { fontFamily: S.prata } as const;
  const ital = { fontFamily: S.playfair, fontStyle: "italic" } as const;
  const ru = profile.language === "ru";

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion cr-site cr-paper relative overflow-hidden text-[var(--t-ink)]`} style={{ ...wVars("carousel", theme, design, CR_VARS), fontFamily: S.bTenor }}>
      <WStyle />
      <style href="w-cr" precedence="default">{CR_CSS}</style>
      <Grain opacity={0.07} />

      <header className={`relative overflow-hidden ${compact ? "pb-14" : "flex min-h-[100svh] flex-col pb-16"}`}>
        <div className="relative z-10"><Valance id={uid} bulbs={compact ? 22 : 30} stripe="34px" h="30px" bulb="11px" delay={0.7} /></div>
        <div className={`relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 px-6 pt-10 md:grid-cols-[1fr_1.05fr] md:px-10`}>
          <div className="text-center md:text-left">
            {i.invocation && <p dir="auto" className="cr-up mb-3 text-xl text-[var(--t-accent)]" style={{ fontFamily: "var(--font-deva), serif", animationDelay: "1.1s" }}>{i.invocation.text}</p>}
            <p className={`cr-up ${label}`} style={{ animationDelay: "1.2s" }}>{i.L.invited}</p>
            <h1 className={`cr-up mt-3 leading-[0.98] ${compact ? "text-[clamp(56px,8vw,104px)]" : "text-[clamp(4rem,9vw,8rem)]"}`} style={{ ...prata, animationDelay: "1.35s" }}>
              <E path="profile.partner1">{i.a}</E>
            </h1>
            <p className="cr-up mt-3 text-3xl text-[var(--t-accent)] md:text-4xl" style={{ ...ital, animationDelay: "1.5s" }}>{i.line}</p>
            <Flourish className="cr-up mx-auto mt-6 w-52 md:mx-0" style={{ animationDelay: "1.6s" }} />
            {/* fair ticket */}
            <div className="cr-up mx-auto mt-6 inline-flex flex-col items-center border-2 border-[var(--t-gold)] bg-[var(--t-surface)] px-7 py-4 shadow-[0_14px_30px_-20px_rgba(61,42,46,.6)] md:mx-0" style={{ animationDelay: "1.75s", outline: "1px solid var(--t-gold)", outlineOffset: "4px" }}>
              <span className={label}>{ru ? "Билет на карусель" : "Admit one · ride all day"}</span>
              <span className="mt-1 text-2xl" style={prata}>{i.when}</span>
              {i.where && <E as="span" path={i.wherePath} className="mt-0.5 text-sm uppercase tracking-[0.16em] text-[var(--t-muted)]">{[profile.venue, profile.city].filter(Boolean).join(" · ") || i.where}</E>}
            </div>
          </div>
          <Carousel id={uid} className="mx-auto w-full max-w-[560px] drop-shadow-[0_24px_30px_rgba(61,42,46,.18)]" />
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
          label,
          inviteClass: "text-[1.9rem] leading-[1.35] md:text-[2.7rem]",
          panel: "border-2 border-[var(--t-gold)] bg-[var(--t-surface)] p-7 [outline:1px_solid_var(--t-gold)] [outline-offset:-8px] md:p-10",
          btn: "inline-block rounded-full border-2 border-[var(--t-accent)] bg-[var(--t-accent)] px-7 py-3 text-[11px] uppercase tracking-[0.26em] text-[#fffaf0] transition hover:bg-transparent hover:text-[var(--t-accent)]",
          photo: "rounded-t-[999px] border-[6px] border-[var(--t-surface)] shadow-[0_0_0_2px_var(--t-gold),0_20px_40px_-24px_rgba(61,42,46,.7)]",
          galleryItem: "border-4 border-[var(--t-surface)] shadow-[0_0_0_1px_var(--t-gold)]",
          rowLine: "border-[var(--t-gold)]/40",
          orn: <Flourish className="w-56" />,
          countdown: (d) => <p className="flex flex-col items-center"><span className="text-6xl leading-none text-[var(--t-accent)]" style={prata}>{d}</span><span className={`mt-2 ${label}`}>{i.L.days}</span></p>,
          head: (n, title) => (
            <div data-r className="mb-12 flex flex-col items-center text-center">
              <span className="cr-stripes block h-2 w-16 rounded-full" />
              <h2 className="mt-4 text-[2.4rem] leading-none md:text-[3.4rem]" style={prata}>{title}</h2>
              <Flourish className="mt-4 w-44" />
            </div>
          ),
        }}
      />

      <footer className="relative mt-8 flex flex-col items-center px-6 pb-0 pt-10 text-center">
        <Flourish className="w-56" />
        <p className="mt-4 text-5xl md:text-6xl" style={prata}>{i.a}</p>
        <p className="mt-2 text-2xl text-[var(--t-accent)]" style={ital}>{i.L.see}</p>
        {profile.blessing && <E as="p" path="profile.blessing" className="mt-3 block text-lg text-[var(--t-muted)]">{profile.blessing}</E>}
        {credit && <div className="mt-8 text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
        <div className="cr-stripes mt-10 h-6 w-[100vw] border-t-4 border-[var(--t-gold)]" />
      </footer>
    </div>
  );
}
