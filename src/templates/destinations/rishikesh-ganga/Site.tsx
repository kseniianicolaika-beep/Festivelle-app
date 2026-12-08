"use client";
import { useId, useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, E, Grain, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../../world/_shared/kit";
import { S } from "../../world/_shared/fonts";
import { DiyaRule, RG_CSS, RG_VARS, Valley } from "./art";

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const i = siteInfo(profile, design);
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const label = "text-[11px] uppercase tracking-[0.3em] text-[var(--t-accent)]";
  const disp = { fontFamily: S.corm, fontStyle: "italic", fontWeight: 400 } as const;

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion rg-site relative overflow-hidden bg-[var(--t-bg)] text-[var(--t-ink)]`} style={{ ...wVars("rishikesh-ganga", theme, design, RG_VARS), fontFamily: S.bTenor, fontVariantLigatures: "no-common-ligatures" }}>
      <WStyle />
      <style href="w-rg" precedence="default">{RG_CSS}</style>

      <header className={`relative overflow-hidden ${compact ? "h-[640px]" : "h-[100svh] min-h-[680px]"}`} style={{ background: "linear-gradient(180deg,#dbe3d6 0%,#e4eadf 40%,#e8ecdf 80%,var(--t-bg) 100%)" }}>
        <Valley id={uid} stretch={2} className="absolute inset-x-0 bottom-0 h-[60%] w-full" style={{ maskImage: "linear-gradient(180deg,#000 82%,transparent)", WebkitMaskImage: "linear-gradient(180deg,#000 82%,transparent)" }} />
        <div className="absolute inset-x-0 top-[8%] mx-auto flex w-[min(92%,44rem)] flex-col items-center text-center">
          {i.invocation && <p dir="auto" className="rg-up mb-2 text-xl text-[var(--t-accent)]" style={{ fontFamily: "var(--font-deva), serif", animationDelay: "1.2s" }}>{i.invocation.text}</p>}
          <p className={`rg-up ${label}`} style={{ animationDelay: "1.3s" }}>{i.L.invited}</p>
          <h1 className={`rg-up mt-3 font-normal leading-[0.98] ${compact ? "text-[64px]" : "text-[clamp(3.6rem,9vw,7rem)]"}`} style={{ ...disp, animationDelay: "1.5s" }}>
            <E path="profile.partner1">{i.a}</E>
            {i.pair && (
              <>
                <span className="mx-3 text-[0.55em] text-[var(--t-accent)]" style={{ fontFamily: S.parisienne, fontStyle: "normal" }}>&amp;</span>
                <E path="profile.partner2">{i.b}</E>
              </>
            )}
          </h1>
          <p className="rg-up mt-3 text-[12px] uppercase tracking-[0.26em] text-[var(--t-muted)]" style={{ animationDelay: "1.7s" }}>{i.line}</p>
          <p className="rg-up mt-4 text-2xl md:text-3xl" style={{ ...disp, animationDelay: "1.85s" }}>{i.when}</p>
          {i.where && <E as="p" path={i.wherePath} className="rg-up mt-1 block text-[12px] uppercase tracking-[0.24em] text-[var(--t-ink)]/75">{[profile.venue, profile.city].filter(Boolean).join(" · ")}</E>}
        </div>
      </header>

      <Chapters
        profile={profile}
        design={design}
        heroUrl={heroUrl}
        calendarUrl={calendarUrl}
        rsvp={children}
        compact={compact}
        className="relative mx-auto max-w-4xl px-6 md:px-10"
        skin={{
          center: true,
          big: disp,
          label,
          inviteClass: "text-[1.9rem] leading-[1.35] md:text-[2.7rem]",
          panel: "rounded-2xl border border-[#86a086]/40 bg-[var(--t-surface)] p-7 md:p-10",
          btn: "inline-block rounded-full border border-[var(--t-accent)] px-7 py-3 text-[11px] uppercase tracking-[0.26em] text-[var(--t-accent)] transition hover:bg-[var(--t-accent)] hover:text-white",
          photo: "rounded-[2rem]",
          galleryItem: "rounded-2xl",
          rowLine: "border-[#86a086]/35",
          orn: <DiyaRule id={`${uid}i`} className="w-44" />,
          countdown: (d) => (
            <p className="flex flex-col items-center">
              <span className="text-6xl leading-none text-[var(--t-accent)]" style={disp}>{d}</span>
              <span className={`mt-2 ${label}`}>{i.L.days}</span>
            </p>
          ),
          head: (n, title) => (
            <div data-r className="mb-12 flex flex-col items-center text-center">
              <span className={label}>{String(n).padStart(2, "0")}</span>
              <h2 className="mt-2 text-[2.6rem] leading-none md:text-[3.6rem]" style={disp}>{title}</h2>
              <DiyaRule id={`${uid}h${n}`} className="mt-4 w-36" />
            </div>
          ),
        }}
      />

      <footer className="relative mt-10 overflow-hidden pt-10 text-center">
        <p className="relative text-4xl md:text-5xl" style={disp}>{i.pair ? `${i.a} & ${i.b}` : i.a}</p>
        <p className={`relative mt-3 ${label}`}>{i.when}</p>
        {profile.blessing && <E as="p" path="profile.blessing" className="relative mt-4 block text-lg italic text-[var(--t-muted)]">{profile.blessing}</E>}
        {credit && <div className="relative mt-6 text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
        <div className="relative mt-8 h-40 overflow-hidden">
          <Valley id={`${uid}f`} stretch={2} diyas={false} className="absolute inset-0 h-full w-full" preserve="xMidYMin slice" />
        </div>
      </footer>
      <Grain opacity={0.06} />
    </div>
  );
}
