"use client";
import { useRef, type CSSProperties, type ReactNode } from "react";
import type { Profile } from "@/lib/profile";
import type { Theme } from "@/lib/themes";
import type { Design, Kind } from "@/lib/templates";
import { E } from "@/components/designs/Editable";
import type { SiteProps } from "../../types";
import { CardFrame, Countdown, Grain, HeroPhoto, Sections, tplVars } from "../../celebrate/_shared/ui";
import { useScene, useLenis, revealAll, type SceneApi } from "../../celebrate/_shared/motion";
import { FONT_VARS } from "./fonts";
import { eu, euText, fit, fmt, mapHref, media, dateParts, shapeOf, where } from "./words";

// Shared skeleton for the European collection. Every suite brings its own art, palette, type, hero and opening;
// the kit guarantees the editor contract (E paths, data-edit-*, ordered/hidden sections, RSVP slot) and the
// opening timing. Openings are CSS-first: they play without JS, never block clicks, and vanish under
// prefers-reduced-motion. `compact` (studio previews) skips the full-screen opening and smooth scrolling.

export const EU_BASE_CSS = `
.eu-op{position:absolute;left:0;right:0;top:0;height:100svh;z-index:60;pointer-events:none;overflow:hidden;animation:euOpGone .6s ease var(--op-end,3s) forwards}
@keyframes euOpGone{to{opacity:0;visibility:hidden}}
.eu-in{animation:euIn 1.5s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--hd,0s) + var(--d,0s))}
@keyframes euIn{from{opacity:0;transform:translateY(22px);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}
.eu-fade{animation:euFade 1.8s ease both;animation-delay:calc(var(--hd,0s) + var(--d,0s))}
@keyframes euFade{from{opacity:0}to{opacity:1}}
.eu-grow{animation:euGrow 1.8s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--hd,0s) + var(--d,0s))}
@keyframes euGrow{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}
.eu-draw path,.eu-draw line,.eu-draw circle,.eu-draw ellipse,.eu-draw polyline,.eu-draw rect{stroke-dasharray:var(--len,1200);stroke-dashoffset:var(--len,1200);animation:euDraw var(--dur,3.2s) cubic-bezier(.45,.05,.3,1) forwards;animation-delay:calc(var(--hd,0s) + var(--d,0s))}
@keyframes euDraw{to{stroke-dashoffset:0}}
.eu-still *{animation:none!important}
@media (prefers-reduced-motion: reduce){.eu-op{display:none}.eu-in,.eu-fade,.eu-grow{animation:none!important}.eu-draw *{animation:none!important;stroke-dashoffset:0!important}}
`;

export type SiteLook = {
  display: string; // font stack for headings
  text?: string; // display-sized copy (invite line, details); defaults to display
  script: string; // flourishes
  body: string;
  foil: string; // class for decorative heading text
  accent: string; // class for accent text colour
  muted?: string; // class for small labels (default text-[var(--t-muted)])
  panel: string; // RSVP panel classes
  tile: string; // details tile classes
  line: string; // border colour class
  button: string; // link button classes
  italic?: boolean;
  upper?: boolean; // uppercase letter-spaced headings
  Frame: (p: { children: ReactNode }) => ReactNode; // story photo frame
  ornament?: ReactNode; // small divider art above headings
  band?: string; // classes on every second section (rhythm)
  head?: "script" | "label"; // what sits over headings: a script word or a small-caps label (default none)
};

export function Head({ look, title, over, left }: { look: SiteLook; title: string; over?: string; left?: boolean }) {
  return (
    <div data-r className={`mb-12 text-center md:mb-16 ${left ? "md:text-left" : ""}`}>
      {look.ornament && <div className={`mx-auto mb-5 flex justify-center ${left ? "md:mx-0 md:justify-start" : ""}`}>{look.ornament}</div>}
      {over && look.head === "script" && <p className={`mb-1 text-3xl md:text-4xl ${look.accent}`} style={{ fontFamily: look.script }}>{over}</p>}
      {over && look.head === "label" && <p className={`mb-4 text-[10px] uppercase tracking-[0.5em] ${look.muted ?? "text-[var(--t-muted)]"}`}>{over}</p>}
      <h2 className={`${look.foil} leading-[1.05] ${look.italic ? "italic" : ""} ${look.upper ? "text-[1.6rem] uppercase tracking-[0.24em] md:text-[2.4rem]" : "text-[2.4rem] md:text-[3.6rem]"}`} style={{ fontFamily: look.display }}>{title}</h2>
    </div>
  );
}

