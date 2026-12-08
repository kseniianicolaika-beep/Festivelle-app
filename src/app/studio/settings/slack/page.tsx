import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/server";
import { sql } from "@/lib/db";
import { isAdmin } from "@/lib/admin";
import { activeWorkspace, canManage } from "@/lib/workspace";
import { botToken, installByWorkspace, slackConfig, slackGet } from "@/lib/slack";
import { tr, uiLang } from "@/lib/ui-lang";
import { Aurora } from "@/components/fx/Aurora";
import { StudioNav } from "../../StudioNav";
import { disconnectSlack, importPeople, matchSlackEmails, removePerson, setChannel, toggleBirthday } from "./actions";

type Person = { id: string; name: string; email: string | null; slack_user_id: string | null; birthday_day: number | null; birthday_month: number | null; work_start: string | null; celebrate_birthday: boolean };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const ERRORS: Record<string, [string, string]> = {
  not_configured: ["Slack isn't set up on Festivelle yet.", "Slack в Festivelle ещё не настроен."],
  not_allowed: ["Only owners and admins of a business workspace can connect Slack.", "Подключить Slack могут только владельцы и администраторы бизнес-пространства."],
  cancelled: ["Slack connection was cancelled.", "Подключение Slack отменено."],
  state: ["That link expired — please try again.", "Ссылка устарела — попробуйте ещё раз."],
  exchange: ["Slack didn't confirm the connection — please try again.", "Slack не подтвердил подключение — попробуйте ещё раз."],
  team_taken: ["This Slack workspace is already linked to another Festivelle workspace.", "Это пространство Slack уже связано с другим пространством Festivelle."],
};

