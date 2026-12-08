"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useUiLang } from "@/components/UiLang";
import { renderInviteEmail, type InviteEmailTheme } from "@/lib/invite-email";

type Sender = "festivelle" | "gmail" | "outlook";
type Guest = { id: string; name: string; email: string | null; status: string; sent_at: string | null; replied: boolean; unsubscribed: boolean; household: string | null };
type Contact = { id: string; name: string; email: string; groups: string[]; unsubscribed: boolean };
type JobRow = { id: string; sender: Sender; subject: string; status: "running" | "paused" | "done" | "cancelled"; note: string | null; total: number; created_at: string; sent: number; failed: number; skipped: number; queued: number };
type Failed = { id: string; email: string; name: string; status: string; error: string | null };
type Data = {
  canSend: boolean; editable: boolean; senders: Record<Sender, boolean> & { composio: boolean }; caps: Record<Sender, number>; max: Record<Sender, number>; today: Record<Sender, number>;
  me: { name: string; email: string }; guests: Guest[]; contacts: Contact[]; jobs: JobRow[]; failed: Failed[];
};

const LANGS = [["en", "English"], ["ru", "Русский"], ["hi", "हिन्दी"], ["es", "Español"], ["fr", "Français"], ["de", "Deutsch"], ["it", "Italiano"], ["pt", "Português"], ["uk", "Українська"], ["kk", "Қазақша"], ["tr", "Türkçe"], ["ar", "العربية"]] as const;
const SENDER_NAME: Record<Sender, [string, string]> = { festivelle: ["From Festivelle", "От Festivelle"], gmail: ["From my Gmail", "С моего Gmail"], outlook: ["From my Outlook", "С моего Outlook"] };

