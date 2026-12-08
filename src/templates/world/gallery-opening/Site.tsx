"use client";
import { useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, E, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../_shared/kit";
import { S } from "../_shared/fonts";
import { fit } from "../_shared/words";
import { Bench, Canvas, Dot, GO_CSS, GO_VARS, Track, privateView } from "./art";

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const i = siteInfo(profile, design);
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const tag = "text-[11px] font-semibold uppercase tracking-[0.22em]";
  const bold = { fontFamily: S.unb, fontWeight: 700, letterSpacing: "-0.04em", textTransform: "uppercase" } as const;
  const k = fit(i.a, 9, 0.45);

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion go-site relative overflow-hidden bg-[var(--t-bg)] text-[var(--t-ink)]`} style={{ ...wVars("gallery-opening", theme, design, GO_VARS), fontFamily: S.bInter }}>
      <WStyle />
      <style href="w-go" precedence="default">{GO_CSS}</style>

      <header className={`go-wall relative overflow-hidden ${compact ? "pb-12 pt-16" : "flex min-h-[100svh] flex-col justify-center pb-20 pt-24"}`}>
        <Track spots={[18, 52, 82]} railTop="18px" />
        <div className={`relative mx-auto grid w-full max-w-6xl items-end gap-10 px-6 ${compact ? "grid-cols-[1.2fr_1fr]" : "md:grid-cols-[1.25fr_1fr] md:px-12"}`}>
          <div className={compact ? "" : "order-2 md:order-1"}>
            {i.invocation && <p dir="auto" className="go-up mb-3 text-xl" style={{ fontFamily: "var(--font-deva), serif", animationDelay: "2.1s" }}>{i.invocation.text}</p>}
            <p className={`go-up ${tag} text-[var(--t-accent)]`} style={{ animationDelay: "2.2s" }}>{i.L.invited}</p>
            <h1 className="go-up mt-4 font-normal leading-[0.9]" style={{ ...bold, fontSize: compact ? `clamp(34px, ${(6.4 * k).toFixed(2)}vw, ${Math.round(92 * k)}px)` : `clamp(2.6rem, ${(8 * k).toFixed(2)}vw, ${(8.5 * k).toFixed(2)}rem)`, animationDelay: "2.35s" }}>
              <E path="profile.partner1">{i.a}</E>
              {i.b && <> <span className="text-[var(--t-accent)]">+</span> <E path="profile.partner2">{i.b}</E></>}
            </h1>
            <div className="go-up mt-8 grid max-w-xl grid-cols-2 gap-6 border-t-2 border-[var(--t-ink)] pt-4 text-[15px] leading-snug" style={{ animationDelay: "2.5s" }}>
              <div>
                <p className="font-semibold">{privateView(profile.language)} <Dot size="0.7em" /></p>
                <p className="first-letter:uppercase">{i.date ? `${i.date.weekday}, ${i.date.dayMonth} ${i.date.year}` : i.when}</p>
                {i.schedule[0]?.time && <p className="text-[var(--t-muted)]">{i.schedule[0].time}</p>}
              </div>
              <div>
                {i.where && <E as="p" path={i.wherePath} className="block font-semibold">{i.where}</E>}
                {profile.venue && profile.city && <p className="text-[var(--t-muted)]">{profile.city}</p>}
              </div>
            </div>
          </div>
          <div className={`relative flex justify-center ${compact ? "" : "order-1 md:order-2"}`}>
            <div className="go-canvas w-full max-w-[340px]"><Canvas className="block w-full" /></div>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-6 bg-[#d9d5cc]" aria-hidden />
        <Bench className={`absolute bottom-6 w-40 ${compact ? "right-[16%]" : "right-[8%] hidden md:block"}`} />
        <div className="go-dim" aria-hidden />
      </header>

      <Chapters
        profile={profile}
        design={design}
        heroUrl={heroUrl}
        calendarUrl={calendarUrl}
        rsvp={children}
        compact={compact}
        className="relative mx-auto max-w-6xl px-6 md:px-12"
        skin={{
          big: { fontFamily: S.unb, fontWeight: 600, letterSpacing: "-0.03em" },
          label: `${tag} text-[var(--t-accent)]`,
          inviteClass: "text-[1.8rem] font-medium leading-[1.25] tracking-[-0.02em] md:text-[2.8rem]",
          panel: "border-2 border-[var(--t-ink)] bg-[var(--t-surface)] p-6 md:p-8",
          btn: `inline-block bg-[var(--t-ink)] px-6 py-3.5 ${tag} text-[var(--t-bg)] transition hover:bg-[var(--t-accent)]`,
          photo: "shadow-[0_24px_40px_-18px_rgba(0,0,0,.35)]",
          rowLine: "border-[var(--t-ink)]/20",
          orn: <span className="block h-2 w-24 bg-[var(--t-accent)]" />,
          countdown: (d) => <p className="inline-flex items-baseline gap-3 border-2 border-[var(--t-ink)] px-5 py-3"><span className="text-4xl" style={bold}>{d}</span><span className={tag}>{i.L.days}</span></p>,
          head: (n, title) => (
            <div data-r className="mb-10 flex items-baseline gap-5 border-b-2 border-[var(--t-ink)] pb-4 md:mb-14">
              <span className={`${tag} text-[var(--t-accent)]`}>{String(n).padStart(2, "0")}</span>
              <h2 className="text-[2rem] leading-none md:text-[3.4rem]" style={bold}>{title}</h2>
            </div>
          ),
        }}
      />

      <footer className="relative mt-10 border-t-2 border-[var(--t-ink)] px-6 pb-12 pt-10 md:px-12">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6">
          <p className="text-2xl leading-none md:text-4xl" style={bold}>{i.b ? `${i.a} + ${i.b}` : i.a}</p>
          <p className={`${tag} text-[var(--t-muted)]`}>{privateView(profile.language)} · {i.when}</p>
        </div>
        {profile.blessing && <E as="p" path="profile.blessing" className="mx-auto mt-4 block max-w-6xl text-lg text-[var(--t-muted)]">{profile.blessing}</E>}
        {credit && <div className="mx-auto mt-8 max-w-6xl text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
      </footer>
    </div>
  );
}