export default async function SlackSettings({ searchParams }: { searchParams: Promise<{ installed?: string; error?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/auth/sign-in?next=/studio/settings/slack");
  const { current, list } = await activeWorkspace(user);
  const t = tr(await uiLang());
  const sp = await searchParams;
  const cfg = await slackConfig();
  const business = current.kind === "agency";
  const manage = canManage(current.role);
  const install = business ? await installByWorkspace(current.id) : null;
  const people = install ? ((await sql`SELECT id, name, email, slack_user_id, birthday_day, birthday_month, work_start::text, celebrate_birthday
    FROM team_people WHERE workspace_id = ${current.id} ORDER BY name LIMIT 1000`) as Person[]) : [];
  const channels = install && manage
    ? await botToken(install).then((tok) => slackGet<{ channels: { id: string; name: string }[] }>("conversations.list", tok, { types: "public_channel", exclude_archived: "true", limit: "500" })).then((r) => r.channels).catch(() => [])
    : [];
  const err = sp.error ? ERRORS[sp.error] : null;

  return (
    <main className="grain relative min-h-dvh overflow-hidden">
      <Aurora />
      <StudioNav current={current} list={list} email={user.email} admin={isAdmin(user)} active="settings" />
      <div className="relative z-10 mx-auto max-w-4xl px-5 pb-28 pt-6 md:px-6">
        <Link href="/studio/settings" className="text-sm text-muted hover:text-ink">← {t("Workspace", "Пространство")}</Link>
        <p className="eyebrow mt-6 text-rose">{t("For companies", "Для компаний")}</p>
        <h1 className="display mt-3 text-[2.6rem] leading-[1.05] md:text-6xl">{t("Festivelle for Slack", "Festivelle для Slack")}</h1>
        <p className="mt-4 max-w-2xl text-muted">{t(
          "Group cards everyone signs, event invitations with Going / Not going buttons, and a gentle nudge on birthdays and work anniversaries — right inside Slack.",
          "Общие открытки, которые подписывает вся команда, приглашения с кнопками «Иду / Не иду» и мягкое напоминание о днях рождения и годовщинах работы — прямо в Slack.")}</p>
        <ul className="mt-5 space-y-1 text-sm">
          <li><code>/festivelle card @person birthday</code> — {t("a card the team signs", "открытка, которую подписывает команда")}</li>
          <li><code>/festivelle invite</code> — {t("an invitation with RSVP buttons", "приглашение с кнопками ответа")}</li>
          <li><code>/festivelle upcoming</code> — {t("the next 30 days", "ближайшие 30 дней")}</li>
        </ul>

        {sp.installed && <p className="mt-6 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">{t("Slack is connected ♥ Invite @Festivelle to the channel where it should post.", "Slack подключён ♥ Пригласите @Festivelle в канал, где он будет писать.")}</p>}
        {err && <p className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">{t(...err)}</p>}

        <section className="glass mt-8 rounded-[28px] p-7">
          {!cfg ? (
            <p className="font-display text-2xl italic text-muted">{t("Coming soon ✦", "Скоро ✦")}</p>
          ) : !business ? (
            <div>
              <p className="font-display text-2xl">{t("Slack is for business workspaces", "Slack доступен бизнес-пространствам")}</p>
              <p className="mt-2 text-sm text-muted">{t("Switch this workspace's type to “Agency / business” in Workspace settings (or create a business workspace) to connect Slack.", "Смените тип пространства на «Агентство / бизнес» в настройках (или создайте бизнес-пространство), чтобы подключить Slack.")}</p>
              <Link href="/studio/settings" className="btn btn-dark mt-5 inline-block !px-5 !py-2 text-sm">{t("Upgrade this workspace", "Перейти на бизнес")}</Link>
            </div>
          ) : !install ? (
            manage ? (
              <a href={`/api/slack/oauth?workspace=${current.id}`} className="inline-flex items-center gap-2 rounded-full bg-[#4a154b] px-6 py-3 text-sm text-white shadow-md transition hover:-translate-y-0.5">
                {t("Add to Slack", "Добавить в Slack")}
              </a>
            ) : <p className="text-sm text-muted">{t("Ask an owner or admin of this workspace to connect Slack.", "Попросите владельца или администратора подключить Slack.")}</p>
          ) : (
            <div className="space-y-5">
              <p>{t("Connected to", "Подключено к")} <strong>{install.team_name ?? install.team_id}</strong></p>
              {manage && (
                <form action={setChannel} className="flex flex-wrap items-center gap-2 text-sm">
                  <label className="text-muted">{t("Daily birthday posts go to", "Поздравления публикуются в")}</label>
                  <select name="channel" defaultValue={install.channel_id ?? ""} className="field !w-auto !py-1.5">
                    <option value="" disabled>{t("choose a channel", "выберите канал")}</option>
                    {channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
                    {install.channel_id && !channels.some((c) => c.id === install.channel_id) && <option value={install.channel_id}>{install.channel_id}</option>}
                  </select>
                  <button className="btn btn-ghost !px-4 !py-1.5">{t("Save", "Сохранить")}</button>
                </form>
              )}
              {manage && <form action={disconnectSlack}><button className="text-sm text-rose underline">{t("Disconnect Slack", "Отключить Slack")}</button></form>}
            </div>
          )}
        </section>

        {install && (
          <section className="glass mt-8 rounded-[28px] p-7">
            <h2 className="display text-3xl">{t("People & dates", "Люди и даты")}</h2>
            <p className="mt-2 text-sm text-muted">{t(
              "Upload a CSV with columns name, email, slack_id (optional), birthday (DD/MM — the year is never stored or shown) and start_date (YYYY-MM-DD). Birthdays are optional per person. On the day — and 3 days before — Festivelle posts with a “Make a card” button.",
              "Загрузите CSV с колонками name, email, slack_id (необязательно), birthday (ДД/ММ — год не хранится и не показывается) и start_date (ГГГГ-ММ-ДД). День рождения можно не указывать. В сам день и за 3 дня Festivelle пишет в канал с кнопкой «Сделать открытку».")}</p>
            {manage && (
              <div className="mt-5 flex flex-wrap gap-3">
                <form action={importPeople} className="flex items-center gap-2 text-sm">
                  <input type="file" name="csv" accept=".csv,text/csv" required className="text-sm" />
                  <button className="btn btn-dark !px-4 !py-1.5">{t("Upload", "Загрузить")}</button>
                </form>
                <form action={matchSlackEmails}><button className="btn btn-ghost !px-4 !py-1.5 text-sm">{t("Match by Slack email", "Сопоставить по email в Slack")}</button></form>
              </div>
            )}
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="text-muted"><tr>{[t("Name", "Имя"), "Email", "Slack", t("Birthday", "День рождения"), t("Started", "Начало работы"), ""].map((h, i) => <th key={i} className="py-2 font-normal">{h}</th>)}</tr></thead>
                <tbody>
                  {people.map((p) => (
                    <tr key={p.id} className="border-t border-line">
                      <td className="py-2">{p.name}</td>
                      <td className="py-2 text-muted">{p.email ?? "—"}</td>
                      <td className="py-2">{p.slack_user_id ? "✓" : "—"}</td>
                      <td className="py-2">
                        {p.birthday_day && p.birthday_month ? `${p.birthday_day} ${MONTHS[p.birthday_month - 1]}` : "—"}
                        {manage && p.birthday_day && (
                          <form action={toggleBirthday} className="inline"><input type="hidden" name="id" value={p.id} /><button className="ml-2 text-xs text-muted underline">{p.celebrate_birthday ? t("on", "вкл") : t("off", "выкл")}</button></form>
                        )}
                      </td>
                      <td className="py-2">{p.work_start ?? "—"}</td>
                      <td className="py-2 text-right">{manage && <form action={removePerson}><input type="hidden" name="id" value={p.id} /><button className="text-xs text-rose">×</button></form>}</td>
                    </tr>
                  ))}
                  {!people.length && <tr><td colSpan={6} className="py-6 text-center italic text-muted">{t("No people yet.", "Пока никого.")}</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