export function MassInvite({ weddingId, names, theme, cardUrl, siteLink, defaultLang, defaultButton, fromContacts = false }: { weddingId: string; names: string; theme: InviteEmailTheme; cardUrl: string; siteLink: string; defaultLang: string; defaultButton: string; fromContacts?: boolean }) {
  const { ru, t } = useUiLang();
  const api = `/api/weddings/${weddingId}/invitations`;
  const [data, setData] = useState<Data | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  // Recipients
  const [tab, setTab] = useState<"guests" | "contacts" | "groups">(fromContacts ? "contacts" : "guests");
  const [guestFilter, setGuestFilter] = useState<"" | "all" | "not_invited" | "waiting">("");
  const [guestSel, setGuestSel] = useState<Set<string>>(new Set());
  const [contactSel, setContactSel] = useState<Set<string>>(new Set());
  const [groupSel, setGroupSel] = useState<Set<string>>(new Set());
  const [cq, setCq] = useState("");
  // Message
  const [tone, setTone] = useState("warm");
  const [lang, setLang] = useState(defaultLang);
  const [length, setLength] = useState("medium");
  const [wish, setWish] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [button, setButton] = useState(defaultButton);
  const [sender, setSender] = useState<Sender>("festivelle");
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const load = useCallback(async () => {
    const r = await fetch(api);
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setNote(j.error ?? t("Something went wrong", "Что-то пошло не так")); return; }
    setData(j);
    setSender((s) => (j.senders[s] ? s : j.senders.gmail ? "gmail" : j.senders.outlook ? "outlook" : "festivelle"));
  }, [api, t]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch
    load();
    // Contacts chosen on the Contacts page arrive through sessionStorage (too many ids for a URL).
    try {
      const ids = JSON.parse(sessionStorage.getItem("fv-invite-contacts") ?? "[]");
      if (Array.isArray(ids) && ids.length) { setContactSel(new Set(ids.filter((x) => typeof x === "string"))); sessionStorage.removeItem("fv-invite-contacts"); }
    } catch { /* ignore */ }
  }, [load]);

  // While a send is running, the open page asks the server to send the next small batch every few seconds.
  const running = data?.jobs.some((j) => j.status === "running" && j.queued > 0 && j.note !== "daily_cap");
  useEffect(() => {
    if (!running) return;
    const iv = setInterval(async () => {
      const r = await fetch(`${api}?tick=1&progress=1`).then((r) => r.json()).catch(() => null);
      if (r?.jobs) setData((d) => (d ? { ...d, jobs: r.jobs, failed: r.failed } : d));
    }, 4000);
    return () => clearInterval(iv);
  }, [running, api]);

  const groups = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of data?.contacts ?? []) for (const g of c.groups) m.set(g, (m.get(g) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [data]);

  // Unique e-mails that will receive the invitation (unsubscribed people are always left out).
  const recipients = useMemo(() => {
    if (!data) return [] as { name: string; email: string }[];
    const out = new Map<string, string>();
    for (const g of data.guests) {
      if (!g.email || g.unsubscribed) continue;
      const pick = guestSel.has(g.id) || guestFilter === "all" || (guestFilter === "not_invited" && !g.sent_at) || (guestFilter === "waiting" && !g.replied);
      if (pick) out.set(g.email, g.name);
    }
    for (const c of data.contacts) {
      if (c.unsubscribed) continue;
      if (contactSel.has(c.id) || c.groups.some((g) => groupSel.has(g))) if (!out.has(c.email)) out.set(c.email, c.name);
    }
    return [...out.entries()].map(([email, name]) => ({ email, name }));
  }, [data, guestSel, guestFilter, contactSel, groupSel]);

  const sample = recipients[0]?.name ?? data?.me.name ?? "Anna";
  const preview = useMemo(() => renderInviteEmail({
    theme, names, subject: subject || "…", body: body || t("Your message will appear here.", "Здесь появится ваше письмо."), button: button || defaultButton,
    guestName: sample, link: `${siteLink}${siteLink.includes("?") ? "&" : "?"}g=…`, cardUrl, unsubscribeUrl: "#", lang,
  }), [theme, names, subject, body, button, defaultButton, sample, siteLink, cardUrl, lang, t]);

  const post = async (url: string, method: string, payload: unknown) => {
    const r = await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) setNote(j.error ?? t("Something went wrong", "Что-то пошло не так"));
    return r.ok ? j : null;
  };

  const write = async () => {
    setBusy("write"); setNote(null);
    const j = await post(`${api}/compose`, "POST", { tone, lang, length, notes: wish });
    setBusy(null);
    if (j) { setSubject(j.subject); setBody(j.body); setButton(j.button); if (!j.ai) setNote(t("AI is resting — here’s a ready-made draft you can edit.", "ИИ сейчас недоступен — вот готовый черновик, который можно изменить.")); }
  };
  const insertMerge = () => {
    const el = bodyRef.current;
    const pos = el?.selectionStart ?? body.length;
    setBody(body.slice(0, pos) + "{first_name}" + body.slice(pos));
  };
  const payload = () => ({ sender, subject, body, button, lang, guestIds: [...guestSel], contactIds: [...contactSel], groups: [...groupSel], guestFilter });
  const test = async () => {
    setBusy("test"); setNote(null);
    const j = await post(api, "POST", { ...payload(), test: true });
    setBusy(null);
    if (j) setNote(j.message);
  };
  const send = async () => {
    if (!recipients.length) return setNote(t("Choose who to invite first.", "Сначала выберите, кого пригласить."));
    if (!confirm(t(`Send ${recipients.length} invitation${recipients.length === 1 ? "" : "s"} ${SENDER_NAME[sender][0].toLowerCase()}?`, `Отправить приглашений: ${recipients.length} (${SENDER_NAME[sender][1].toLowerCase()})?`))) return;
    setBusy("send"); setNote(null);
    const j = await post(api, "POST", payload());
    setBusy(null);
    if (j) { setNote(j.message); setGuestSel(new Set()); setContactSel(new Set()); setGroupSel(new Set()); setGuestFilter(""); await load(); }
  };
  const act = async (job: string, action: "retry" | "cancel" | "resume") => {
    setBusy(action);
    if (await post(api, "PATCH", { job, action })) await load();
    setBusy(null);
  };

  if (!data) return <p className="mt-10 text-muted">{note ?? t("Loading…", "Загрузка…")}</p>;
  if (!data.canSend) return (
    <div className="glass mt-8 rounded-3xl p-6">
      <p className="font-medium">{t("Invitations open once your celebration is live", "Рассылка откроется, когда праздник будет опубликован")}</p>
      <p className="mt-1 text-sm text-muted">{t("Choose a package and publish your site — then every guest gets their own personal link.", "Выберите пакет и опубликуйте сайт — тогда каждый гость получит личную ссылку.")}</p>
      <Link href={`/studio/${weddingId}`} className="btn btn-dark mt-4 inline-block !py-2 text-sm">{t("Back to the studio", "Вернуться в студию")}</Link>
    </div>
  );
  const left = Math.max(0, data.caps[sender] - data.today[sender]);
  const filteredContacts = data.contacts.filter((c) => !cq || c.name.toLowerCase().includes(cq.toLowerCase()) || c.email.includes(cq.toLowerCase()));
  const toggle = (set: Set<string>, setter: (s: Set<string>) => void, id: string) => { const n = new Set(set); if (n.has(id)) n.delete(id); else n.add(id); setter(n); };
  const chip = (on: boolean) => `rounded-full border px-3 py-1 text-xs ${on ? "border-rose bg-rose text-white" : "border-line bg-white/60"}`;

  return (
    <div className="mt-8 space-y-6">
      {note && <p role="status" className="rounded-2xl bg-white/80 px-4 py-3 text-sm">{note}</p>}

      {data.jobs.length > 0 && (
        <section className="glass rounded-3xl p-5">
          <p className="font-medium">{t("Sending", "Отправка")}</p>
          <ul className="mt-3 space-y-3">
            {data.jobs.slice(0, 5).map((j) => {
              const done = j.sent + j.failed + j.skipped;
              return (
                <li key={j.id} className="text-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="truncate">{j.subject} <span className="text-xs text-muted">· {t(...SENDER_NAME[j.sender])} · {new Date(j.created_at).toLocaleString(ru ? "ru-RU" : undefined, { dateStyle: "medium", timeStyle: "short" })}</span></span>
                    <span className="text-xs text-muted">{t(`${j.sent} of ${j.total} sent`, `отправлено ${j.sent} из ${j.total}`)}{j.failed ? t(` · ${j.failed} failed`, ` · ошибок: ${j.failed}`) : ""}{j.skipped ? t(` · ${j.skipped} skipped`, ` · пропущено: ${j.skipped}`) : ""}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/70"><div className="h-full bg-wine transition-all" style={{ width: `${j.total ? Math.round((done / j.total) * 100) : 100}%` }} /></div>
                  <p className="mt-1 text-xs text-muted">
                    {j.status === "done" ? t("Finished ♥", "Готово ♥") : j.status === "cancelled" ? t("Cancelled", "Отменено") : j.status === "paused" ? (j.note ?? t("Paused", "Приостановлено")) : j.note === "daily_cap" ? t("Today’s sending limit is reached — the rest go out automatically tomorrow.", "Дневной лимит исчерпан — остальные письма уйдут автоматически завтра.") : t("Sending… keep this page open to finish faster.", "Отправляем… не закрывайте страницу, так будет быстрее.")}
                    {data.editable && j.failed > 0 && <button disabled={!!busy} onClick={() => act(j.id, "retry")} className="ml-2 underline">{t("Retry failed", "Повторить неудачные")}</button>}
                    {data.editable && j.status === "paused" && <button disabled={!!busy} onClick={() => act(j.id, "resume")} className="ml-2 underline">{t("Resume", "Продолжить")}</button>}
                    {data.editable && (j.status === "running" || j.status === "paused") && j.queued > 0 && <button disabled={!!busy} onClick={() => act(j.id, "cancel")} className="ml-2 underline">{t("Cancel the rest", "Отменить остальные")}</button>}
                  </p>
                </li>
              );
            })}
          </ul>
          {data.failed.length > 0 && (
            <details className="mt-3 text-xs">
              <summary className="cursor-pointer text-muted">{t("Not delivered", "Не доставлено")} ({data.failed.length})</summary>
              <ul className="mt-2 space-y-1">{data.failed.map((f) => <li key={f.id}>{f.name} · {f.email} — <span className="text-muted">{f.error ?? f.status}</span></li>)}</ul>
            </details>
          )}
        </section>
      )}

      {data.editable && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <section className="glass rounded-3xl p-5">
              <div className="flex items-baseline justify-between">
                <p className="font-medium">{t("1 · Who", "1 · Кому")}</p>
                <span className="text-sm text-rose">{t(`${recipients.length} recipient${recipients.length === 1 ? "" : "s"}`, `получателей: ${recipients.length}`)}</span>
              </div>
              <div className="mt-3 flex gap-1 text-sm">
                {(["guests", "contacts", "groups"] as const).map((k) => <button key={k} onClick={() => setTab(k)} className={`rounded-full px-4 py-1.5 ${tab === k ? "bg-wine text-[#fbeee6]" : "text-muted hover:bg-white/60"}`}>{k === "guests" ? t("Guests", "Гости") : k === "contacts" ? t("Contacts", "Контакты") : t("Groups", "Группы")}</button>)}
              </div>
              {tab === "guests" && (
                <div className="mt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {([["all", t("Everyone with an e-mail", "Все с адресом")], ["not_invited", t("Not invited yet", "Ещё не приглашены")], ["waiting", t("Haven’t replied", "Не ответили")]] as const).map(([k, l]) => <button key={k} onClick={() => setGuestFilter(guestFilter === k ? "" : k)} className={chip(guestFilter === k)}>{l}</button>)}
                  </div>
                  <ul className="mt-3 max-h-72 divide-y divide-line overflow-y-auto text-sm">
                    {data.guests.map((g) => (
                      <li key={g.id} className="flex items-center gap-2 py-1.5">
                        <input type="checkbox" disabled={!g.email || g.unsubscribed} checked={guestSel.has(g.id)} onChange={() => toggle(guestSel, setGuestSel, g.id)} aria-label={g.name} />
                        <span className="min-w-0 flex-1 truncate">{g.name} <span className="text-xs text-muted">{g.email ?? t("no e-mail", "нет адреса")}</span></span>
                        <span className="text-[10px] text-muted">{g.unsubscribed ? t("unsubscribed", "отписан") : g.replied ? t("replied", "ответил") : g.sent_at ? t("invited", "приглашён") : ""}</span>
                      </li>
                    ))}
                    {!data.guests.length && <li className="py-3 text-muted">{t("No guests yet — add them on the guest list or pick contacts.", "Гостей пока нет — добавьте их в список гостей или выберите контакты.")}</li>}
                  </ul>
                </div>
              )}
              {tab === "contacts" && (
                <div className="mt-3">
                  <input value={cq} onChange={(e) => setCq(e.target.value)} placeholder={t("Search contacts", "Поиск контактов")} className="field !py-2 !text-sm" />
                  <ul className="mt-2 max-h-72 divide-y divide-line overflow-y-auto text-sm">
                    {filteredContacts.slice(0, 500).map((c) => (
                      <li key={c.id} className="flex items-center gap-2 py-1.5">
                        <input type="checkbox" disabled={c.unsubscribed} checked={contactSel.has(c.id)} onChange={() => toggle(contactSel, setContactSel, c.id)} aria-label={c.name} />
                        <span className="min-w-0 flex-1 truncate">{c.name} <span className="text-xs text-muted">{c.email}</span></span>
                        {c.unsubscribed && <span className="text-[10px] text-muted">{t("unsubscribed", "отписан")}</span>}
                      </li>
                    ))}
                    {!data.contacts.length && <li className="py-3 text-muted">{t("No contacts with e-mail yet.", "Контактов с адресом пока нет.")} <Link href="/studio/contacts" className="underline">{t("Open Contacts", "Открыть контакты")}</Link></li>}
                  </ul>
                </div>
              )}
              {tab === "groups" && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {groups.map(([g, n]) => <button key={g} onClick={() => toggle(groupSel, setGroupSel, g)} className={chip(groupSel.has(g))}>{g} · {n}</button>)}
                  {!groups.length && <p className="text-sm text-muted">{t("No groups yet — add groups to contacts on the Contacts page.", "Групп пока нет — добавьте их контактам на странице «Контакты».")}</p>}
                </div>
              )}
              <p className="mt-3 text-xs text-muted">{t("Contacts who aren’t guests yet join the guest list, so each gets a personal RSVP link. People who unsubscribed are always left out.", "Контакты, которых ещё нет среди гостей, добавятся в список — у каждого будет личная ссылка для ответа. Отписавшиеся всегда исключаются.")}</p>
            </section>

            <section className="glass space-y-3 rounded-3xl p-5">
              <p className="font-medium">{t("2 · Message", "2 · Письмо")}</p>
              <div className="grid grid-cols-3 gap-2 text-sm">
                <select value={tone} onChange={(e) => setTone(e.target.value)} aria-label={t("Tone", "Тон")} className="field !py-2 !text-sm">
                  <option value="elegant">{t("Elegant", "Элегантно")}</option><option value="warm">{t("Warm", "Тепло")}</option><option value="fun">{t("Fun", "Весело")}</option><option value="formal">{t("Formal", "Официально")}</option>
                </select>
                <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label={t("Language", "Язык")} className="field !py-2 !text-sm">{LANGS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                <select value={length} onChange={(e) => setLength(e.target.value)} aria-label={t("Length", "Длина")} className="field !py-2 !text-sm">
                  <option value="short">{t("Short", "Коротко")}</option><option value="medium">{t("Medium", "Средне")}</option><option value="long">{t("Longer", "Подробнее")}</option>
                </select>
              </div>
              <input value={wish} onChange={(e) => setWish(e.target.value)} placeholder={t("Anything to mention? (dress code, kids welcome…)", "Что упомянуть? (дресс-код, можно с детьми…)")} className="field !py-2 !text-sm" />
              <button disabled={busy === "write"} onClick={write} className="btn btn-dark w-full !py-2 text-sm">{busy === "write" ? t("Writing…", "Пишем…") : t("✨ Write it for me", "✨ Написать за меня")}</button>
              <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={t("Subject", "Тема")} maxLength={200} className="field !py-2 !text-sm" />
              <textarea ref={bodyRef} value={body} onChange={(e) => setBody(e.target.value)} rows={9} maxLength={5000} placeholder={t("Dear {first_name}, …", "Дорогой {first_name}, …")} className="field !py-2 !text-sm" />
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                <button onClick={insertMerge} className="rounded-full border border-line px-3 py-1 hover:border-rose">+ {"{first_name}"}</button>
                <span>{t("is replaced with each guest’s first name. The card image and a button to your site with their personal RSVP link are always added.", "заменяется именем гостя. Картинка-приглашение и кнопка на сайт с личной ссылкой для ответа добавляются всегда.")}</span>
              </div>
              <label className="block text-xs text-muted">{t("Button text", "Текст кнопки")}<input value={button} onChange={(e) => setButton(e.target.value)} maxLength={40} className="field mt-1 !py-2 !text-sm" /></label>
            </section>

            <section className="glass space-y-3 rounded-3xl p-5">
              <p className="font-medium">{t("3 · Send from", "3 · Отправитель")}</p>
              {(["gmail", "outlook", "festivelle"] as const).map((s) => (
                <label key={s} className={`flex items-center gap-3 rounded-2xl border px-4 py-2.5 text-sm ${sender === s ? "border-rose bg-white" : "border-line bg-white/50"} ${data.senders[s] ? "" : "opacity-60"}`}>
                  <input type="radio" name="sender" disabled={!data.senders[s]} checked={sender === s} onChange={() => setSender(s)} />
                  <span className="flex-1">{t(...SENDER_NAME[s])}{s === "festivelle" ? <span className="block text-xs text-muted">{t("Sent by Festivelle on your behalf", "Отправляет Festivelle от вашего имени")}</span> : <span className="block text-xs text-muted">{t("Arrives from your own address, saved in your Sent folder", "Приходит с вашего адреса, сохраняется в «Отправленных»")}</span>}</span>
                  {data.senders[s] ? <span className="text-xs text-muted">{t(`${Math.max(0, data.caps[s] - data.today[s])} left today`, `осталось сегодня: ${Math.max(0, data.caps[s] - data.today[s])}`)}</span>
                    : s !== "festivelle" && data.senders.composio ? <Link href="/studio/settings/connections" className="text-xs underline">{t("Connect", "Подключить")}</Link>
                    : <span className="text-xs text-muted">{t("not available yet", "пока недоступно")}</span>}
                </label>
              ))}
              {recipients.length > left && <p className="text-xs text-muted">{t(`More than today’s limit (${left}) — the rest go out automatically over the next days.`, `Больше дневного лимита (${left}) — остальные уйдут автоматически в следующие дни.`)}</p>}
              {recipients.length > data.max[sender] && <p className="text-xs text-rose">{t(`Up to ${data.max[sender]} recipients per send from this sender.`, `Не больше ${data.max[sender]} получателей за одну отправку с этого адреса.`)}</p>}
              <div className="flex flex-wrap gap-2">
                <button disabled={!!busy || !subject || !body || !data.senders[sender]} onClick={test} className="btn btn-ghost !py-2 text-sm">{busy === "test" ? t("Sending…", "Отправляем…") : t(`Send a test to ${data.me.email}`, `Тест на ${data.me.email}`)}</button>
                <button disabled={!!busy || !subject || !body || !recipients.length || !data.senders[sender] || recipients.length > data.max[sender]} onClick={send} className="btn btn-dark !py-2 text-sm">{busy === "send" ? t("Starting…", "Запускаем…") : t(`Send ${recipients.length || ""} invitation${recipients.length === 1 ? "" : "s"}`, `Отправить${recipients.length ? ` (${recipients.length})` : ""}`)}</button>
              </div>
            </section>
          </div>

          <section className="lg:sticky lg:top-4 lg:self-start">
            <p className="mb-2 text-sm text-muted">{t("Preview for", "Предпросмотр для")} <b className="text-ink">{sample}</b> · <span className="text-ink">{preview.subject}</span></p>
            <iframe title={t("E-mail preview", "Предпросмотр письма")} srcDoc={preview.html} sandbox="" className="h-[760px] w-full rounded-3xl border border-line bg-white" />
          </section>
        </div>
      )}
    </div>
  );
}
