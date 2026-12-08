"use client";
import { useState } from "react";
import { useUiLang } from "@/components/UiLang";
import type { Connection, ToolkitId } from "@/lib/composio";

const CARDS: { id: ToolkitId; name: string; use: [string, string] }[] = [
  { id: "gmail", name: "Gmail", use: ["Send invitations and reminders from your own Gmail address.", "Отправка приглашений и напоминаний с вашего адреса Gmail."] },
  { id: "outlook", name: "Outlook", use: ["One Microsoft connection for both: send invitations from your Outlook address, and your Outlook calendar.", "Одно подключение Microsoft для двух задач: отправка приглашений с адреса Outlook и ваш календарь Outlook."] },
  { id: "googlecalendar", name: "Google Calendar", use: ["Add your celebrations’ events to your calendar and see what’s coming up next.", "Добавление событий праздника в календарь и подсказки о том, что впереди."] },
  { id: "googlecontacts", name: "Google Contacts", use: ["Import your contacts (with birthdays when you saved them) into Contacts.", "Импорт контактов (с днями рождения, если они указаны) в раздел «Контакты»."] },
];

export function Connections({ enabled, initial, notice }: { enabled: boolean; initial: Connection[]; notice: { toolkit: ToolkitId; ok: boolean } | null }) {
  const { t } = useUiLang();
  const [conns, setConns] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(() => {
    if (!notice) return null;
    const name = CARDS.find((c) => c.id === notice.toolkit)?.name ?? "";
    return notice.ok ? t(`${name} is connected ♥`, `${name} подключён ♥`) : t(`${name} wasn’t connected. Please try again.`, `Не удалось подключить ${name}. Попробуйте ещё раз.`);
  });

  const connect = async (toolkit: ToolkitId) => {
    setBusy(toolkit); setMsg(null);
    const r = await fetch("/api/integrations", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ toolkit }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.url) { window.location.assign(j.url); return; }
    setBusy(null);
    setMsg(j.error ?? t("Something went wrong", "Что-то пошло не так"));
  };
  const remove = async (c: Connection) => {
    const name = CARDS.find((x) => x.id === c.toolkit)?.name ?? "";
    if (!confirm(t(`Disconnect ${name}? Sends queued from it will pause until you reconnect.`, `Отключить ${name}? Запланированные отправки с него будут приостановлены до повторного подключения.`))) return;
    setBusy(c.id);
    const r = await fetch(`/api/integrations?id=${encodeURIComponent(c.id)}`, { method: "DELETE" });
    const j = await r.json().catch(() => ({}));
    setBusy(null);
    if (r.ok) { setConns(conns.filter((x) => x.id !== c.id)); setMsg(t(`${name} disconnected.`, `${name} отключён.`)); }
    else setMsg(j.error ?? t("Something went wrong", "Что-то пошло не так"));
  };

  return (
    <div className="mt-8">
      {msg && <p role="status" className="mb-4 rounded-2xl bg-white/80 px-4 py-3 text-sm">{msg}</p>}
      {!enabled && <p className="mb-4 rounded-2xl border border-dashed border-line-strong bg-white/60 px-4 py-3 text-sm text-muted">{t("Connections aren’t available yet. Invitations still go out from Festivelle, and you can import contacts from a CSV or vCard file.", "Подключения пока недоступны. Приглашения по-прежнему отправляются от Festivelle, а контакты можно загрузить из файла CSV или vCard.")}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {CARDS.map((card) => {
          const mine = conns.filter((c) => c.toolkit === card.id);
          return (
            <section key={card.id} className="glass flex flex-col rounded-3xl p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="display text-2xl">{card.name}</h2>
                <span className={`rounded-full px-3 py-0.5 text-xs ${mine.length ? "bg-emerald-50 text-emerald-800" : "bg-white/70 text-muted"}`}>{mine.length ? t("Connected", "Подключено") : enabled ? t("Not connected", "Не подключено") : t("Not available yet", "Пока недоступно")}</span>
              </div>
              <p className="mt-2 flex-1 text-sm text-muted">{t(...card.use)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {mine.map((c) => <button key={c.id} onClick={() => remove(c)} disabled={busy === c.id} className="btn btn-ghost !px-4 !py-2 text-sm">{t("Disconnect", "Отключить")}</button>)}
                {enabled && !mine.length && <button onClick={() => connect(card.id)} disabled={!!busy} className="btn btn-dark !px-5 !py-2 text-sm">{busy === card.id ? t("Opening…", "Открываем…") : t("Connect", "Подключить")}</button>}
              </div>
            </section>
          );
        })}
      </div>
      <section className="mt-8 rounded-3xl border border-line bg-white/50 p-6 text-sm">
        <h2 className="font-medium">{t("Your privacy", "Ваша приватность")}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
          <li>{t("We only send what you ask us to send — invitations and tests you start yourself.", "Мы отправляем только то, что вы сами попросили, — приглашения и тестовые письма, запущенные вами.")}</li>
          <li>{t("We don’t read your inbox, and we don’t keep copies of your e-mails.", "Мы не читаем вашу почту и не храним копии ваших писем.")}</li>
          <li>{t("Contacts are imported only when you press Import, and only names, e-mails, phones and dates.", "Контакты импортируются только по вашему нажатию — только имена, адреса, телефоны и даты.")}</li>
          <li>{t("Sign-in is handled by Google or Microsoft through our connection partner Composio; Festivelle never sees your password. Disconnect any time here.", "Вход выполняется через Google или Microsoft с помощью нашего партнёра Composio; Festivelle никогда не видит ваш пароль. Отключить можно в любой момент здесь.")}</li>
        </ul>
      </section>
    </div>
  );
}
