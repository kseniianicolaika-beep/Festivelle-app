"use client";
import { useId, useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, E, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../../world/_shared/kit";
import { S } from "../../world/_shared/fonts";
import { ArchView, GS_CSS, GS_VARS, Tile, TileBand } from "./art";

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const i = siteInfo(profile, design);
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const label = "text-[11px] uppercase tracking-[0.3em] [font-family:var(--gs-lab)]";
  const serif = { fontFamily: S.corm, fontStyle: "italic", fontWeight: 500 } as const;

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion gs-site gs-wall relative overflow-hidden text-[var(--t-ink)]`} style={{ ...wVars("goa-sunset-vows", theme, design, GS_VARS), fontFamily: S.bCorm, ["--gs-lab" as string]: S.bTenor }}>
      <WStyle />
      <style href="w-gs" precedence="default">{GS_CSS}</style>

      <TileBand size="28px" className="relative border-b-2 border-[#b5532f]" />
      <header className={`relative mx-auto grid max-w-6xl items-center gap-8 px-6 md:px-12 ${compact ? "py-10 md:grid-cols-[0.9fr_1.1fr]" : "min-h-[calc(100svh-28px)] py-12 md:grid-cols-[0.9fr_1.1fr]"}`}>
        <ArchView id={uid} className={`mx-auto w-full ${compact ? "max-w-[330px]" : "max-w-[440px]"}`} />
        <div className="text-center md:text-left">
          {i.invocation && <p dir="auto" className="gs-up mb-3 text-xl text-[var(--t-accent)]" style={{ fontFamily: "var(--font-deva), serif" }}>{i.invocation.text}</p>}
          <p className={`gs-up text-[var(--t-accent)] ${label}`} style={{ animationDelay: ".5s" }}>{i.L.invited}</p>
          <h1 className={`gs-up mt-4 leading-[0.92] ${compact ? "text-[clamp(52px,7vw,92px)]" : "text-[clamp(3.6rem,8.5vw,8rem)]"}`} style={{ ...serif, animationDelay: ".8s" }}>
            <E path="profile.partner1">{i.a}</E>
            {i.pair && (
              <>
                <span className="mx-3 inline-block text-[0.6em] not-italic text-[var(--t-accent)]" style={{ fontFamily: S.vibes }}>&amp;</span>
                <E path="profile.partner2">{i.b}</E>
              </>
            )}
          </h1>
          <p className={`gs-up mt-5 text-[var(--t-muted)] ${label}`} style={{ animationDelay: "1s" }}>{i.line}</p>
          <div className="gs-up mt-7 flex items-center justify-center gap-4 md:justify-start" style={{ animationDelay: "1.2s" }}>
            <Tile className="h-7 w-7" />
            <div>
              <p className="text-2xl md:text-3xl" style={serif}>{i.when}</p>
              {i.where && <E as="p" path={i.wherePath} className={`mt-1 block text-[var(--t-ink)]/80 ${label}`}>{[profile.venue, profile.city].filter(Boolean).join(" · ")}</E>}
            </div>
          </div>
        </div>
      </header>
      <TileBand size="28px" className="relative border-y-2 border-[#b5532f]" />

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
          big: serif,
          label: `${label} text-[var(--t-accent)]`,
          sec: "py-16 md:py-24",
          inviteClass: "text-[2rem] leading-[1.3] md:text-[3rem] italic",
          panel: "border border-[#1e4d9b]/25 bg-[var(--t-surface)] p-7 shadow-[0_20px_40px_-30px_rgba(59,42,34,.5)] md:p-10",
          btn: "inline-block bg-[#1e4d9b] px-7 py-3 text-[11px] uppercase tracking-[0.26em] text-white transition hover:bg-[var(--t-accent)]",
          photo: "rounded-t-full border-[6px] border-white shadow-[0_0_0_1.5px_#b5532f]",
          galleryItem: "border-4 border-white shadow-[0_0_0_1px_#b5532f]",
          rowLine: "border-[#b5532f]/25",
          orn: <TileBand size="22px" className="w-[154px]" />,
          countdown: (d) => (
            <p className="flex flex-col items-center">
              <span className="text-6xl leading-none text-[#1e4d9b]" style={serif}>{d}</span>
              <span className={`mt-2 text-[var(--t-muted)] ${label}`}>{i.L.days}</span>
            </p>
          ),
          head: (n, title) => (
            <div data-r className="mb-12 flex flex-col items-center text-center">
              <Tile className="h-9 w-9 rotate-45 shadow-[0_0_0_1px_#b5532f]" />
              <h2 className="mt-5 text-[2.6rem] leading-none md:text-[3.8rem]" style={serif}>{title}</h2>
            </div>
          ),
        }}
      />

      <footer className="relative mt-8">
        <TileBand size="28px" className="border-y-2 border-[#b5532f]" />
        <div className="flex flex-col items-center px-6 pb-12 pt-10 text-center">
          <p className="text-5xl md:text-6xl" style={serif}>{i.pair ? `${i.a} & ${i.b}` : i.a}</p>
          <p className={`mt-3 text-[var(--t-muted)] ${label}`}>{i.when}</p>
          {profile.blessing && <E as="p" path="profile.blessing" className="mt-4 block text-xl italic text-[var(--t-muted)]">{profile.blessing}</E>}
          {credit && <div className="mt-8 text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
        </div>
      </footer>
    </div>
  );
}