const dayMonth = (p: Profile) => {
  if (!p.date) return "";
  const d = new Date(p.date + "T12:00:00Z");
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(p.language === "ru" ? "ru-RU" : p.language === "hi" ? "hi-IN" : "en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
};

export function EuSections({ look, profile, design, heroUrl, calendarUrl, children, compact }: { look: SiteLook; profile: Profile; design?: Design; heroUrl?: string | null; calendarUrl?: string | null; children?: ReactNode; compact?: boolean }) {
  const W = eu(profile);
  const dp = dateParts(profile);
  const venue = where(profile);
  const gallery = design?.gallery ?? [];
  const info = design?.texts?.body;
  const muted = look.muted ?? "text-[var(--t-muted)]";
  const H = (t: string, over?: string) => <Head look={look} title={t} over={over} />;
  const disp: CSSProperties = { fontFamily: look.text ?? look.display };
  const band = (n: number, node: ReactNode) => <div className={n % 2 === 0 && look.band ? look.band : ""}>{node}</div>;
  return (
    <Sections
      design={design}
      className="relative"
      render={{
        invitation: (n) => band(n,
          <section className="relative mx-auto max-w-3xl px-6 py-24 text-center md:py-32">
            {look.ornament && <div data-r className="mx-auto mb-6 flex justify-center">{look.ornament}</div>}
            <p data-r className={`text-[10px] uppercase tracking-[0.5em] ${muted}`}>{W.invited}</p>
            <E as="p" multiline path="profile.inviteLine" className={`mt-6 block text-[1.75rem] leading-[1.4] md:text-[2.5rem] ${look.italic ? "italic" : ""}`} style={disp}>{W.invite}</E>
            {!compact && <Countdown date={profile.date}>{(d) => <p data-r className={`mt-10 text-[11px] uppercase tracking-[0.4em] ${muted}`}><span className={`${look.foil} mr-3 text-4xl tracking-normal`} style={disp}>{d}</span>{W.until}</p>}</Countdown>}
          </section>,
        ),
        story: (profile.story || heroUrl) ? (n) => band(n,
          <section className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 py-24 md:grid-cols-2 md:gap-20">
            <div data-r className="relative mx-auto w-[min(76vw,400px)]"><look.Frame><HeroPhoto url={heroUrl} className="h-full w-full object-cover" /></look.Frame></div>
            <div className="text-center md:text-left">
              <Head look={look} title={W.story} left />
              {profile.story && <E as="p" multiline path="profile.story" className="block whitespace-pre-line text-[1.3rem] leading-[1.7] md:text-[1.45rem]">{profile.story}</E>}
            </div>
          </section>,
        ) : null,
        details: (profile.date || venue) ? (n) => band(n,
          <section className="relative mx-auto max-w-5xl px-6 py-24">
            {H(W.details)}
            <div className="grid gap-5 md:grid-cols-3">
              {[
                { k: W.when, v: dayMonth(profile) || fmt(profile), s: dp ? `${dp.weekday}, ${dp.year}` : "" },
                { k: W.time, v: profile.events?.[0]?.time ?? "", s: profile.events?.[0]?.name ?? "" },
                { k: W.where, v: venue, s: profile.venue ? profile.city ?? "" : "", path: profile.venue ? "profile.venue" : "profile.city" },
              ].filter((x) => x.v).map((x, i) => (
                <div key={i} data-r data-d={i * 0.1} className={`px-6 py-10 text-center ${look.tile}`}>
                  <p className={`text-[10px] uppercase tracking-[0.45em] ${look.accent}`}>{x.k}</p>
                  {x.path ? <E as="p" path={x.path} className="mt-4 block text-[1.7rem] leading-tight" style={disp}>{x.v}</E> : <p className="mt-4 text-[1.7rem] leading-tight" style={disp}>{x.v}</p>}
                  {x.s && <p className={`mt-2 capitalize ${muted}`}>{x.s}</p>}
                </div>
              ))}
            </div>
            {calendarUrl && <div data-r className="mt-10 text-center"><a href={calendarUrl} className={look.button}>{W.calendar}</a></div>}
          </section>,
        ) : null,
        schedule: profile.events?.length ? (n) => band(n,
          <section className="relative mx-auto max-w-3xl px-6 py-24">
            {H(W.schedule)}
            {profile.events!.map((e, i) => (
              <div key={i} data-r data-d={i * 0.08} className="flex items-baseline gap-4 py-5">
                <p className="shrink-0 text-[1.45rem] md:text-[1.9rem]" style={disp}>{e.name}</p>
                <span className={`mb-2 flex-1 border-b border-dotted ${look.line}`} />
                <span className={`shrink-0 text-sm uppercase tracking-[0.3em] ${look.accent}`}>{e.time}</span>
              </div>
            ))}
          </section>,
        ) : null,
        venue: venue ? (n) => band(n,
          <section className="relative px-6 py-24 text-center">
            {H(W.venue)}
            <E as="p" path={profile.venue ? "profile.venue" : "profile.city"} className={`${look.foil} block text-[2.5rem] leading-[1.05] md:text-[4.4rem] ${look.italic ? "italic" : ""}`} style={{ fontFamily: look.display }}>{profile.venue || profile.city}</E>
            {profile.venue && profile.city && <E as="p" path="profile.city" className={`mt-5 block text-[11px] uppercase tracking-[0.5em] ${muted}`}>{profile.city}</E>}
            <div data-r className="mt-10"><a href={mapHref(profile)} target="_blank" rel="noreferrer" className={look.button}>{W.directions}</a></div>
          </section>,
        ) : null,
        gallery: gallery.length ? (n) => band(n,
          <section className="relative mx-auto max-w-6xl px-6 py-24">
            {H(W.gallery)}
            <div className={`columns-2 gap-4 ${compact ? "" : "md:columns-3"}`}>
              {gallery.map((k, i) => (
                <div key={k} data-r data-d={(i % 3) * 0.08} className={`mb-4 break-inside-avoid overflow-hidden border ${look.line}`}>
                  <img data-edit-photo="gallery" data-gallery-key={k} src={media(k)} alt="" loading="lazy" className="w-full object-cover" />
                </div>
              ))}
            </div>
          </section>,
        ) : null,
        rsvp: children ? (n) => band(n,
          <section className="relative mx-auto max-w-2xl px-6 py-24">
            {H(W.reply)}
            <div data-r className={`px-6 py-10 md:px-12 ${look.panel}`}>{children}</div>
          </section>,
        ) : null,
        info: info ? (n) => band(n,
          <section className="relative mx-auto max-w-2xl px-6 py-20 text-center">
            {H(W.info)}
            <E as="p" multiline path="texts.body" className="block whitespace-pre-line text-xl leading-relaxed opacity-85">{info}</E>
          </section>,
        ) : null,
      }}
    />
  );
}

/**
 * The website shell. `hero` is the suite's own header; `opening` its full-screen overlay (published page only),
 * which must finish by `openSec`; the hero's entrance starts at `heroAt` (default openSec − 1.2s) so it shows through. `scene` adds GSAP motion after reveals.
 */
export function EuSite({ id, profile, theme, design, heroUrl, calendarUrl, children, credit, compact, vars, css, rootClass, look, hero, opening, openSec = 2.6, heroAt, footer, scene }: SiteProps & {
  id: string; vars: Record<string, string>; css: string; rootClass: string; look: SiteLook;
  hero: ReactNode; opening?: ReactNode; openSec?: number; heroAt?: number; footer?: ReactNode;
  scene?: (api: SceneApi & { compact?: boolean }) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  useLenis(!compact);
  useScene(root, (api) => {
    revealAll(api.q, { compact, reduced: api.reduced });
    scene?.({ ...api, compact });
  }, [compact]);
  const timing = { "--hd": compact || !opening ? "0.1s" : `${heroAt ?? Math.max(0.2, openSec - 1.2)}s`, "--op-end": `${openSec}s` } as CSSProperties;
  return (
    <div ref={root} lang={profile.language ?? "en"} className={`${FONT_VARS} ${rootClass} relative overflow-hidden text-[var(--t-ink)]`} style={{ ...tplVars(id, theme, design, vars), ...timing, fontFamily: look.body }}>
      <style href="eu-base" precedence="default">{EU_BASE_CSS}</style>
      <style href={`eu-${id}`} precedence="default">{css}</style>
      {!compact && opening && <div aria-hidden className="eu-op">{opening}</div>}
      {hero}
      <EuSections look={look} profile={profile} design={design} heroUrl={heroUrl} calendarUrl={calendarUrl} compact={compact}>{children}</EuSections>
      <footer className="relative px-6 pb-14 pt-10 text-center">
        {footer}
        {profile.blessing && <E as="p" path="profile.blessing" className={`mt-4 block text-4xl ${look.accent}`} style={{ fontFamily: look.script }}>{profile.blessing}</E>}
        {credit && <div className="mt-10 text-[11px] tracking-wide text-[var(--t-muted)] opacity-80">{credit}</div>}
      </footer>
    </div>
  );
}

// ── Cards ──

export type CardLook = {
  display: string;
  script: string;
  body: string;
  foil: string; // decorative heading class
  accent: string;
  muted: string;
  rule: string; // text colour class for rules
  italic?: boolean;
  upper?: boolean; // uppercase display names
  nameScale?: number; // 1 = default
  amp?: "script" | "display"; // how the ampersand is set
  stack?: boolean; // names always on two lines (default true except square)
};
export type Shape = "tall" | "portrait" | "square" | "wide";

/**
 * The shared card composition. mode "stack": words → art → lead → footer (art in the middle);
 * "crest": art → words → lead → footer (art as a header vignette); "left": editorial, left-aligned, art at the top.
 */
export function EuCard({ id, kind, profile, theme, design, className = "", vars, css, rootClass, look, art, small, deco, still, top, bottom, mode = "stack", rule: ruleNode }: {
  id: string; kind: Kind; profile: Profile; theme: Theme; design: Design; className?: string; vars: Record<string, string>; css: string; rootClass: string; look: CardLook;
  art: (shape: Shape) => ReactNode; small: ReactNode; deco?: (shape: Shape) => ReactNode; still: boolean;
  top?: string; bottom?: string; mode?: "stack" | "crest" | "left"; rule?: ReactNode;
}) {
  const c = euText(kind, design, profile);
  const shape = shapeOf(kind);
  const sc = Math.min(Math.max(design.scale ?? 1, 0.7), 1.4) * (look.nameScale ?? 1);
  const wide = shape === "wide", tall = shape === "tall", square = shape === "square";
  const isList = kind === "menu" || kind === "program";
  const left = mode === "left";
  const nameSize = fit(c.b ? (c.a.length > c.b.length ? c.a : c.b) : c.a, (wide ? 8 : tall ? 14 : 12.5) * sc, 7, 0.42);
  const disp = (size: string): CSSProperties => ({ fontFamily: look.display, fontSize: size });
  const nameCls = `${look.foil} inline-block pt-[0.12em] pb-[0.06em] ${look.italic ? "italic pr-[0.08em]" : ""} ${look.upper ? "uppercase tracking-[0.08em]" : ""}`;
  const twoLines = look.stack ?? !square;
  const Names = (
    <h2 className="leading-[0.98]" style={disp(`${nameSize}cqw`)}>
      <E path="profile.partner1" className={nameCls}>{c.a}</E>
      {c.b && <>
        {twoLines && <br />}
        <span className={`inline-block ${twoLines ? "mr-[2cqw]" : "mx-[1.5cqw]"} ${look.accent}`} style={look.amp === "display" ? { fontSize: "0.5em" } : { fontFamily: look.script, fontSize: "0.6em" }}>&amp;</span>
        <E path="profile.partner2" className={nameCls}>{c.b}</E>
      </>}
    </h2>
  );
  const rule = ruleNode ?? <div className={`flex items-center ${left ? "justify-start" : "justify-center"} gap-[2cqw] ${look.rule}`}><span className="h-px w-[10cqw] bg-current" /><span className="h-[1cqw] w-[1cqw] rotate-45 bg-current" /><span className="h-px w-[10cqw] bg-current" /></div>;
  const footer = (c.date || c.where || c.footer) && (
    <div className={`flex flex-col ${left ? "items-start" : "items-center"} gap-[0.9cqw]`}>
      {rule}
      {c.date && <p className={look.italic ? "italic" : ""} style={disp(wide ? "2.8cqw" : "4cqw")}>{c.date}{c.time ? ` · ${c.time}` : ""}</p>}
      {c.where && <E as="p" path={c.wherePath} className={`block uppercase ${look.muted}`} style={{ fontSize: wide ? "1.7cqw" : "2.1cqw", letterSpacing: "0.4em" }}>{c.where}</E>}
      {c.footer && <E as="p" path={c.footerPath} className={`block ${look.accent}`} style={{ fontFamily: look.script, fontSize: "5cqw" }}>{c.footer}</E>}
    </div>
  );
  const pad = tall ? "px-[13cqw] py-[13cqw]" : square ? "px-[10cqw] py-[8cqw]" : "px-[13cqw] py-[11cqw]";
  const padStyle: CSSProperties = { ...(top && !square ? { paddingTop: top } : {}), ...(bottom && !square ? { paddingBottom: bottom } : {}) };

  let body: ReactNode;
  if (kind === "table") {
    body = (
      <div className="relative flex h-full flex-col items-center justify-center text-center">
        <div style={{ width: "22cqw" }}>{small}</div>
        <E as="p" path="texts.headline" className={`block uppercase ${look.muted}`} style={{ fontSize: "3.4cqw", letterSpacing: "0.5em" }}>{c.headline}</E>
        <p className={`${look.foil} leading-none ${look.italic ? "italic" : ""}`} style={disp(`${40 * sc}cqw`)}>{c.number}</p>
        <p className={look.accent} style={{ fontFamily: look.script, fontSize: "6cqw" }}>{c.name}</p>
      </div>
    );
  } else if (kind === "hashtag") {
    body = (
      <div className="relative flex h-full flex-col items-center justify-center gap-[3cqw] px-[14cqw] text-center">
        <div style={{ width: "34cqw" }}>{small}</div>
        <E as="p" path="texts.body" className={`block ${look.accent}`} style={{ fontFamily: look.script, fontSize: "7cqw" }}>{c.body}</E>
        <E as="p" path="texts.hashtag" className={`${look.foil} block break-words leading-tight`} style={disp(`${fit(c.hashtag, 9, 12, 0.3) * sc}cqw`)}>{c.hashtag}</E>
      </div>
    );
  } else if (wide) {
    body = (
      <div className="relative grid h-full grid-cols-[38%_1fr] items-center gap-[4cqw] px-[8cqw]">
        <div className="flex items-center justify-center">{art("wide")}</div>
        <div className="flex flex-col items-center gap-[1.4cqw] text-center">
          <E as="p" path="texts.headline" className={`${look.foil} block leading-none ${look.italic ? "italic" : ""}`} style={disp(`${fit(c.headline, 10, 9) * sc}cqw`)}>{c.headline}</E>
          {c.body && <E as="p" multiline path="texts.body" className="block" style={{ fontSize: "2.8cqw", lineHeight: 1.4 }}>{c.body}</E>}
          {rule}
          <p className={look.accent} style={{ fontFamily: look.script, fontSize: "4.6cqw" }}>{c.name}</p>
        </div>
      </div>
    );
  } else {
    const words = (
      <div className={`flex w-full flex-col ${left ? "items-start" : "items-center"} gap-[1.3cqw]`}>
        {c.eyebrow && <E as="p" path="texts.eyebrow" className={`block uppercase ${look.muted}`} style={{ fontSize: "2.1cqw", letterSpacing: "0.4em" }}>{c.eyebrow}</E>}
        {c.headline && <E as="p" path="texts.headline" className={`block leading-[1.02] ${c.showName ? look.accent : look.foil}`} style={{ fontFamily: c.showName ? look.script : look.display, fontSize: `${fit(c.headline, c.showName ? 9 : tall ? 13 : 11, 10)}cqw` }}>{c.headline}</E>}
        {c.showName && Names}
        {c.showName && c.line && kind !== "invite" && kind !== "story" && <p className={look.accent} style={{ fontFamily: look.script, fontSize: tall ? "7cqw" : square ? "4.6cqw" : "5.6cqw", lineHeight: 1.05 }}>{c.line}</p>}
      </div>
    );
    const artNode = !isList ? <div className={`relative flex w-full items-center ${left ? "justify-start" : "justify-center"}`}>{art(shape)}</div> : <div style={{ width: tall ? "30cqw" : "22cqw" }}>{small}</div>;
    const lead = c.lead && <E as="p" multiline path={kind === "save" ? "texts.body" : "profile.inviteLine"} className={`block ${left ? "max-w-[70cqw]" : "max-w-[66cqw]"}`} style={{ fontSize: tall ? "3.7cqw" : "3.1cqw", lineHeight: 1.45 }}>{c.lead}</E>;
    body = (
      <div className={`relative flex h-full flex-col ${left ? "items-start text-left" : "items-center text-center"} justify-between ${pad}`} style={padStyle}>
        {mode === "stack" ? <>{words}{artNode}</> : <>{artNode}{words}</>}
        {lead}
        {kind === "greeting" && c.body && <E as="p" multiline path="profile.story" className="block max-w-[66cqw]" style={{ fontSize: "3.1cqw", lineHeight: 1.45 }}>{c.body}</E>}
        {isList && (
          <ol className="w-full">
            {c.items.map((it, i) => (
              <li key={i} className={`flex flex-col ${left ? "items-start" : "items-center"}`} style={{ padding: tall ? "3.2cqw 0" : "2.3cqw 0", borderTop: i ? "1px solid color-mix(in srgb, currentColor 18%, transparent)" : undefined }}>
                <E as="p" path={`items.${i}.title`} className={`block ${look.italic ? "italic" : ""}`} style={disp(tall ? "5.6cqw" : "4.6cqw")}>{it.title}</E>
                {it.detail && <E as="p" path={`items.${i}.detail`} className={`block ${look.muted}`} style={{ fontSize: tall ? "3.2cqw" : "2.7cqw", marginTop: "0.6cqw" }}>{it.detail}</E>}
              </li>
            ))}
          </ol>
        )}
        {isList && <p className={look.accent} style={{ fontFamily: look.script, fontSize: "6cqw" }}>{c.name}</p>}
        <div className="w-full">{footer}</div>
      </div>
    );
  }

  return (
    <CardFrame kind={kind} profile={profile} vars={tplVars(id, theme, design, vars)} className={`${FONT_VARS} ${rootClass} ${still ? "eu-still" : ""} text-[var(--t-ink)] ${className}`} style={{ fontFamily: look.body }}>
      <style href="eu-base" precedence="default">{EU_BASE_CSS}</style>
      <style href={`eu-${id}`} precedence="default">{css}</style>
      <Grain opacity={0.09} blend="multiply" freq={0.9} />
      {deco?.(shape)}
      {body}
    </CardFrame>
  );
}
