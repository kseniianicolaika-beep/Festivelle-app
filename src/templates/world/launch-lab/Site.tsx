"use client";
import { useRef } from "react";
import type { SiteProps } from "../../types";
import { Chapters, Countdown, E, WF, WStyle, siteInfo, useLenis, useScene, revealAll, wVars } from "../_shared/kit";
import { langOf } from "../_shared/words";
import { S } from "../_shared/fonts";
import { Bar, Brackets, Floor, LL_CSS, LL_VARS, Mesh } from "./art";

export default function Site({ profile, theme, design, heroUrl, calendarUrl, children, credit, compact }: SiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const i = siteInfo(profile, design);
  const ru = langOf(profile) === "ru";
  useLenis(!compact);
  useScene(root, ({ q, reduced }) => revealAll(q, { compact, reduced }), [compact]);
  const mono = "font-[family-name:var(--ll-mono)] text-[11px] uppercase tracking-[0.2em]";
  const big = { fontFamily: S.unb, fontWeight: 700, letterSpacing: "-0.03em" } as const;
  const dp = i.date;
  const stamp = dp ? `T–${dp.dd}.${dp.mm}.${dp.yy}` : "T–00";
  const glass = "rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-xl";
  const digits = (n: number) => String(n).padStart(2, "0");

  const clock = (d: number, h: number) => (
    <div className="flex items-end gap-6">
      {[{ v: d, l: i.L.days }, { v: h, l: ru ? "часов" : "hours" }].map((x, k) => (
        <div key={k}>
          <p className="m-0 tabular-nums leading-none" style={{ ...big, fontSize: compact ? 44 : 64 }}>
            {digits(x.v).split("").map((c, j) => <span key={j} className="ll-flip" style={{ animationDelay: `${1.5 + k * 0.2 + j * 0.08}s` }}>{c}</span>)}
          </p>
          <p className={`mt-2 text-[var(--t-muted)] ${mono}`}>{x.l}</p>
        </div>
      ))}
    </div>
  );

  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${WF} w-motion ll-site relative overflow-hidden bg-[var(--t-bg)] text-[var(--t-ink)]`} style={{ ...wVars("launch-lab", theme, design, LL_VARS), fontFamily: S.bInter, ["--ll-mono" as string]: S.mono }}>
      <WStyle />
      <style href="w-ll" precedence="default">{LL_CSS}</style>

      <header className={`relative overflow-hidden px-5 md:px-12 ${compact ? "pb-16 pt-6" : "flex min-h-[100svh] flex-col pb-16 pt-8"}`}>
        <Mesh blur={compact ? "70px" : "110px"} />
        <Floor h={compact ? "38%" : "42%"} cell={compact ? 40 : 56} />
        <div className={`relative flex items-center justify-between text-[var(--t-muted)] ${mono}`}>
          <span><span className="mr-2 text-[var(--t-gold)]">●</span>{i.line}</span>
          <span className="ll-flip text-[var(--t-ink)]" style={{ animationDelay: "1.4s" }}>{stamp}</span>
        </div>
        <div className={`relative grid flex-1 items-center gap-10 ${compact ? "mt-10 md:grid-cols-[1.3fr_1fr]" : "mt-12 md:grid-cols-[1.3fr_1fr]"}`}>
          <div>
            <p className={`ll-up text-[var(--t-muted)] ${mono}`} style={{ animationDelay: ".6s" }}>{i.L.invited}</p>
            <h1 className={`ll-mask mt-4 uppercase leading-[0.9] ${compact ? "text-[clamp(40px,6.4vw,76px)]" : "text-[clamp(3rem,8vw,7.5rem)]"}`} style={big}>
              <E path="profile.partner1">{i.a}</E>
            </h1>
            <Bar className="mt-6" style={{ width: 180, height: 6 }} />
            <p className="ll-up mt-6 max-w-xl text-lg leading-relaxed text-[var(--t-ink)]/80 md:text-xl" style={{ animationDelay: "1.2s" }}>{i.line}{i.where ? ` · ${i.where}` : ""}</p>
          </div>
          <div className={`ll-glass relative p-7 md:p-9 ${glass}`}>
            <Brackets size="22px" />
            <p className={`text-[var(--t-gold)] ${mono}`}>T–minus</p>
            <div className="mt-5">
              <Countdown date={profile.date}>{(d, h) => clock(d, h)}</Countdown>
            </div>
            <div className="mt-7 grid grid-cols-2 gap-4 border-t border-white/20 pt-5">
              <div>
                <p className={`text-[var(--t-muted)] ${mono}`}>{i.L.when}</p>
                <p className="mt-1 text-lg">{i.when}</p>
              </div>
              {i.where && (
                <div>
                  <p className={`text-[var(--t-muted)] ${mono}`}>{i.L.where}</p>
                  <E as="p" path={i.wherePath} className="mt-1 block text-lg">{i.where}</E>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <Chapters
        profile={profile}
        design={design}
        heroUrl={heroUrl}
        calendarUrl={calendarUrl}
        rsvp={children}
        compact={compact}
        className="relative mx-auto max-w-6xl px-5 md:px-12"
        override={{
          invitation: (
            <section className="relative py-20 md:py-28">
              <Bar className="mb-10" style={{ width: 64, height: 4 }} />
              <E as="p" multiline path="profile.inviteLine" className="block max-w-4xl text-[1.9rem] leading-[1.2] md:text-[3.1rem]" style={{ ...big, fontWeight: 500 }}>{i.invite}</E>
            </section>
          ),
        }}
        skin={{
          big,
          label: `text-[var(--t-gold)] ${mono}`,
          sec: "py-16 md:py-24",
          panel: `${glass} p-7 md:p-10`,
          btn: "inline-block rounded-full bg-[linear-gradient(90deg,var(--t-accent),#2f7bff)] px-7 py-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-white transition hover:opacity-90",
          photo: "rounded-2xl ring-1 ring-white/15",
          galleryItem: "rounded-xl",
          rowLine: "border-white/15",
          head: (n, title) => (
            <div data-r className="mb-10 flex items-end gap-5 border-b border-white/15 pb-5">
              <span className={`pb-1 text-[var(--t-gold)] ${mono}`}>{String(n).padStart(2, "0")} —</span>
              <h2 className="text-[2.2rem] uppercase leading-none md:text-[3.4rem]" style={big}>{title}</h2>
            </div>
          ),
        }}
      />

      <footer className="relative mt-8 overflow-hidden border-t border-white/10 px-5 pb-12 pt-12 md:px-12">
        <Mesh blur="90px" className="opacity-40" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <p className="text-3xl uppercase md:text-5xl" style={big}>{i.a}</p>
          <p className={`text-[var(--t-muted)] ${mono}`}>{stamp}</p>
        </div>
        <Bar className="relative mt-6" style={{ width: "100%", height: 3 }} />
        {profile.blessing && <E as="p" path="profile.blessing" className="relative mt-5 block text-lg text-[var(--t-muted)]">{profile.blessing}</E>}
        {credit && <div className="relative mt-8 text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
      </footer>
    </div>
  );
}
