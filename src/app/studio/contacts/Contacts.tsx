"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUiLang } from "@/components/UiLang";
import { CONTACT_FIELDS, MAX_IMPORT_ROWS, NO_YEAR, dedupeContacts, guessMapping, hasHeader, mapRows, parseCsvRows, parseVcards, type ContactField, type ContactInput } from "@/lib/contacts-parse";

type C = ContactInput & { id: string; source: string; unsubscribed_at: string | null };
type W = { id: string; name: string; published: boolean };
type Pending = { kind: "csv"; rows: string[][]; header: boolean; mapping: (ContactField | null)[]; file: string } | { kind: "vcard"; contacts: ContactInput[]; file: string };

const FIELD_LABEL: Record<ContactField, [string, string]> = {
  name: ["Full name", "Полное имя"], first_name: ["First name", "Имя"], last_name: ["Last name", "Фамилия"], email: ["E-mail", "Эл. почта"], phone: ["Phone", "Телефон"],
  groups: ["Groups", "Группы"], birthday: ["Birthday", "День рождения"], anniversary: ["Anniversary", "Годовщина"], notes: ["Notes", "Заметки"],
};
const empty = { id: "", name: "", email: "", phone: "", groups: "", birthday: "", anniversary: "", notes: "", subscribed: true };

/** 1904-03-15 → "15 Mar" (year unknown); else locale date. */
function showDate(d: string | null, ru: boolean) {
  if (!d) return "";
  const dt = new Date(`${d}T12:00:00Z`);
  return dt.toLocaleDateString(ru ? "ru-RU" : "en-GB", { day: "numeric", month: "short", ...(d.startsWith(`${NO_YEAR}-`) ? {} : { year: "numeric" }), timeZone: "UTC" });
}
const toInput = (d: string | null) => (d && !d.startsWith(`${NO_YEAR}-`) ? d : d ? `--${d.slice(5)}` : "");

