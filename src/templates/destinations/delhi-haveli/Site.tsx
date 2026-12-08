"use client";
import { useId, useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, E, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../../world/_shared/kit";
import { S } from "../../world/_shared/fonts";
import { Courtyard, DH_CSS, DH_VARS, Doors, Rosette, archPath } from "./art";

/** A small cusped-arch badge for section heads. */
function ArchMark({ n }: { n: number }) {
  const a = archPath(30, 58, 40, 54, 5, 0.9);
  return (
    <svg viewBox="0 0 60 60" className="h-14 w-14" aria-hidden>
      <path d={a.d} fill="none" stroke="var(--t-accent)" strokeWidth="1.4" />
      <text x="30" y="46" textAnchor="middle" fontSize="15" fill="var(--t-gold)" style={{ fontFamily: S.prata }}>{n}</text>
    </svg>
  );
}

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const i = siteInfo(profile, design);
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const label = "text-[11px] uppercase tracking-[0.3em] text-[var(--t-accent)]";
  const disp = { fontFamily: S.prata } as const;

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion dh-site relative overflow-hidden bg-[var(--t-bg)] text-[var(--t-ink)]`} style={{ ...wVars("delhi-haveli", theme, design, DH_VARS), fontFamily: S.bTenor, fontVariantLigatures: "no-common-ligatures" }}>
      <WStyle />
      <style href="w-dh" precedence="default">{DH_CSS}</style>

      <header className={`dh-stage relative overflow-hidden ${compact ? "h-[640px]" : "h-[100svh] min-h-[640px]"}`}>
        <Courtyard id={uid} className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-x-0 top-[17%] bottom-[19%] mx-auto flex w-[min(86%,30rem)] flex-col items-center justify-center text-center">
          {i.invocation && <p dir="auto" className="dh-up mb-3 text-xl text-[var(--t-gold)]" style={{ fontFamily: "var(--font-deva), serif", animationDelay: "1.8s" }}>{i.invocation.text}</p>}
          <p className={`dh-up ${label}`} style={{ animationDelay: "1.9s" }}>{i.L.invited}</p>
          <h1 className={`dh-up mt-4 font-normal leading-[1.02] ${compact ? "text-[56px]" : "text-[clamp(3.2rem,7vw,5.6rem)]"}`} style={{ ...disp, animationDelay: "2.1s" }}>
            <E path="profile.partner1" className="block">{i.a}</E>
            {i.pair && (
              <>
                <span className="block text-[0.6em] leading-[1.2] text-[var(--t-gold)]" style={{ fontFamily: S.parisienne }}>&amp;</span>
                <E path="profile.partner2" className="block">{i.b}</E>
              </>
            )}
          </h1>
          <p className="dh-up mt-4 text-[12px] uppercase tracking-[0.26em] text-[var(--t-ink)]/85" style={{ animationDelay: "2.3s" }}>{i.line}</p>
          <Rosette className="dh-up mt-5 w-48" style={{ animationDelay: "2.4s" }} />
          <p className="dh-up mt-4 text-xl text-[var(--t-gold)] md:text-2xl" style={{ ...disp, animationDelay: "2.5s" }}>{i.when}</p>
          {i.where && <E as="p" path={i.wherePath} className="dh-up mt-1 block text-[12px] uppercase tracking-[0.24em] text-[var(--t-ink)]/80">{i.where}</E>}
        </div>
        <Doors />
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
          inviteClass: "text-[1.8rem] leading-[1.35] md:text-[2.6rem] italic",
          panel: "border border-[var(--t-accent)]/45 bg-[var(--t-surface)]/80 p-7 md:p-10 rounded-t-[2.5rem]",
          btn: "inline-block border border-[var(--t-accent)] px-7 py-3 text-[11px] uppercase tracking-[0.28em] text-[var(--t-gold)] transition hover:bg-[var(--t-accent)] hover:text-[var(--t-bg)]",
          photo: "rounded-t-[999px] border border-[var(--t-accent)]/60",
          galleryItem: "rounded-t-[999px] border border-[var(--t-accent)]/40",
          rowLine: "border-[var(--t-accent)]/30",
          orn: <Rosette className="w-48" />,
          countdown: (d) => (
            <p className="flex flex-col items-center">
              <span className="text-6xl leading-none text-[var(--t-gold)]" style={disp}>{d}</span>
              <span className={`mt-2 ${label}`}>{i.L.days}</span>
            </p>
          ),
          head: (n, title) => (
            <div data-r className="mb-12 flex flex-col items-center text-center">
              <ArchMark n={n} />
              <h2 className="mt-3 text-[2.4rem] leading-none md:text-[3.4rem]" style={disp}>{title}</h2>
              <Rosette className="mt-5 w-40" />
            </div>
          ),
        }}
      />

      <footer className="relative mt-6 flex flex-col items-center px-6 pb-14 pt-12 text-center">
        <Rosette className="w-48" />
        <p className="mt-6 text-4xl md:text-5xl" style={disp}>{i.pair ? `${i.a} & ${i.b}` : i.a}</p>
        <p className={`mt-3 ${label}`}>{i.when}</p>
        {profile.blessing && <E as="p" path="profile.blessing" className="mt-4 block text-lg italic text-[var(--t-muted)]">{profile.blessing}</E>}
        {credit && <div className="mt-8 text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
      </footer>
    </div>
  );
}
