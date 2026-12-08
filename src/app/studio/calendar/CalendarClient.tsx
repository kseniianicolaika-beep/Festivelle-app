"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUiLang } from "@/components/UiLang";
import { DATE_KINDS, type DateKind } from "@/lib/date-classify";

export type ClientDate = { id: string; title: string; person: string | null; kind: DateKind; date: string; yearly: boolean; source: string; dismissed: boolean; next: string | null };
type Status = { at: string; ok: boolean; n: number; error?: string };
export type SourceInfo = { composio: boolean; google: boolean; outlook: boolean; contacts: boolean; icsUrl: string | null; status: Record<string, Status>; syncedAt: string | null };

const KIND_LABEL: Record<DateKind, [string, string]> = {
  birthday: ["Birthday", "День рождения"], anniversary: ["Anniversary", "Годовщина"], wedding: ["Wedding / engagement", "Свадьба / помолвка"],
  holiday: ["Holiday", "Праздник"], graduation: ["Graduation", "Выпускной"], baby: ["Baby", "Малыш"], housewarming: ["Housewarming", "Новоселье"], other: ["Other celebration", "Другое"],
};
const SOURCE_LABEL: Record<string, [string, string]> = {
  google: ["Google Calendar", "Google Календарь"], outlook: ["Outlook", "Outlook"], ics: [".ics", ".ics"], manual: ["Added by you", "Добавлено вами"],
  contacts: ["Contacts", "Контакты"], celebration: ["Your celebration", "Ваш праздник"],
};