export function Contacts({ ws, editable, weddings, composio, google, outlook }: { ws: string; editable: boolean; weddings: W[]; composio: boolean; google: boolean; outlook: boolean }) {
  const { ru, t } = useUiLang();
  const router = useRouter();
  const [list, setList] = useState<C[]>([]);
  const [groups, setGroups] = useState<{ name: string; n: number }[]>([]);
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("");
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<typeof empty | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [target, setTarget] = useState(weddings[0]?.id ?? "");
  const [groupName, setGroupName] = useState("");

  const load = useCallback(async () => {
    const r = await fetch(`/api/contacts?ws=${ws}`).then((r) => r.json()).catch(() => ({}));
    setList(r.contacts ?? []);
    setGroups(r.groups ?? []);
  }, [ws]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch
    load();
  }, [load]);

  const call = async (url: string, method: string, body: unknown) => {
    setBusy(true);
    const r = await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify({ ws, ...(body as object) }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) setNote(j.error ?? t("Something went wrong", "Что-то пошло не так"));
    return r.ok ? j : null;
  };

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return list.filter((c) => (!group || c.groups.includes(group)) && (!s || c.name.toLowerCase().includes(s) || (c.email ?? "").includes(s) || (c.phone ?? "").includes(s)));
  }, [list, q, group]);
  const allShown = shown.length > 0 && shown.every((c) => sel.has(c.id));
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const imported = (j: { added: number; updated: number }) =>
    setNote(t(`Imported: ${j.added} new, ${j.updated} merged with existing contacts.`, `Импортировано: новых — ${j.added}, объединено с существующими — ${j.updated}.`));

  // Files are parsed here (UTF-8, BOM, "," or ";"), shown with a column mapping, then sent as clean rows.
  const pick = async (f: File) => {
    setNote(null);
    if (f.size > 8_000_000) return setNote(t("That file is too large (8 MB max).", "Файл слишком большой (до 8 МБ)."));
    const text = await f.text();
    if (/\.vcf$/i.test(f.name) || /^\s*BEGIN:VCARD/i.test(text.replace(/^﻿/, ""))) {
      const contacts = parseVcards(text);
      if (!contacts.length) return setNote(t("No contacts found in that vCard file.", "В этом файле vCard нет контактов."));
      return setPending({ kind: "vcard", contacts, file: f.name });
    }
    const rows = parseCsvRows(text);
    if (!rows.length) return setNote(t("That file looks empty.", "Файл пустой."));
    const header = hasHeader(rows);
    const mapping = header ? guessMapping(rows[0]) : rows[0].map((_, i) => (["name", "email", "phone", "groups"] as const)[i] ?? null);
    setPending({ kind: "csv", rows, header, mapping, file: f.name });
  };
  const preview = useMemo(() => {
    if (!pending) return [];
    if (pending.kind === "vcard") return dedupeContacts(pending.contacts);
    return dedupeContacts(mapRows(pending.header ? pending.rows.slice(1) : pending.rows, pending.mapping));
  }, [pending]);
  const dataRows = pending?.kind === "csv" ? (pending.header ? pending.rows.length - 1 : pending.rows.length) : preview.length;

  const doImport = async () => {
    if (!pending || !preview.length) return;
    const j = await call("/api/contacts", "POST", { contacts: preview.slice(0, MAX_IMPORT_ROWS), source: pending.kind });
    if (j) { imported(j); setPending(null); await load(); }
  };
  const providerImport = async (provider: "google" | "outlook") => {
    setNote(t("Reading your contacts…", "Читаем ваши контакты…"));
    const j = await call("/api/contacts/import", "POST", { provider });
    if (j) { if (j.message) setNote(j.message); else imported(j); await load(); }
  };

  const save = async () => {
    if (!form) return;
    const body = { ...form, groups: form.groups };
    const j = form.id ? await call("/api/contacts", "PATCH", body) : await call("/api/contacts", "POST", { contact: body });
    if (j) { setForm(null); setNote(form.id ? t("Saved.", "Сохранено.") : j.added ? t("Contact added ♥", "Контакт добавлен ♥") : t("Already in your contacts — details merged.", "Уже есть в контактах — данные объединены.")); await load(); }
  };
  const del = async (ids: string[]) => {
    if (!ids.length || !confirm(t(`Delete ${ids.length} contact${ids.length === 1 ? "" : "s"}? This can’t be undone.`, `Удалить контактов: ${ids.length}? Это нельзя отменить.`))) return;
    const j = await call("/api/contacts", "DELETE", { ids });
    if (j) { setSel(new Set()); setNote(t(`Deleted ${j.deleted}.`, `Удалено: ${j.deleted}.`)); await load(); }
  };
  const regroup = async (mode: "addGroup" | "removeGroup") => {
    if (!groupName.trim() || !sel.size) return;
    if (await call("/api/contacts", "PATCH", { ids: [...sel], [mode]: groupName.trim() })) { setNote(t("Groups updated.", "Группы обновлены.")); await load(); }
  };
  const toGuests = async () => {
    if (!target || !sel.size) return;
    const j = await call("/api/contacts/to-guests", "POST", { weddingId: target, ids: [...sel] });
    if (j) setNote(j.message);
  };
  const invite = () => {
    if (!target || !sel.size) return;
    try { sessionStorage.setItem("fv-invite-contacts", JSON.stringify([...sel])); } catch { /* private mode */ }
    router.push(`/studio/${target}/invitations?from=contacts`);
  };

  return (
    <div className="mt-8">
      {note && <p role="status" className="mb-4 rounded-2xl bg-white/80 px-4 py-3 text-sm">{note}</p>}

      {editable && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="glass space-y-3 rounded-3xl p-5">
            <p className="font-medium">{t("Import contacts", "Импорт контактов")}</p>
            <p className="text-xs text-muted">{t(`CSV (from Excel, Google or Outlook — commas or semicolons, UTF-8) or vCard (.vcf from iPhone or Android, birthdays included). Up to ${MAX_IMPORT_ROWS.toLocaleString("en")} at a time; the same e-mail is never added twice.`, `CSV (из Excel, Google или Outlook — запятые или точки с запятой, UTF-8) или vCard (.vcf с iPhone или Android, вместе с днями рождения). До ${MAX_IMPORT_ROWS.toLocaleString("ru")} за раз; один адрес не добавляется дважды.`)}</p>
            <div className="flex flex-wrap gap-2">
              <label className="btn btn-dark cursor-pointer !py-2 text-sm">{t("Choose a file", "Выбрать файл")}<input type="file" accept=".csv,.vcf,.txt,text/csv,text/vcard,text/x-vcard" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) pick(f); e.target.value = ""; }} /></label>
              {composio && (google
                ? <button disabled={busy} onClick={() => providerImport("google")} className="btn btn-ghost !py-2 text-sm">{t("From Google Contacts", "Из Google Контактов")}</button>
                : <Link href="/studio/settings/connections" className="btn btn-ghost !py-2 text-sm">{t("Connect Google Contacts", "Подключить Google Контакты")}</Link>)}
              {composio && outlook && <button disabled={busy} onClick={() => providerImport("outlook")} className="btn btn-ghost !py-2 text-sm">{t("From Outlook", "Из Outlook")}</button>}
              <a href={`/api/contacts?ws=${ws}&format=csv`} className="btn btn-ghost !py-2 text-sm">{t("Export CSV", "Скачать CSV")}</a>
            </div>
          </div>
          <div className="glass space-y-2 rounded-3xl p-5">
            <p className="font-medium">{t("Add someone", "Добавить контакт")}</p>
            <p className="text-xs text-muted">{t("Name or e-mail is enough; birthdays and anniversaries help us remind you.", "Достаточно имени или адреса; дни рождения и годовщины помогут не забыть о важном.")}</p>
            <button onClick={() => setForm({ ...empty })} className="btn btn-dark !py-2 text-sm">{t("New contact", "Новый контакт")}</button>
          </div>
        </div>
      )}

      {pending && (
        <section className="glass mt-4 rounded-3xl p-5" aria-label={t("Import preview", "Предпросмотр импорта")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium">{pending.file} · {t(`${preview.length} contacts ready`, `готово контактов: ${preview.length}`)}{dataRows > preview.length ? <span className="text-muted">{t(` (${dataRows - preview.length} rows skipped or merged)`, ` (пропущено или объединено строк: ${dataRows - preview.length})`)}</span> : null}</p>
            <div className="flex gap-2">
              <button onClick={() => setPending(null)} className="btn btn-ghost !py-2 text-sm">{t("Cancel", "Отмена")}</button>
              <button disabled={busy || !preview.length} onClick={doImport} className="btn btn-dark !py-2 text-sm">{t("Import", "Импортировать")}</button>
            </div>
          </div>
          {pending.kind === "csv" && (
            <>
              <label className="mt-3 flex items-center gap-2 text-xs"><input type="checkbox" checked={pending.header} onChange={(e) => setPending({ ...pending, header: e.target.checked })} /> {t("First row is a header", "Первая строка — заголовки")}</label>
              <div className="mt-3 overflow-x-auto">
                <table className="min-w-full text-xs">
                  <thead>
                    <tr>{pending.rows[0].map((h, i) => (
                      <th key={i} className="p-1 text-left align-bottom font-normal">
                        <span className="block truncate text-muted">{pending.header ? h : `#${i + 1}`}</span>
                        <select value={pending.mapping[i] ?? ""} onChange={(e) => { const m = [...pending.mapping]; m[i] = (e.target.value || null) as ContactField | null; setPending({ ...pending, mapping: m }); }} className="field mt-1 !px-2 !py-1 !text-xs">
                          <option value="">{t("— skip —", "— пропустить —")}</option>
                          {CONTACT_FIELDS.map((f) => <option key={f} value={f}>{t(...FIELD_LABEL[f])}</option>)}
                        </select>
                      </th>
                    ))}</tr>
                  </thead>
                  <tbody>{(pending.header ? pending.rows.slice(1) : pending.rows).slice(0, 5).map((r, i) => <tr key={i} className="border-t border-line">{pending.rows[0].map((_, j) => <td key={j} className="max-w-[180px] truncate p-1">{r[j]}</td>)}</tr>)}</tbody>
                </table>
              </div>
            </>
          )}
          <ul className="mt-3 grid gap-1 text-xs sm:grid-cols-2">
            {preview.slice(0, 6).map((c, i) => <li key={i} className="truncate rounded-xl bg-white/70 px-3 py-1.5"><b>{c.name}</b> {c.email ?? ""} {c.birthday ? `· 🎂 ${showDate(c.birthday, ru)}` : ""} {c.groups.length ? `· ${c.groups.join(", ")}` : ""}</li>)}
          </ul>
        </section>
      )}

      {form && (
        <section className="glass mt-4 rounded-3xl p-5">
          <p className="font-medium">{form.id ? t("Edit contact", "Изменить контакт") : t("New contact", "Новый контакт")}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t("Name", "Имя")} className="field !py-2 !text-sm" />
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder={t("E-mail", "Эл. почта")} className="field !py-2 !text-sm" />
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder={t("Phone / WhatsApp", "Телефон / мессенджер")} className="field !py-2 !text-sm" />
            <input value={form.groups} onChange={(e) => setForm({ ...form, groups: e.target.value })} placeholder={t("Groups, comma-separated (Family, Work…)", "Группы через запятую (Семья, Работа…)")} className="field !py-2 !text-sm" />
            <label className="text-xs text-muted">{t("Birthday (or --MM-DD without year)", "День рождения (или --ММ-ДД без года)")}<input value={form.birthday} onChange={(e) => setForm({ ...form, birthday: e.target.value })} placeholder="1990-03-15" className="field mt-1 !py-2 !text-sm" /></label>
            <label className="text-xs text-muted">{t("Anniversary", "Годовщина")}<input value={form.anniversary} onChange={(e) => setForm({ ...form, anniversary: e.target.value })} placeholder="2015-06-20" className="field mt-1 !py-2 !text-sm" /></label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder={t("Notes", "Заметки")} rows={2} className="field !py-2 !text-sm sm:col-span-2" />
            {form.id && <label className="flex items-center gap-2 text-xs sm:col-span-2"><input type="checkbox" checked={!form.subscribed} onChange={(e) => setForm({ ...form, subscribed: !e.target.checked })} /> {t("Don’t e-mail this person", "Не отправлять письма этому человеку")}</label>}
          </div>
          <div className="mt-3 flex gap-2">
            <button disabled={busy} onClick={save} className="btn btn-dark !py-2 text-sm">{t("Save", "Сохранить")}</button>
            <button onClick={() => setForm(null)} className="btn btn-ghost !py-2 text-sm">{t("Cancel", "Отмена")}</button>
          </div>
        </section>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search name, e-mail or phone", "Поиск по имени, адресу или телефону")} aria-label={t("Search", "Поиск")} className="field max-w-xs !py-2 !text-sm" />
        <button onClick={() => setGroup("")} className={`rounded-full px-3 py-1 text-xs ${!group ? "bg-wine text-[#fbeee6]" : "bg-white/60 text-muted"}`}>{t("Everyone", "Все")} · {list.length}</button>
        {groups.map((g) => <button key={g.name} onClick={() => setGroup(g.name === group ? "" : g.name)} className={`rounded-full px-3 py-1 text-xs ${group === g.name ? "bg-wine text-[#fbeee6]" : "bg-white/60 text-muted"}`}>{g.name} · {g.n}</button>)}
      </div>

      {editable && sel.size > 0 && (
        <div className="glass sticky top-2 z-20 mt-3 flex flex-wrap items-center gap-2 rounded-2xl p-3 text-sm">
          <span className="font-medium">{t(`${sel.size} selected`, `выбрано: ${sel.size}`)}</span>
          {weddings.length > 0 && (
            <>
              <select value={target} onChange={(e) => setTarget(e.target.value)} aria-label={t("Celebration", "Праздник")} className="field !w-auto !py-1.5 !text-sm">{weddings.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select>
              <button disabled={busy} onClick={toGuests} className="btn btn-ghost !px-3 !py-1.5 text-sm">{t("Add to guest list", "Добавить в список гостей")}</button>
              <button disabled={busy || !weddings.find((w) => w.id === target)?.published} title={weddings.find((w) => w.id === target)?.published ? "" : t("Publish the celebration first", "Сначала опубликуйте праздник")} onClick={invite} className="btn btn-dark !px-3 !py-1.5 text-sm disabled:opacity-40">{t("Invite by e-mail", "Пригласить по почте")}</button>
            </>
          )}
          <input value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder={t("Group", "Группа")} list="fv-groups" className="field !w-32 !py-1.5 !text-sm" />
          <datalist id="fv-groups">{groups.map((g) => <option key={g.name} value={g.name} />)}</datalist>
          <button disabled={busy} onClick={() => regroup("addGroup")} className="btn btn-ghost !px-3 !py-1.5 text-sm">{t("Add to group", "В группу")}</button>
          <button disabled={busy} onClick={() => regroup("removeGroup")} className="btn btn-ghost !px-3 !py-1.5 text-sm">{t("Remove from group", "Из группы")}</button>
          <button disabled={busy} onClick={() => del([...sel])} className="ml-auto rounded-full px-3 py-1.5 text-sm text-rose hover:bg-white/60">{t("Delete", "Удалить")}</button>
        </div>
      )}

      <div className="glass mt-4 overflow-hidden rounded-3xl">
        {shown.length > 0 && editable && (
          <label className="flex items-center gap-3 border-b border-line px-5 py-2 text-xs text-muted">
            <input type="checkbox" checked={allShown} onChange={() => setSel(allShown ? new Set() : new Set(shown.map((c) => c.id)))} /> {t("Select all shown", "Выбрать всех на экране")}
          </label>
        )}
        <ul className="divide-y divide-line">
          {shown.slice(0, 1000).map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
              {editable && <input type="checkbox" checked={sel.has(c.id)} onChange={() => toggle(c.id)} aria-label={c.name} />}
              <div className="min-w-0 flex-1">
                <p className="font-medium">{c.name}{c.unsubscribed_at && <span className="ml-2 rounded-full bg-white/80 px-2 py-0.5 text-[10px] text-muted">{t("unsubscribed", "отписан")}</span>}</p>
                <p className="truncate text-xs text-muted">{[c.email, c.phone, c.birthday && `🎂 ${showDate(c.birthday, ru)}`, c.anniversary && `💍 ${showDate(c.anniversary, ru)}`, c.groups.join(", ")].filter(Boolean).join(" · ")}</p>
              </div>
              {editable && (
                <span className="flex gap-1">
                  <button onClick={() => setForm({ id: c.id, name: c.name, email: c.email ?? "", phone: c.phone ?? "", groups: c.groups.join(", "), birthday: toInput(c.birthday), anniversary: toInput(c.anniversary), notes: c.notes ?? "", subscribed: !c.unsubscribed_at })} className="rounded-full border border-line px-3 py-1 text-xs hover:border-rose">{t("Edit", "Изменить")}</button>
                  <button onClick={() => del([c.id])} className="rounded-full px-2 py-1 text-xs text-muted hover:text-rose">{t("Delete", "Удалить")}</button>
                </span>
              )}
            </li>
          ))}
        </ul>
        {shown.length > 1000 && <p className="px-5 py-3 text-center text-xs text-muted">{t("Showing the first 1,000 — search to narrow down.", "Показаны первые 1000 — уточните поиск.")}</p>}
        {!list.length && <p className="py-12 text-center font-display text-2xl italic text-muted">{t("No contacts yet — import a file or add someone.", "Контактов пока нет — загрузите файл или добавьте человека.")}</p>}
      </div>
    </div>
  );
}
