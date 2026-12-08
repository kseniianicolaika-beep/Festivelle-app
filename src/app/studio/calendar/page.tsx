import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/server";
import { sql } from "@/lib/db";
import { isAdmin } from "@/lib/admin";
import { activeWorkspace } from "@/lib/workspace";
import { Wash } from "@/components/fx/Wash";
import { Reveal } from "@/components/fx/Reveal";
import { WhatsNext } from "@/components/WhatsNext";
import { StudioNav } from "../StudioNav";
import { tr, uiLang } from "@/lib/ui-lang";
import { whatsNextFor } from "@/lib/calendar-route";
import { listDates, type DateRecord } from "@/lib/important-dates";
import { composioEnabled, connections } from "@/lib/composio";
import { CalendarClient, type SourceInfo } from "./CalendarClient";

// /studio/calendar — "What's next": suggestions for the next 90 days, the agenda of important dates, where they come
// from (Google / Outlook via Composio, .ics file or secret link, contacts, past celebrations) and manual dates.
export default async function CalendarPage() {
  const user = await currentUser();
  if (!user) redirect("/auth/sign-in?next=/studio/calendar");
  const { current, list } = await activeWorkspace(user);
  const lang = await uiLang();
  const t = tr(lang);
  const next = await whatsNextFor(user, current.id, { limit: 12, horizon: 90 });
  const dates: DateRecord[] = next ? await listDates(user.id).catch(() => []) : [];
  const [enabled, conns, contacts] = await Promise.all([
    composioEnabled().catch(() => false),
    connections(user.id).catch(() => []),
    sql`SELECT to_regclass('public.contacts') IS NOT NULL AS ok`.then((r) => !!r[0]?.ok).catch(() => false),
  ]);
  const st = next?.state;
  const icsUrl = st?.ics_url ? new URL(st.ics_url) : null;
  const sources: SourceInfo = {
    composio: enabled,
    google: conns.some((c) => c.toolkit === "googlecalendar"),
    outlook: conns.some((c) => c.toolkit === "outlook"),
    contacts,
    // The secret link is shown masked: host + the last few characters only.
    icsUrl: icsUrl ? `${icsUrl.host}/…${icsUrl.pathname.slice(-6)}` : null,
    status: (st?.status ?? {}) as SourceInfo["status"],
    syncedAt: st?.synced_at ? new Date(st.synced_at).toISOString() : null,
  };
  return (
    <main className="relative min-h-dvh overflow-x-clip">
      <Wash />
      <StudioNav current={current} list={list} email={user.email} admin={isAdmin(user)} active="calendar" />
      <div className="relative z-10 mx-auto max-w-[1320px] px-5 pb-28 pt-10 md:px-10">
        <Reveal>
          <p className="kicker text-rose">{t("Calendar", "Календарь")}</p>
          <h1 className="t-h1 mt-5">{t("What’s ", "Что ")}<em className="text-rose">{t("next", "впереди")}</em></h1>
          <p className="mt-4 max-w-2xl text-ink-soft">{t("Birthdays, anniversaries and holidays from your calendars and past celebrations — each with three designs to start from.", "Дни рождения, годовщины и праздники из ваших календарей и прошлых праздников — к каждому три дизайна для начала.")}</p>
        </Reveal>
        {next ? <WhatsNext items={next.items} lang={lang} hasOwnDates={next.hasOwnDates} /> : <p className="mt-12 text-muted">{t("Calendar isn’t available right now. Please try again later.", "Календарь сейчас недоступен. Попробуйте позже.")}</p>}
        {next && <CalendarClient dates={dates.map(({ id, title, person, kind, date, yearly, source, dismissed, next: n }) => ({ id, title, person, kind, date, yearly, source, dismissed, next: n }))} sources={sources} />}
      </div>
    </main>
  );
}
