"use client";
import { useId, useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, E, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../_shared/kit";
import { S } from "../_shared/fonts";
import { fit } from "../_shared/words";
import { AA_CSS, AA_VARS, Flecks, StarRule, Trophy } from "./art";

const roman = (n: number) => ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][n] ?? String(n);

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const i = siteInfo(profile, design);
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const caps = "text-[11px] uppercase tracking-[0.3em]";
  const cinzel = { fontFamily: S.cinzel, fontWeight: 600, letterSpacing: "0.04em" } as const;
  const k = fit(i.a, 10, 0.5);

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion aa-site relative overflow-hidden bg-[var(--t-bg)] text-[var(--t-ink)]`} style={{ ...wVars("annual-awards", theme, design, AA_VARS), fontFamily: S.bMont }}>
      <WStyle />
      <style href="w-aa" precedence="default">{AA_CSS}</style>

      <header className={`aa-bg relative flex flex-col items-center justify-center overflow-hidden px-6 text-center ${compact ? "pb-12 pt-10" : "min-h-[100svh] py-20"}`}>
        <div className="aa-beam aa-beam-l" style={{ width: "50%" }} />
        <div className="aa-beam aa-beam-r" style={{ width: "50%" }} />
        <Flecks n={24} />
        <Trophy id={uid} className={`relative ${compact ? "w-44" : "w-56 md:w-72"}`} />
        <p className={`aa-up relative mt-4 ${caps} text-[var(--t-accent)]`} style={{ animationDelay: "1.4s" }}>{i.L.invited}</p>
        <h1 className="aa-up aa-foil relative mt-4 max-w-5xl leading-[1.05]" style={{ ...cinzel, fontSize: compact ? `clamp(30px, ${(5.4 * k).toFixed(2)}vw, ${Math.round(76 * k)}px)` : `clamp(2.4rem, ${(6.6 * k).toFixed(2)}vw, ${(6.8 * k).toFixed(2)}rem)`, animationDelay: "1.55s" }}>
          <E path="profile.partner1">{i.a}</E>
        </h1>
        <p className={`aa-up relative mt-4 ${caps} tracking-[0.22em] text-[var(--t-ink)]/85`} style={{ animationDelay: "1.7s" }}>{i.line}</p>
        <StarRule className="aa-up relative mt-6 w-56" style={{ animationDelay: "1.8s" }} />
        <div className={`aa-up relative mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 ${caps} tracking-[0.22em] text-[var(--t-gold)]`} style={{ animationDelay: "1.9s" }}>
          <span>{i.when}</span>
          {i.where && <><span className="text-[var(--t-accent)]">✦</span><E path={i.wherePath}>{i.where}</E></>}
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
          big: cinzel,
          label: `${caps} text-[var(--t-accent)]`,
          inviteClass: "text-[1.6rem] leading-[1.4] md:text-[2.3rem]",
          panel: "border border-[var(--t-accent)]/40 bg-[var(--t-surface)] p-7 md:p-10",
          btn: `inline-block border border-[var(--t-accent)] px-7 py-3 ${caps} text-[var(--t-gold)] transition hover:bg-[var(--t-accent)] hover:text-[var(--t-bg)]`,
          photo: "border border-[var(--t-accent)]/50",
          galleryItem: "border border-[var(--t-accent)]/30",
          rowLine: "border-[var(--t-accent)]/25",
          orn: <StarRule className="w-48" />,
          countdown: (d) => (
            <p className="flex flex-col items-center">
              <span className="aa-foil text-6xl leading-none" style={cinzel}>{d}</span>
              <span className={`mt-3 ${caps} text-[var(--t-accent)]`}>{i.L.days}</span>
            </p>
          ),
          head: (n, title) => (
            <div data-r className="mb-12 flex flex-col items-center text-center">
              <span className={`${caps} text-[var(--t-accent)]`}>{roman(n)}</span>
              <h2 className="aa-foil mt-3 text-[2.2rem] leading-tight md:text-[3.2rem]" style={cinzel}>{title}</h2>
              <StarRule className="mt-4 w-40" />
            </div>
          ),
        }}
      />

      <footer className="relative mt-6 flex flex-col items-center px-6 pb-14 pt-12 text-center">
        <StarRule className="w-56" />
        <p className="aa-foil mt-6 text-3xl md:text-4xl" style={cinzel}>{i.a}</p>
        {profile.blessing && <E as="p" path="profile.blessing" className="mt-4 block text-lg text-[var(--t-muted)]">{profile.blessing}</E>}
        {credit && <div className="mt-8 text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
      </footer>
    </div>
  );
}