async function call(url: string, init: RequestInit) {
  const r = await fetch(url, init);
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.ok === false) throw new Error(d.error || `Error ${r.status}`);
  return d;
}
const json = (method: string, body?: unknown): RequestInit => ({ method, headers: { "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });

export function CalendarClient({ dates, sources }: { dates: ClientDate[]; sources: SourceInfo }) {
  const { lang, ru, t } = useUiLang();
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [edit, setEdit] = useState<string | null>(null);
  const [showDismissed, setShowDismissed] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const kindLabel = (k: DateKind) => KIND_LABEL[k][ru ? 1 : 0];
  const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(lang === "ru" ? "ru-RU" : "en-GB", { ...opts, timeZone: "UTC" });

  async function run(key: string, fn: () => Promise<string | void>) {
    setBusy(key);
    setMsg(null);
    try {
      const m = await fn();
      if (m) setMsg(m);
      router.refresh();
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  const upcoming = dates.filter((d) => !d.dismissed && d.next).sort((a, b) => a.next!.localeCompare(b.next!));
  const dismissed = dates.filter((d) => d.dismissed);
  const months = upcoming.reduce<Record<string, ClientDate[]>>((m, d) => ((m[d.next!.slice(0, 7)] ??= []).push(d), m), {});

  const statusLine = (key: string) => {
    const s = sources.status[key];
    if (!s) return null;
    const when = new Date(s.at).toLocaleString(lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    return <span className={`text-xs ${s.ok ? "text-muted" : "text-rose"}`}>{s.ok ? t(`${s.n} dates · ${when}`, `дат: ${s.n} · ${when}`) : t(`Couldn’t sync (${when})`, `Не удалось синхронизировать (${when})`)}</span>;
  };

  return (
    <div className="mt-16 grid gap-8 lg:grid-cols-[1fr_380px]">
      {/* Agenda */}
      <section>
        <h2 className="display text-3xl">{t("Your important dates", "Ваши важные даты")}</h2>
        <p className="mt-1 text-sm text-muted">{t("The next 12 months. Dismiss anything that isn’t yours to celebrate; edits stay when calendars sync again.", "Следующие 12 месяцев. Скройте то, что вам не нужно; правки сохраняются при следующей синхронизации.")}</p>
        {!upcoming.length && <p className="mt-8 font-display text-xl italic text-muted">{t("No dates yet — connect a calendar, import an .ics file or add one by hand.", "Пока нет дат — подключите календарь, импортируйте .ics или добавьте вручную.")}</p>}
        {Object.entries(months).map(([m, list]) => (
          <div key={m} className="mt-8">
            <p className="eyebrow text-rose">{fmt(`${m}-15`, { month: "long", year: "numeric" })}</p>
            <ul className="mt-3 divide-y divide-line rounded-[22px] bg-white/55 backdrop-blur">
              {list.map((d) => (
                <li key={d.id} className="px-4 py-3">
                  {edit === d.id ? (
                    <EditRow d={d} kindLabel={kindLabel} onCancel={() => setEdit(null)} onSave={(p) => run(`e${d.id}`, async () => { await call(`/api/calendar/dates/${d.id}`, json("PATCH", p)); setEdit(null); })} />
                  ) : (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="w-14 shrink-0 text-sm tabular-nums text-ink-soft">{fmt(d.next!, { day: "numeric", month: "short" })}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px]">{d.title}{d.person && !d.title.includes(d.person) ? <span className="text-muted"> · {d.person}</span> : null}</p>
                        <p className="text-xs text-muted">{kindLabel(d.kind)}{d.yearly ? t(" · every year", " · каждый год") : ""} · {(SOURCE_LABEL[d.source] ?? [d.source, d.source])[ru ? 1 : 0]}</p>
                      </div>
                      <button onClick={() => setEdit(d.id)} className="text-xs text-wine hover:underline">{t("Edit", "Изменить")}</button>
                      <button disabled={!!busy} onClick={() => run(`d${d.id}`, () => call(`/api/calendar/dates/${d.id}`, json("PATCH", { dismissed: true })))} className="text-xs text-muted hover:text-ink">{t("Dismiss", "Скрыть")}</button>
                      {d.source === "manual" && <button disabled={!!busy} onClick={() => run(`x${d.id}`, () => call(`/api/calendar/dates/${d.id}`, json("DELETE")))} className="text-xs text-muted hover:text-rose">{t("Delete", "Удалить")}</button>}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {!!dismissed.length && (
          <div className="mt-8">
            <button onClick={() => setShowDismissed((v) => !v)} className="text-sm text-muted hover:text-ink">{showDismissed ? "▾" : "▸"} {t(`Dismissed (${dismissed.length})`, `Скрытые (${dismissed.length})`)}</button>
            {showDismissed && (
              <ul className="mt-3 space-y-2">
                {dismissed.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 text-sm text-muted">
                    <span className="flex-1 truncate">{d.title} · {fmt(d.date, { day: "numeric", month: "short" })}</span>
                    <button disabled={!!busy} onClick={() => run(`r${d.id}`, () => call(`/api/calendar/dates/${d.id}`, json("PATCH", { dismissed: false })))} className="text-xs text-wine hover:underline">{t("Restore", "Вернуть")}</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* Sources + add */}
      <aside className="space-y-6">
        <div className="glass rounded-[28px] p-6">
          <h2 className="display text-2xl">{t("Where dates come from", "Откуда берутся даты")}</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {(["google", "outlook"] as const).map((k) => (
              <li key={k} className="flex items-center justify-between gap-3">
                <div>
                  <p>{SOURCE_LABEL[k][ru ? 1 : 0]}</p>
                  {sources[k] ? statusLine(k) : <span className="text-xs text-muted">{t("Not connected", "Не подключён")}</span>}
                </div>
                {sources[k] ? <span className="text-xs text-emerald-700">✓ {t("Connected", "Подключён")}</span> : <Link href="/studio/settings/connections" className="text-xs text-wine hover:underline">{t("Connect", "Подключить")}</Link>}
              </li>
            ))}
            <li className="flex items-center justify-between gap-3">
              <div><p>{t("Past celebrations", "Прошлые праздники")}</p><span className="text-xs text-muted">{t("Wedding anniversaries and children’s next birthdays", "Годовщины свадеб и следующие дни рождения детей")}</span></div>
              <span className="text-xs text-emerald-700">✓</span>
            </li>
            <li className="flex items-center justify-between gap-3">
              <div><p>{SOURCE_LABEL.contacts[ru ? 1 : 0]}</p><span className="text-xs text-muted">{sources.contacts ? t("Birthdays and anniversaries of your contacts", "Дни рождения и годовщины контактов") : t("Available once you have contacts", "Появится, когда добавите контакты")}</span></div>
              {sources.contacts ? <span className="text-xs text-emerald-700">✓</span> : <Link href="/studio/settings/connections" className="text-xs text-wine hover:underline">{t("Set up", "Настроить")}</Link>}
            </li>
          </ul>
          {!sources.composio && <p className="mt-4 text-xs text-muted">{t("Calendar connections aren’t switched on yet — use an .ics file or link below.", "Подключение календарей пока недоступно — используйте файл или ссылку .ics ниже.")}</p>}
          <button disabled={!!busy} onClick={() => run("sync", async () => { const d = await call("/api/calendar", json("POST")); const n = Object.values(d.counts as Record<string, number>).reduce((a, b) => a + b, 0); return t(`Synced · ${n} dates found`, `Синхронизировано · найдено дат: ${n}`); })} className="btn btn-dark mt-5 w-full !py-2.5 text-sm">
            {busy === "sync" ? t("Syncing…", "Синхронизация…") : t("Sync now", "Синхронизировать")}
          </button>
          {sources.syncedAt && <p className="mt-2 text-center text-xs text-muted">{t("Last sync", "Последняя синхронизация")}: {new Date(sources.syncedAt).toLocaleString(lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>}
        </div>

        <div id="import" className="glass rounded-[28px] p-6">
          <h2 className="display text-2xl">{t("Import from any calendar", "Импорт из любого календаря")}</h2>
          <p className="mt-1 text-xs text-muted">{t("Apple, Yandex, Proton… paste the calendar’s secret iCal address (we re-read it daily), or upload an exported .ics file.", "Apple, Яндекс, Proton… вставьте секретный iCal-адрес календаря (мы перечитываем его ежедневно) или загрузите экспортированный файл .ics.")}</p>
          {sources.icsUrl ? (
            <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl bg-white/60 px-4 py-3 text-sm">
              <div className="min-w-0"><p className="truncate">{sources.icsUrl}</p>{statusLine("ics_url")}</div>
              <button disabled={!!busy} onClick={() => run("unlink", () => call("/api/calendar/ics", json("DELETE")))} className="text-xs text-muted hover:text-rose">{t("Remove", "Удалить")}</button>
            </div>
          ) : (
            <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); run("url", async () => { const d = await call("/api/calendar/ics", json("POST", { url })); setUrl(""); return t(`Linked · ${d.saved} dates`, `Подключено · дат: ${d.saved}`); }); }}>
              <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https:// or webcal://" className="field !py-2.5 text-sm" inputMode="url" required />
              <button disabled={!!busy} className="btn btn-ghost !px-4 !py-2 text-sm">{busy === "url" ? "…" : t("Link", "Добавить")}</button>
            </form>
          )}
          <input ref={fileRef} type="file" accept=".ics,text/calendar" className="hidden" onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            run("file", async () => { const fd = new FormData(); fd.set("file", f); const d = await call("/api/calendar/ics", { method: "POST", body: fd }); return t(`Imported ${d.saved} of ${d.found} entries`, `Импортировано ${d.saved} из ${d.found}`); });
          }} />
          <button disabled={!!busy} onClick={() => fileRef.current?.click()} className="btn btn-ghost mt-3 w-full !py-2.5 text-sm">{busy === "file" ? t("Importing…", "Импорт…") : t("Upload .ics file", "Загрузить файл .ics")}</button>
        </div>

        <AddDate busy={!!busy} kindLabel={kindLabel} onAdd={(p) => run("add", async () => { await call("/api/calendar/dates", json("POST", p)); return t("Added ♥", "Добавлено ♥"); })} />
        {msg && <p role="status" className="rounded-2xl bg-white/70 px-4 py-3 text-sm">{msg}</p>}
      </aside>
    </div>
  );
}

type DatePatch = { title: string; person: string; kind: DateKind; date: string; yearly: boolean };

function DateFields({ v, set, kindLabel }: { v: DatePatch; set: (p: DatePatch) => void; kindLabel: (k: DateKind) => string }) {
  const { t } = useUiLang();
  return (
    <>
      <input value={v.title} onChange={(e) => set({ ...v, title: e.target.value })} placeholder={t("e.g. Mum’s birthday", "напр. День рождения мамы")} className="field !py-2.5 text-sm" maxLength={120} required />
      <input value={v.person} onChange={(e) => set({ ...v, person: e.target.value })} placeholder={t("Who (optional)", "Кто (необязательно)")} className="field !py-2.5 text-sm" maxLength={80} />
      <div className="grid grid-cols-2 gap-2">
        <select value={v.kind} onChange={(e) => set({ ...v, kind: e.target.value as DateKind })} className="field !py-2.5 text-sm">
          {DATE_KINDS.map((k) => <option key={k} value={k}>{kindLabel(k)}</option>)}
        </select>
        <input type="date" value={v.date} onChange={(e) => set({ ...v, date: e.target.value })} className="field !py-2.5 text-sm" required />
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v.yearly} onChange={(e) => set({ ...v, yearly: e.target.checked })} className="h-4 w-4 accent-[#7a1f35]" /> {t("Every year", "Каждый год")}</label>
    </>
  );
}

function AddDate({ busy, kindLabel, onAdd }: { busy: boolean; kindLabel: (k: DateKind) => string; onAdd: (p: DatePatch) => void }) {
  const { t } = useUiLang();
  const blank: DatePatch = { title: "", person: "", kind: "birthday", date: "", yearly: true };
  const [v, setV] = useState(blank);
  return (
    <form className="glass space-y-3 rounded-[28px] p-6" onSubmit={(e) => { e.preventDefault(); onAdd(v); setV(blank); }}>
      <h2 className="display text-2xl">{t("Add a date", "Добавить дату")}</h2>
      <DateFields v={v} set={setV} kindLabel={kindLabel} />
      <button disabled={busy} className="btn btn-dark w-full !py-2.5 text-sm">{t("Add", "Добавить")}</button>
    </form>
  );
}

function EditRow({ d, kindLabel, onSave, onCancel }: { d: ClientDate; kindLabel: (k: DateKind) => string; onSave: (p: DatePatch) => void; onCancel: () => void }) {
  const { t } = useUiLang();
  const [v, setV] = useState<DatePatch>({ title: d.title, person: d.person ?? "", kind: d.kind, date: d.date, yearly: d.yearly });
  return (
    <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); onSave(v); }}>
      <DateFields v={v} set={setV} kindLabel={kindLabel} />
      <div className="flex gap-2">
        <button className="btn btn-dark !px-4 !py-2 text-xs">{t("Save", "Сохранить")}</button>
        <button type="button" onClick={onCancel} className="btn btn-ghost !px-4 !py-2 text-xs">{t("Cancel", "Отмена")}</button>
      </div>
    </form>
  );
}
