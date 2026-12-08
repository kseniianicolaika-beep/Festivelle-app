"use client";
import type { CSSProperties, ReactNode } from "react";
import { E } from "@/components/designs/Editable";
import type { Design, Kind, SectionId } from "@/lib/templates";
import type { Profile } from "@/lib/profile";
import type { Theme } from "@/lib/themes";
import { occasionInvite, nameParts, isPair } from "@/lib/occasions";
import { t as i18n } from "@/lib/i18n";
import { tplVars, Sections, Countdown, HeroPhoto, Grain } from "../../celebrate/_shared/ui";
import { WF } from "./fonts";
import { famOf, fit, labels, lineFor, dateParts, fmt, mapHref, media, scheduleOf, invocationOf, ratioOf, type CardText } from "./words";

export { E, Sections, Countdown, HeroPhoto, Grain, WF };
export { useScene, useLenis, revealAll, gsap } from "../../celebrate/_shared/motion";

// Shared kit for the world + destinations groups. Each template brings its own art, palette, type, hero and
// opening; this kit only carries the plumbing every bespoke suite needs (vars, editable copy, ordered sections).

/**
 * Root vars: the template's own --t-* palette; a theme the host switched to, design.palette and a font pairing they
 * picked (≠ catalog default) win. Without a custom pairing the --f-* vars are reset so no ancestor leaks in.
 */
export function wVars(id: string, theme: Theme, design: Design | undefined, own: Record<string, string>): CSSProperties {
  const v = tplVars(id, theme, design, own);
  if (!("--f-display" in v)) Object.assign(v, { "--f-display": "initial", "--f-script": "initial", "--f-body": "initial" });
  return v as CSSProperties;
}

/** Card sheet: exact ratio, container-query sizing, vars, language; `still` freezes every animation (PNG/print). */
export function CardShell({ kind, profile, vars, animate, className = "", style, children, prefix }: { kind: Kind; profile: Profile; vars: CSSProperties; animate: boolean; className?: string; style?: CSSProperties; children: ReactNode; prefix: string }) {
  return (
    <div
      lang={profile.language ?? "en"}
      data-kind={kind}
      className={`${WF} w-motion @container relative w-full overflow-hidden ${animate ? `${prefix}-live` : "w-still"} ${className}`}
      style={{ ...vars, aspectRatio: ratioOf(kind), containerType: "inline-size", ...style }}
    >
      <WStyle />
      {children}
    </div>
  );
}

// Openings are CSS-first: keyframes animate FROM a hidden/offset state, the element's own style is the final state.
// So `animation:none` (static PNG export via .w-still, or prefers-reduced-motion on any .w-motion root) shows the
// finished composition with no flash and no JS.
const KIT_CSS = `
.w-still,.w-still *{animation:none!important;transition:none!important}
@media (prefers-reduced-motion: reduce){.w-motion,.w-motion *{animation:none!important;transition:none!important}}
`;
/** Kit rules (static + reduced motion). Put once in every Site root (CardShell already includes it). */
export const WStyle = () => <style href="w-kit" precedence="default">{KIT_CSS}</style>;

export type CopyStyle = Partial<Record<"eyebrow" | "name" | "amp" | "line" | "lead" | "meta" | "footer" | "headline" | "item" | "detail" | "number" | "hashtag" | "invocation", CSSProperties>>;

