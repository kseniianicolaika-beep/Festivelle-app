"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useUiLang } from "@/components/UiLang";

type G = {
  id: string; name: string; email: string | null; phone: string | null; household: string | null; events: string[] | null; plus_ones: number;
  lang: string | null; notes: string | null; status: string; link: string | null; opened_at: string | null; reminded_at: string | null;
  rsvp_phone?: string | null; rsvp_email?: string | null;
  attending: boolean | null; party_size: number | null; meal: string | null; dietary: string | null; plus_one_name: string | null; rsvp_events: Record<string, boolean> | null; message: string | null;
};
type Photo = { id: string; key: string; uploader: string | null; approved: boolean };

const invite = (lang: string, names: string, first: string, link: string) =>
  lang === "ru" ? `${first}, вы приглашены ✨ ${names}\n${link}` : lang === "hi" ? `${first}, आप आमंत्रित हैं ✨ ${names}\n${link}` : `Dear ${first}, you're invited ✨ ${names}\n${link}`;

export function GuestManager({ weddingId, editable, published, events, names, lang, email, guestPhotos, showGuestNames = false }: { weddingId: string; editable: boolean; published: boolean; events: string[]; names: string; lang: string; email: boolean; guestPhotos: boolean; showGuestNames?: boolean }) {
  const api = `/api/weddings/${weddingId}/guests`;
  const { lang: ui, t } = useUiLang();
  // Guest privacy on the public page (weddings.profile.privacy): names hidden unless the hosts switch them on.
  const [showNames, setShowNames] = useState(showGuestNames);
  const savePrivacy = async (on: boolean) => {
    setShowNames(on);
    const r = await fetch(`/api/weddings/${weddingId}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ privacy: { showGuestNames: on } }) });
    if (!r.ok) { setShowNames(!on); setNote(t("Couldn’t save the privacy setting.", "Не удалось сохранить настройку приватности.")); }
  };
  const removeGuest = async (g: { id: string; name: string }) => {
    if (!confirm(t(`Delete ${g.name} and all their data (contact details, RSVP, notes)? This can’t be undone.`, `Удалить гостя ${g.name} и все его данные (контакты, ответ, заметки)? Это нельзя отменить.`))) return;
    if (await call(`${api}?guest=${g.id}`, "DELETE")) setNote(t(`${g.name} and their data were deleted.`, `Гость ${g.name} и его данные удалены.`));
  };
  // After an RSVP: keep the guest in the workspace's address book (Contacts) for future celebrations.
  const saveContacts = (guestIds: string[]) => call("/api/contacts", "POST", { fromWedding: weddingId, guestIds });
  // Russian studio or a Russian celebration: MAX leads the messengers (MAX, Telegram, WhatsApp).
  const ruShare = ui === "ru" || lang === "ru";
  const [guests, setGuests] = useState<G[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const [csv, setCsv] = useState("");
  const [filter, setFilter] = useState<"all" | "yes" | "no" | "waiting">("all");
  const [form, setForm] = useState({ name: "", email: "", phone: "", household: "", plus_ones: 0, events: [] as string[] });

  const load = useCallback(async () => {
    const j = await fetch(api).then((r) => r.json());
    setGuests(j.guests ?? []);
    if (guestPhotos) setPhotos((await fetch(`${api}/photos`).then((r) => r.json())).photos ?? []);
  }, [api, guestPhotos]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch
    load();
  }, [load]);

  const call = async (url: string, method: string, body?: unknown) => {
    const r = await fetch(url, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) setNote(j.error ?? t("Something went wrong", "Что-то пошло не так"));
    else if (j.message) setNote(j.message);
    else if (j.added) setNote(t(`Added ${j.added} guest${j.added === 1 ? "" : "s"} ♥`, `Добавлено гостей: ${j.added} ♥`));
    await load();
    return r.ok;
  };

  const stats = useMemo(() => {
    const yes = guests.filter((g) => g.attending === true);
    return {
      invited: guests.length,
      coming: yes.reduce((n, g) => n + (g.party_size ?? 1), 0),
      declined: guests.filter((g) => g.attending === false).length,
      waiting: guests.filter((g) => g.attending == null).length,
      perEvent: events.map((e) => [e, yes.filter((g) => !g.rsvp_events || g.rsvp_events[e]).filter((g) => !g.events || g.events.includes(e)).reduce((n, g) => n + (g.party_size ?? 1), 0)] as const),
      meals: Object.entries(yes.reduce<Record<string, number>>((m, g) => (g.meal ? ((m[g.meal] = (m[g.meal] ?? 0) + (g.party_size ?? 1)), m) : m), {})),
    };
  }, [guests, events]);

  const shown = guests.filter((g) => filter === "all" || (filter === "yes" ? g.attending === true : filter === "no" ? g.attending === false : g.attending == null));
  const households = Object.entries(shown.reduce<Record<string, G[]>>((h, g) => ((h[g.household || g.name] ??= []).push(g), h), {}));

  return (
    <div className="mt-8">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {([[t("Invited", "Приглашены"), stats.invited], [t("Coming", "Придут"), stats.coming], [t("Declined", "Не смогут"), stats.declined], [t("Waiting", "Ждём ответа"), stats.waiting]] as const).map(([k, v]) => (
          <div key={k} className="glass rounded-3xl p-5"><p className="eyebrow text-muted">{k}</p><p className="display mt-1 text-4xl">{v}</p></div>
        ))}
      </div>
      {(stats.perEvent.length > 1 || stats.meals.length > 0) && (
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {stats.perEvent.map(([e, n]) => <span key={e} className="rounded-full bg-white/70 px-3 py-1">{e}: {t(`${n} coming`, `придут: ${n}`)}</span>)}
          {stats.meals.map(([m, n]) => <span key={m} className="rounded-full bg-blush/40 px-3 py-1">{m}: {n}</span>)}
        </div>
      )}

      {note && <p className="mt-4 rounded-2xl bg-white/80 px-4 py-3 text-sm">{note}</p>}

      {editable && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <form onSubmit={async (e) => { e.preventDefault(); if (await call(api, "POST", { guest: form })) setForm({ name: "", email: "", phone: "", household: form.household, plus_ones: 0, events: [] }); }} className="glass space-y-2 rounded-3xl p-5">
            <p className="font-medium">{t("Add a guest", "Добавить гостя")}</p>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t("Name", "Имя")} className="field !py-2 !text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder={t("Email", "Эл. почта")} className="field !py-2 !text-sm" />
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder={t("WhatsApp / phone", "Телефон / мессенджер")} className="field !py-2 !text-sm" />
              <input value={form.household} onChange={(e) => setForm({ ...form, household: e.target.value })} placeholder={t("Household (e.g. The Ivanovs)", "Семья (например, Ивановы)")} className="field !py-2 !text-sm" />
              <input type="number" min={0} max={10} value={form.plus_ones} onChange={(e) => setForm({ ...form, plus_ones: Number(e.target.value) })} title={t("Plus-ones allowed", "Сколько спутников можно взять")} className="field !py-2 !text-sm" />
            </div>
            {events.length > 1 && (
              <div className="flex flex-wrap gap-1.5 text-xs">
                <span className="text-muted">{t("Invited to:", "Приглашён на:")}</span>
                {events.map((ev) => {
                  const on = form.events.includes(ev);
                  return <button type="button" key={ev} onClick={() => setForm({ ...form, events: on ? form.events.filter((x) => x !== ev) : [...form.events, ev] })} className={`rounded-full border px-2.5 py-0.5 ${on ? "border-rose bg-rose text-white" : "border-line"}`}>{ev}</button>;
                })}
                <span className="text-muted">{form.events.length ? "" : t("(all)", "(на все)")}</span>
              </div>
            )}
            <button className="btn btn-dark w-full !py-2">{t("Add", "Добавить")}</button>
          </form>
          <div className="glass space-y-2 rounded-3xl p-5">
            <p className="font-medium">{t("Import from a spreadsheet", "Импорт из таблицы")}</p>
            <p className="text-xs text-muted">{t("Paste CSV with a header row: ", "Вставьте CSV со строкой заголовков: ")}<code>name,email,phone,household,events,plus_ones</code>{t(" (events separated by ", " (события через ")}<code>|</code>{t("), or choose a .csv file.", "), или выберите файл .csv.")}</p>
            <textarea value={csv} onChange={(e) => setCsv(e.target.value)} rows={4} placeholder={"name,email,phone,household,events,plus_ones\nOlga Ivanova,olga@example.ru,+79161234567,The Ivanovs,Mehendi|Wedding,1"} className="field !py-2 !text-xs" />
            <div className="flex flex-wrap gap-2">
              <button onClick={async () => { if (csv.trim() && (await call(api, "POST", { csv }))) setCsv(""); }} className="btn btn-dark !py-2">{t("Import", "Импортировать")}</button>
              <label className="btn btn-ghost cursor-pointer !py-2">{t("Choose file", "Выбрать файл")}<input type="file" accept=".csv,text/csv" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) await call(api, "POST", { csv: await f.text() }); }} /></label>
              <a href={`${api}?format=csv`} className="btn btn-ghost !py-2">{t("Export CSV", "Скачать CSV")}</a>
              <a href={`${api}?format=csv&what=replies`} className="btn btn-ghost !py-2" title={t("Every reply, including people who answered without a personal link", "Все ответы, включая гостей без личной ссылки")}>{t("Export all replies", "Скачать все ответы")}</a>
              {published && <button onClick={() => call(`${api}/remind`, "POST")} disabled={!email} title={email ? "" : t("Email isn't configured — use WhatsApp/Telegram", "Почта не настроена — напишите через MAX, Telegram или WhatsApp")} className="btn btn-ghost !py-2 disabled:opacity-40">{t("Remind non-responders", "Напомнить тем, кто не ответил")}</button>}
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 flex gap-1 text-sm">
        {(["all", "yes", "no", "waiting"] as const).map((f) => <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-1.5 capitalize ${filter === f ? "bg-wine text-[#fbeee6]" : "text-muted hover:bg-white/60"}`}>{f === "yes" ? t("Coming", "Придут") : f === "no" ? t("Declined", "Не смогут") : f === "all" ? t("all", "все") : t("waiting", "ждём ответа")}</button>)}
      </div>

      <div className="mt-4 space-y-4">
        {households.map(([h, members]) => (
          <div key={h} className="glass rounded-3xl p-4">
            {members.length > 1 || members[0].household ? <p className="display mb-2 px-1 text-xl">{h}</p> : null}
            <ul className="divide-y divide-line">
              {members.map((g) => {
                const first = g.name.split(" ")[0];
                const text = g.link ? encodeURIComponent(invite(g.lang ?? lang, names, first, g.link)) : "";
                return (
                  <li key={g.id} className="flex flex-wrap items-center justify-between gap-3 px-1 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium">{g.name}{g.plus_ones ? <span className="text-muted"> +{g.plus_ones}</span> : null}</p>
                      <p className="truncate text-xs text-muted">{[g.email, g.phone, g.events?.length ? `${t("Invited", "Приглашён")}: ${g.events.join(", ")}` : null, g.opened_at ? t("opened ✓", "открыл ✓") : null].filter(Boolean).join(" · ")}</p>
                      {g.attending != null && (
                        <p className="text-xs">
                          <span className={g.attending ? "text-emerald-700" : "text-muted"}>{g.attending ? `${t("Coming", "Придёт")} · ${g.party_size}` : t("Can’t come", "Не сможет")}</span>
                          {[g.plus_one_name && `${t("with", "с")} ${g.plus_one_name}`, g.rsvp_phone && g.rsvp_phone !== g.phone && `☎ ${g.rsvp_phone}`, g.rsvp_email && g.rsvp_email.toLowerCase() !== (g.email ?? "").toLowerCase() && g.rsvp_email, g.meal, g.dietary, g.rsvp_events && Object.entries(g.rsvp_events).filter(([, v]) => v).map(([k]) => k).join(", ")].filter(Boolean).map((x) => ` · ${x}`)}
                          {g.message && <span className="block text-muted">“{g.message}”</span>}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {published && g.link && (
                        <>
                          <button onClick={() => { navigator.clipboard.writeText(g.link!); setNote(t(`Copied ${first}’s personal link`, `Личная ссылка для ${first} скопирована`)); }} className="rounded-full border border-line px-3 py-1 text-xs hover:border-rose">{t("Copy link", "Копировать ссылку")}</button>
                          {ruShare && <a target="_blank" rel="noopener noreferrer" href={`https://max.ru/:share?text=${text}`} className="rounded-full border border-line px-3 py-1 text-xs hover:border-rose">MAX</a>}
                          {!ruShare && <a target="_blank" href={`https://wa.me/${g.phone?.replace(/^\+/, "") ?? ""}?text=${text}`} className="rounded-full border border-line px-3 py-1 text-xs hover:border-rose">WhatsApp</a>}
                          <a target="_blank" href={`https://t.me/share/url?url=${encodeURIComponent(g.link)}&text=${text}`} className="rounded-full border border-line px-3 py-1 text-xs hover:border-rose">Telegram</a>
                          {ruShare && <a target="_blank" href={`https://wa.me/${g.phone?.replace(/^\+/, "") ?? ""}?text=${text}`} className="rounded-full border border-line px-3 py-1 text-xs hover:border-rose">WhatsApp</a>}
                        </>
                      )}
                      {editable && g.attending != null && g.email && <button onClick={() => saveContacts([g.id])} title={t("Save to this workspace’s contacts", "Сохранить в контакты пространства")} className="rounded-full border border-line px-3 py-1 text-xs hover:border-rose">{t("Save to contacts", "В контакты")}</button>}
                      {editable && <button onClick={() => removeGuest(g)} title={t("Delete this guest and their data", "Удалить гостя и его данные")} className="rounded-full px-2 py-1 text-xs text-muted hover:text-rose">{t("Delete", "Удалить")}</button>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {!guests.length && <p className="py-10 text-center font-display text-2xl italic text-muted">{t("No guests yet — add them above or import a list.", "Гостей пока нет — добавьте их выше или загрузите список.")}</p>}
        {!published && guests.length > 0 && <p className="text-center text-sm text-muted">{t("Personal links and sending unlock once your site is published.", "Личные ссылки и рассылка откроются, как только сайт будет опубликован.")}</p>}
      </div>

      <section className="glass mt-12 rounded-3xl p-5">
        <h2 className="display text-3xl">{t("Guests’ privacy", "Приватность гостей")}</h2>
        <p className="mt-1 text-sm text-muted">{t("Your guest list, replies, emails and phone numbers are only visible to you and your team. They are never shown on your public page.", "Список гостей, ответы, email и телефоны видите только вы и ваша команда. На публичной странице они не показываются.")}</p>
        <label className="mt-4 flex items-start gap-3 text-sm">
          <input type="checkbox" checked={showNames} disabled={!editable} onChange={(e) => savePrivacy(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#7a1f35]" />
          <span>{t("Show guests’ first names under their photos in the public gallery", "Показывать имена гостей под их фото в публичной галерее")} <span className="block text-xs text-muted">{t("Off by default. Only first names, never surnames or contact details.", "По умолчанию выключено. Только имена, без фамилий и контактов.")}</span></span>
        </label>
        <p className="mt-4 text-xs text-muted">{t("A guest asks you to delete their data? Use “Delete” next to their name: it removes their contact details, RSVP and notes. Guests can also write to us at ", "Гость просит удалить его данные? Нажмите «Удалить» рядом с его именем: удалятся контакты, ответ и заметки. Гости также могут обратиться к нам через ")}<a className="underline" href={`/privacy-request?lang=${ui}`} target="_blank" rel="noopener noreferrer">{t("the privacy request form", "форму запроса о данных")}</a>.</p>
      </section>

      {guestPhotos && (
        <section className="mt-12">
          <h2 className="display text-3xl">{t("Guest photos", "Фото от гостей")}</h2>
          <p className="text-sm text-muted">{t("Photos guests share appear on your site only after you approve them.", "Фото, которыми делятся гости, появятся на сайте только после вашего одобрения.")}</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {photos.map((p) => (
              <figure key={p.id} className={`overflow-hidden rounded-2xl bg-white ${p.approved ? "" : "ring-2 ring-amber-300"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/media?key=${encodeURIComponent(p.key)}`} alt="" className="aspect-square w-full object-cover" />
                <figcaption className="flex items-center justify-between px-3 py-2 text-xs">
                  <span className="truncate text-muted">{p.uploader ?? t("Guest", "Гость")}</span>
                  {editable && (
                    <span className="flex gap-2">
                      <button onClick={() => call(`${api}/photos`, "PATCH", { id: p.id, approved: !p.approved })} className="text-wine underline">{p.approved ? t("Hide", "Скрыть") : t("Approve", "Одобрить")}</button>
                      <button onClick={() => call(`${api}/photos?photo=${p.id}`, "DELETE")} className="text-muted">×</button>
                    </span>
                  )}
                </figcaption>
              </figure>
            ))}
            {!photos.length && <p className="col-span-full text-sm text-muted">{t("None yet.", "Пока нет.")}</p>}
          </div>
        </section>
      )}
    </div>
  );
}
