import Link from "next/link";
import type { Suggestion } from "@/lib/recommend";
import type { UiLang } from "@/lib/ui-lang";
import { themeById, themeVars } from "@/lib/themes";
import { Motif } from "@/components/Motif";

// "What's next" cards (server component): the day, why it's here, 3 templates and the three ways to start.
// Used on the studio home (compact, top 3) and on /studio/calendar (full list).

const KIND_RU: Record<string, string> = { birthday: "день рождения", anniversary: "годовщина", wedding: "свадьба", holiday: "праздник", graduation: "выпускной", baby: "малыш", housewarming: "новоселье", other: "событие" };

export function dayLabel(iso: string, lang: UiLang) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
}
export function inDays(days: number, lang: UiLang) {
  if (lang === "ru") return days === 0 ? "сегодня" : days === 1 ? "завтра" : `через ${days} дн.`;
  return days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`;
}

function heading(s: Suggestion, lang: UiLang) {
  const t = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const title = lang === "ru" && s.titleRu ? s.titleRu : s.title;
  const age = s.age ? (s.kind === "anniversary" ? t(` · ${s.age} years`, ` · ${s.age} лет`) : t(` · turns ${s.age}`, ` · исполняется ${s.age}`)) : "";
  return `${title}${age}`;
}

export function WhatsNext({ items, lang, compact = false, hasOwnDates }: { items: Suggestion[]; lang: UiLang; compact?: boolean; hasOwnDates: boolean }) {
  const t = (en: string, ru: string) => (lang === "ru" ? ru : en);
  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker text-rose">{t("What’s next", "Что впереди")}</p>
          <h2 className="display mt-2 text-3xl">{t("Coming up in the next weeks", "Ближайшие недели")}</h2>
        </div>
        {compact && <Link href="/studio/calendar" className="text-sm text-wine underline-offset-4 hover:underline">{t("All dates & calendars →", "Все даты и календари →")}</Link>}
      </div>
      {!hasOwnDates && (
        <div className="glass mt-6 flex flex-col gap-3 rounded-[26px] p-5 sm:flex-row sm:items-center">
          <p className="flex-1 text-sm text-ink-soft">{t("Connect your calendar and we’ll remember birthdays, anniversaries and holidays for you — with design ideas three weeks ahead.", "Подключите календарь — и мы напомним о днях рождения, годовщинах и праздниках, с идеями дизайна за три недели.")}</p>
          <div className="flex gap-2">
            <Link href="/studio/settings/connections" className="btn btn-dark !px-5 !py-2.5 text-sm">{t("Connect a calendar", "Подключить календарь")}</Link>
            {compact && <Link href="/studio/calendar#import" className="btn btn-ghost !px-5 !py-2.5 text-sm">{t("Import .ics", "Импорт .ics")}</Link>}
          </div>
        </div>
      )}
      {!items.length && <p className="mt-6 font-display text-xl italic text-muted">{t("Nothing in the next weeks — add a date or connect a calendar.", "В ближайшие недели ничего нет — добавьте дату или подключите календарь.")}</p>}
      <div className={`mt-6 grid gap-5 ${compact ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
        {items.map((s) => (
          <article key={s.key} className="glass flex flex-col rounded-[28px] p-5">
            <div className="flex items-start gap-4">
              <div className="flex w-16 shrink-0 flex-col items-center rounded-2xl bg-wine/90 py-2 text-[#fbeee6]">
                <span className="text-2xl leading-none">{s.date.slice(8, 10)}</span>
                <span className="mt-1 text-[10px] uppercase tracking-[.18em]">{new Date(`${s.date}T12:00:00Z`).toLocaleDateString(lang === "ru" ? "ru-RU" : "en-GB", { month: "short", timeZone: "UTC" })}</span>
              </div>
              <div className="min-w-0">
                <p className="display text-xl leading-tight">{heading(s, lang)}</p>
                <p className="mt-1 text-xs text-muted">
                  {dayLabel(s.date, lang)} · {inDays(s.days, lang)} · {s.origin === "date" ? (lang === "ru" ? KIND_RU[s.kind] : s.kind) : s.origin === "season" ? t("season", "сезон") : t("public holiday", "праздник")}
                </p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {s.templates.map((tpl) => {
                const th = themeById(tpl.theme);
                return (
                  <a key={tpl.id} href={`/start?template=${encodeURIComponent(tpl.id)}&product=invite&lang=${lang}${s.holiday ? `&holiday=${encodeURIComponent(s.holiday)}` : ""}`} style={themeVars(th)} title={tpl.blurb}
                    className="paper-tex group flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[6px] bg-[var(--t-bg)] p-2 text-[var(--t-ink)] ring-1 ring-[var(--t-gold)]/30 transition hover:-translate-y-1">
                    <Motif theme={th} motif={tpl.motif} className="mx-auto mt-2 w-full max-w-[90px]" />
                    <span className="display text-center text-[13px] leading-tight">{tpl.name}</span>
                  </a>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={s.links.invite} className="btn btn-dark !px-4 !py-2 text-[13px]">{t("Create invitation", "Создать приглашение")}</a>
              <a href={s.links.website} className="btn btn-ghost !px-4 !py-2 text-[13px]">{t("Create website", "Создать сайт")}</a>
              {s.links.greeting && <a href={s.links.greeting} className="btn btn-ghost !px-4 !py-2 text-[13px]">{t("Send a greeting", "Отправить открытку")}</a>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