/** Typographic block for every card kind (sizes in cqw). `orn` sits between names and lead. */
export function CardCopy({ t, s, nameSize = 13, gap = 2.4, orn, amp = "&", align = "center", stacked = true, className = "", style, beforeName, afterMeta, metaRender }: {
  t: CardText; s: CopyStyle; nameSize?: number; gap?: number; orn?: ReactNode; amp?: ReactNode; align?: "center" | "left"; stacked?: boolean; className?: string; style?: CSSProperties; beforeName?: ReactNode; afterMeta?: ReactNode; metaRender?: (t: CardText) => ReactNode;
}) {
  const items = align === "center" ? "center" : "flex-start";
  const col: CSSProperties = { display: "flex", flexDirection: "column", alignItems: items, textAlign: align, gap: `${gap}cqw`, ...style };
  const longest = [t.name.text, t.name2?.text ?? ""].sort((x, y) => y.length - x.length)[0];
  const ns = nameSize * fit(longest);
  const names = (
    <h1 data-c="name" className="m-0 font-normal leading-[0.95]" style={{ fontSize: `${ns}cqw`, ...s.name }}>
      <E path={t.name.path!}>{t.name.text}</E>
      {t.name2 && (
        <>
          {stacked ? <span className="block" style={{ fontSize: "0.42em", lineHeight: 1.3, ...s.amp }}>{amp}</span> : <span style={{ fontSize: "0.6em", margin: "0 .25em", ...s.amp }}>{amp}</span>}
          {stacked ? <E path={t.name2.path!} className="block">{t.name2.text}</E> : <E path={t.name2.path!}>{t.name2.text}</E>}
        </>
      )}
    </h1>
  );
  const meta = metaRender ? metaRender(t) : (t.date || t.where) && (
    <div data-c="meta" style={s.meta}>
      {t.date && <p className="m-0">{[t.date, t.time].filter(Boolean).join(" · ")}</p>}
      {t.where && <p className="m-0">{t.where.path ? <E path={t.where.path}>{t.where.text}</E> : t.where.text}{t.city ? `, ${t.city}` : ""}</p>}
    </div>
  );
  const inv = t.invocation && <p data-c="inv" dir="auto" className="m-0" style={{ fontFamily: "var(--font-deva), serif", ...s.invocation }}>{t.invocation}</p>;
  if (t.mode === "list")
    return (
      <div className={className} style={col}>
        {t.headline && <E path={t.headline.path!} as="h2" className="block" style={s.headline}>{t.headline.text}</E>}
        {orn}
        <ol className="m-0 flex list-none flex-col p-0" style={{ gap: `${gap * 1.1}cqw`, alignItems: items }}>
          {t.items.map((it, i) => (
            <li key={i} data-c="item" style={{ display: "flex", flexDirection: "column", alignItems: items }}>
              <E path={`items.${i}.title`} style={s.item}>{it.title}</E>
              {it.detail && <E path={`items.${i}.detail`} style={s.detail}>{it.detail}</E>}
            </li>
          ))}
        </ol>
        <p data-c="footer" className="m-0" style={s.footer}>{t.name2 ? `${t.name.text} & ${t.name2.text}` : t.name.text}</p>
      </div>
    );
  if (t.mode === "number")
    return (
      <div className={className} style={col}>
        {t.headline && <E path={t.headline.path!} as="p" className="block" style={s.eyebrow}>{t.headline.text}</E>}
        <p data-c="name" className="m-0 leading-none" style={s.number}>{t.number}</p>
        {orn}
        <p data-c="footer" className="m-0" style={s.footer}>{t.name2 ? `${t.name.text} & ${t.name2.text}` : t.name.text}</p>
      </div>
    );
  if (t.mode === "hashtag")
    return (
      <div className={className} style={col}>
        {t.body && <E path={t.body.path!} as="p" className="block" style={s.eyebrow}>{t.body.text}</E>}
        <E path={t.hashtag!.path!} as="p" className="block break-all leading-[1.02]" style={{ fontSize: `${nameSize * 0.62 * fit(t.hashtag!.text, 10)}cqw`, ...s.hashtag }}>{t.hashtag!.text}</E>
        {orn}
        <p data-c="footer" className="m-0" style={s.footer}>{t.name2 ? `${t.name.text} & ${t.name2.text}` : t.name.text}</p>
      </div>
    );
  if (t.mode === "thanks")
    return (
      <div className={className} style={col}>
        <E path={t.headline!.path!} as="h2" className="block" style={{ fontSize: `${nameSize * 0.8}cqw`, ...s.name, ...s.headline }}>{t.headline!.text}</E>
        {orn}
        {t.body && <E path={t.body.path!} as="p" multiline className="block" style={s.lead}>{t.body.text}</E>}
        <p data-c="footer" className="m-0" style={s.footer}>— {t.name2 ? `${t.name.text} & ${t.name2.text}` : t.name.text}</p>
      </div>
    );
  if (t.mode === "greeting")
    return (
      <div className={className} style={col}>
        {t.headline && <E path={t.headline.path!} as="h2" className="block" style={s.headline}>{t.headline.text}</E>}
        {names}
        {orn}
        {t.body && <E path={t.body.path!} as="p" multiline className="block" style={s.lead}>{t.body.text}</E>}
        {t.footer && <E path={t.footer.path!} style={s.footer}>{t.footer.text}</E>}
      </div>
    );
  return (
    <div className={className} style={col}>
      {inv}
      {t.eyebrow && <E path={t.eyebrow.path!} as="p" className="block" style={s.eyebrow}>{t.eyebrow.text}</E>}
      {t.headline && <E path={t.headline.path!} as="p" className="block" style={s.headline}>{t.headline.text}</E>}
      {beforeName}
      {names}
      {t.line && <p data-c="line" className="m-0" style={s.line}>{t.line.text}</p>}
      {orn}
      {t.lead && <E path={t.lead.path!} as="p" multiline className="block" style={s.lead}>{t.lead.text}</E>}
      {meta}
      {afterMeta}
      {t.footer && <E path={t.footer.path!} as="p" className="block" style={s.footer}>{t.footer.text}</E>}
    </div>
  );
}

