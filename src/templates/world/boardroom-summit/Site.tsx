"use client";
import { useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, E, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../_shared/kit";
import { S } from "../_shared/fonts";
import { fit } from "../_shared/words";
import { BS_CSS, BS_VARS, Columns, Mark, Signal } from "./art";

const SESSION = { en: "Session", ru: "Сессия", hi: "सत्र" } as const;

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const i = siteInfo(profile, design);
  const lang = profile.language === "ru" || profile.language === "hi" ? profile.language : "en";
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const tag = "text-[11px] font-semibold uppercase tracking-[0.2em]";
  const head = { fontFamily: S.rubik, fontWeight: 700, letterSpacing: "-0.03em" } as const;
  const k = fit(i.a, 10, 0.5);

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion bs-site relative overflow-hidden bg-[var(--t-bg)] text-[var(--t-ink)]`} style={{ ...wVars("boardroom-summit", theme, design, BS_VARS), fontFamily: S.bInter }}>
      <WStyle />
      <style href="w-bs" precedence="default">{BS_CSS}</style>

      <header className={`bs-navy relative overflow-hidden text-white ${compact ? "pb-0 pt-8" : "flex min-h-[100svh] flex-col pt-8"}`}>
        <div className="absolute inset-0 mx-6 md:mx-12"><Columns n={compact ? 6 : 12} /></div>
        <div className="relative mx-6 flex items-center justify-between border-b border-white/20 pb-4 md:mx-12">
          <span className={`${tag} text-[var(--t-gold)]`}>{i.line}</span>
          <Mark className="w-8 text-white" />
        </div>
        <div className={`relative mx-6 grid flex-1 items-end gap-10 md:mx-12 ${compact ? "mt-8 grid-cols-[1.3fr_1fr]" : "mt-12 md:grid-cols-[1.3fr_1fr]"}`}>
          <div className="pb-10">
            <p className={`bs-up ${tag} text-[var(--t-gold)]`} style={{ animationDelay: ".8s" }}>{i.L.invited}</p>
            <h1 className="bs-up mt-4 leading-[0.98]" style={{ ...head, fontSize: compact ? `clamp(34px, ${(6 * k).toFixed(2)}vw, ${Math.round(84 * k)}px)` : `clamp(2.6rem, ${(7.4 * k).toFixed(2)}vw, ${(7.6 * k).toFixed(2)}rem)`, animationDelay: ".95s" }}><E path="profile.partner1">{i.a}</E></h1>
            <span className="bs-rule mt-6 block h-1.5 w-28 bg-[var(--t-accent)]" />
            <div className="bs-up mt-8 grid max-w-xl grid-cols-2 gap-6 border-t border-white/20 pt-5" style={{ animationDelay: "1.2s" }}>
              <div>
                <p className={`${tag} text-white/60`}>{i.L.when}</p>
                <p className="mt-1 text-3xl tabular-nums md:text-4xl" style={head}>{i.date ? `${i.date.dd}.${i.date.mm}.${i.date.yy}` : i.when}</p>
                {i.date && <p className="text-sm capitalize text-white/70">{i.date.weekday}</p>}
              </div>
              {i.where && (
                <div>
                  <p className={`${tag} text-white/60`}>{i.L.where}</p>
                  <E as="p" path={i.wherePath} className="mt-1 block text-lg font-semibold leading-tight">{i.where}</E>
                  {profile.venue && profile.city && <p className="text-sm text-white/70">{profile.city}</p>}
                </div>
              )}
            </div>
          </div>
          <Signal className="w-full self-end" />
        </div>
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
          big: head,
          label: `${tag} text-[var(--t-accent)]`,
          inviteClass: "text-[1.8rem] font-medium leading-[1.25] tracking-[-0.02em] md:text-[2.7rem]",
          panel: "border border-[var(--t-ink)]/12 bg-[var(--t-surface)] p-6 shadow-[0_18px_40px_-28px_rgba(11,31,58,.45)] md:p-8",
          btn: `inline-block bg-[var(--t-ink)] px-6 py-3.5 ${tag} text-white transition hover:bg-[var(--t-accent)]`,
          rowLine: "border-[var(--t-ink)]/12",
          orn: <span className="block h-1.5 w-24 bg-[var(--t-accent)]" />,
          countdown: (d) => <p className="inline-flex items-baseline gap-3 bg-[var(--t-ink)] px-5 py-3 text-white"><span className="text-4xl tabular-nums" style={head}>{d}</span><span className={tag}>{i.L.days}</span></p>,
          head: (n, title) => (
            <div data-r className="mb-10 grid grid-cols-[3rem_1fr] items-baseline gap-4 border-t-2 border-[var(--t-ink)] pt-5 md:mb-14 md:grid-cols-[6rem_1fr]">
              <span className="text-sm font-semibold tabular-nums text-[var(--t-accent)]">{String(n).padStart(2, "0")}</span>
              <h2 className="text-[2rem] leading-none md:text-[3.2rem]" style={head}>{title}</h2>
            </div>
          ),
        }}
        override={{
          schedule: i.schedule.length ? (n: number) => (
            <section className="py-16 md:py-24">
              <div data-r className="mb-10 grid grid-cols-[3rem_1fr] items-baseline gap-4 border-t-2 border-[var(--t-ink)] pt-5 md:mb-14 md:grid-cols-[6rem_1fr]">
                <span className="text-sm font-semibold tabular-nums text-[var(--t-accent)]">{String(n).padStart(2, "0")}</span>
                <h2 className="text-[2rem] leading-none md:text-[3.2rem]" style={head}>{i.L.schedule}</h2>
              </div>
              <ol className={`grid gap-4 ${compact ? "grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
                {i.schedule.map((e, j) => (
                  <li key={j} data-r data-d={j * 0.06} className="group relative flex min-h-[13rem] flex-col justify-between overflow-hidden border border-[var(--t-ink)]/12 bg-[var(--t-surface)] p-6 transition-colors hover:bg-[var(--t-ink)] hover:text-white">
                    <div className="flex items-center justify-between">
                      <span className={`${tag} text-[var(--t-muted)] group-hover:text-white/60`}>{SESSION[lang]} {String(j + 1).padStart(2, "0")}</span>
                      <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[var(--t-accent)] text-[11px] font-bold text-[var(--t-accent)]">{e.title.trim().charAt(0).toUpperCase()}</span>
                    </div>
                    <div>
                      <p className="text-3xl tabular-nums text-[var(--t-accent)]" style={head}>{e.when || "—"}</p>
                      <p className="mt-2 text-lg font-semibold leading-snug">{e.title}</p>
                      {e.where && <p className="text-sm text-[var(--t-muted)]">{e.where}</p>}
                    </div>
                    <span className="absolute inset-x-0 bottom-0 h-1 bg-[var(--t-accent)]" style={{ width: `${25 * (j % 4) + 25}%` }} />
                  </li>
                ))}
              </ol>
            </section>
          ) : null,
        }}
      />

      <footer className="bs-navy relative mt-10 overflow-hidden px-6 pb-12 pt-10 text-white md:px-12">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6">
          <p className="text-2xl md:text-4xl" style={head}>{i.a}</p>
          <Mark className="w-12 text-white" />
        </div>
        {profile.blessing && <E as="p" path="profile.blessing" className="mx-auto mt-4 block max-w-6xl text-lg text-white/70">{profile.blessing}</E>}
        {credit && <div className="mx-auto mt-8 max-w-6xl text-[11px] tracking-wide text-white/60">{credit}</div>}
      </footer>
    </div>
  );
}