/** Everything a Site needs, resolved once. */
export function siteInfo(profile: Profile, design?: Design) {
  const [a, b] = nameParts(profile);
  const fam = famOf(profile);
  const pair = fam === "wedding" && isPair(profile);
  return {
    fam, a, b: pair ? b : "", pair, L: labels(profile), line: lineFor(profile),
    invite: profile.inviteLine || (fam === "wedding" && profile.occasion !== "engagement" ? i18n(profile.language).invite : occasionInvite(profile)),
    date: dateParts(profile), when: fmt(profile),
    where: profile.venue || profile.city || "", wherePath: profile.venue ? "profile.venue" : "profile.city",
    schedule: scheduleOf(profile),
    gallery: design?.gallery ?? [],
    info: design?.texts?.body,
    invocation: fam === "wedding" ? invocationOf(design) : null,
    map: mapHref(profile),
  };
}
export type SiteInfo = ReturnType<typeof siteInfo>;

/** A template's look for the shared chapters. Every class string is the template's own. */
export type Skin = {
  head: (n: number, title: string) => ReactNode;
  sec?: string; // section wrapper
  big?: CSSProperties; // display face for large values
  label?: string; // small-caps label class
  panel?: string; // boxed panels (details, rsvp)
  btn?: string; // link buttons
  muted?: string; // muted text class
  photo?: string; // story photo frame class
  galleryItem?: string;
  rowLine?: string; // schedule row divider class
  center?: boolean;
  inviteClass?: string; // invitation line
  countdown?: (d: number) => ReactNode;
  orn?: ReactNode; // ornament after the invitation line
};
type Render = ReactNode | ((n: number) => ReactNode) | null | false;

/** The ordered, hideable, editor-aware website chapters, dressed in the template's skin. `override` replaces any. */
export function Chapters({ profile, design, heroUrl, calendarUrl, rsvp, compact, skin, override = {}, className = "" }: {
  profile: Profile; design?: Design; heroUrl?: string | null; calendarUrl?: string | null; rsvp?: ReactNode; compact?: boolean; skin: Skin; override?: Partial<Record<SectionId, Render>>; className?: string;
}) {
  const i = siteInfo(profile, design);
  const L = i.L;
  const sec = skin.sec ?? "py-16 md:py-24";
  const label = skin.label ?? "text-[11px] uppercase tracking-[0.28em]";
  const muted = skin.muted ?? "text-[var(--t-muted)]";
  const c = skin.center ? "text-center" : "";
  const btn = skin.btn ?? "inline-block border border-current px-6 py-3 text-[11px] uppercase tracking-[0.24em] transition hover:bg-[var(--t-ink)] hover:text-[var(--t-bg)]";
  const panel = skin.panel ?? "border border-[var(--t-ink)]/15 bg-[var(--t-surface)] p-6 md:p-10";
  const venueName = profile.venue || profile.city || "";
  const render: Partial<Record<SectionId, Render>> = {
    invitation: (
      <section className={`${sec} ${c}`}>
        <E as="p" multiline path="profile.inviteLine" className={`mx-auto block max-w-3xl ${skin.inviteClass ?? "text-[1.7rem] leading-[1.35] md:text-[2.4rem]"}`} style={skin.big}>{i.invite}</E>
        {skin.orn && <div data-r className="mt-10 flex justify-center">{skin.orn}</div>}
        {!compact && <Countdown date={profile.date}>{(d) => <div data-r className="mt-10">{skin.countdown ? skin.countdown(d) : <p className={label}><span className="mr-2 text-3xl tabular-nums" style={skin.big}>{d}</span>{L.days}</p>}</div>}</Countdown>}
      </section>
    ),
    story: (profile.story || heroUrl) ? (n: number) => (
      <section className={sec}>
        {skin.head(n, L.story)}
        <div className={`grid items-center gap-10 ${compact ? "" : "md:grid-cols-2"}`}>
          {profile.story && <E as="p" multiline path="profile.story" className={`block whitespace-pre-line text-[1.15rem] leading-[1.75] md:text-[1.25rem] ${c}`}>{profile.story}</E>}
          <div data-r="scale" className={`relative aspect-[4/5] overflow-hidden ${compact ? "mx-auto w-full max-w-sm" : ""} ${skin.photo ?? ""}`}>
            <HeroPhoto url={heroUrl} className="absolute inset-0 h-full w-full object-cover" />
          </div>
        </div>
      </section>
    ) : null,
    details: (profile.date || i.where) ? (n: number) => (
      <section className={sec}>
        {skin.head(n, L.details)}
        <div className={`grid gap-4 ${compact ? "" : "md:grid-cols-3"}`}>
          {[
            { k: L.when, v: i.date ? i.date.dayMonth : i.when, s: i.date ? `${i.date.weekday}, ${i.date.year}` : "" },
            { k: L.time, v: i.schedule[0]?.time || i.schedule[0]?.when || "", s: i.schedule[0]?.title ?? "" },
            { k: L.where, v: i.where, s: profile.venue ? profile.city ?? "" : "", path: i.wherePath },
          ].filter((x) => x.v).map((x, j) => (
            <div key={j} data-r data-d={j * 0.08} className={`${panel} ${c}`}>
              <p className={label}>{x.k}</p>
              {x.path ? <E as="p" path={x.path} className="mt-4 block text-[1.6rem] leading-tight" style={skin.big}>{x.v}</E> : <p className="mt-4 text-[1.6rem] leading-tight" style={skin.big}>{x.v}</p>}
              {x.s && <p className={`mt-1 capitalize ${muted}`}>{x.s}</p>}
            </div>
          ))}
        </div>
        {calendarUrl && <div className={`mt-8 ${c}`}><a data-r href={calendarUrl} className={btn}>{L.calendar} ↗</a></div>}
      </section>
    ) : null,
    schedule: i.schedule.length ? (n: number) => (
      <section className={sec}>
        {skin.head(n, L.schedule)}
        <ol className={`mx-auto max-w-3xl border-t ${skin.rowLine ?? "border-[var(--t-ink)]/15"}`}>
          {i.schedule.map((e, j) => (
            <li key={j} data-r data-d={j * 0.05} className={`grid grid-cols-[6.5rem_1fr] items-baseline gap-4 border-b py-5 md:grid-cols-[9rem_1fr] ${skin.rowLine ?? "border-[var(--t-ink)]/15"}`}>
              <span className="text-lg tabular-nums md:text-xl" style={skin.big}>{e.when || "—"}</span>
              <span>
                <span className="block text-[1.2rem] md:text-[1.45rem]">{e.title}</span>
                {e.where && <span className={`block text-sm ${muted}`}>{e.where}</span>}
              </span>
            </li>
          ))}
        </ol>
      </section>
    ) : null,
    venue: venueName ? (n: number) => (
      <section className={`${sec} ${c}`}>
        {skin.head(n, L.venue)}
        <E as="p" path={i.wherePath} className="block text-[2.2rem] leading-[1.05] md:text-[3.6rem]" style={skin.big}>{venueName}</E>
        {profile.venue && profile.city && <E as="p" path="profile.city" className={`mt-3 block ${label} ${muted}`}>{profile.city}</E>}
        <div className="mt-8"><a data-r href={i.map} target="_blank" rel="noreferrer" className={btn}>{L.directions} ↗</a></div>
      </section>
    ) : null,
    gallery: i.gallery.length ? (n: number) => (
      <section className={sec}>
        {skin.head(n, L.gallery)}
        <div className={`grid grid-cols-2 gap-3 ${compact ? "" : "md:grid-cols-3"}`}>
          {i.gallery.map((g, j) => (
            <div key={g} data-r data-d={(j % 3) * 0.06} className={`aspect-square overflow-hidden ${skin.galleryItem ?? ""}`}>
              <img data-edit-photo="gallery" data-gallery-key={g} src={media(g)} alt="" loading="lazy" className="h-full w-full object-cover" />
            </div>
          ))}
        </div>
      </section>
    ) : null,
    rsvp: rsvp ? (n: number) => (
      <section className={sec}>
        {skin.head(n, L.rsvp)}
        <div data-r className={`mx-auto max-w-2xl ${panel}`}>
          <p className={`mb-6 ${label} ${c}`}>{L.rsvpLead}</p>
          {rsvp}
        </div>
      </section>
    ) : null,
    info: i.info ? (n: number) => (
      <section className={sec}>
        {skin.head(n, L.info)}
        <E as="p" multiline path="texts.body" className={`mx-auto block max-w-3xl whitespace-pre-line text-xl leading-relaxed ${muted} ${c}`}>{i.info}</E>
      </section>
    ) : null,
  };
  for (const [k, v] of Object.entries(override)) render[k as SectionId] = v;
  return <Sections design={design} className={className} render={render as Parameters<typeof Sections>[0]["render"]} />;
}
