import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/server";
import { sql } from "@/lib/db";
import { isAdmin } from "@/lib/admin";
import { activeWorkspace, canManage, type Role } from "@/lib/workspace";
import { Aurora } from "@/components/fx/Aurora";
import { Reveal } from "@/components/fx/Reveal";
import { StudioNav } from "../StudioNav";
import { Settings } from "./Settings";
import { emailPrefs } from "@/lib/lifecycle";
import { saveEmailPrefs } from "./email-actions";
import { tr, uiLang } from "@/lib/ui-lang";

export default async function SettingsPage() {
  const user = await currentUser();
  if (!user) redirect("/auth/sign-in?next=/studio/settings");
  const { current, list } = await activeWorkspace(user);
  const t = tr(await uiLang());
  const members = (await sql`SELECT user_id, email, role FROM members WHERE workspace_id = ${current.id} ORDER BY role = 'owner' DESC, created_at`) as { user_id: string; email: string; role: Role }[];
  const invites = (await sql`SELECT email, role, created_at FROM invites WHERE workspace_id = ${current.id} AND accepted_at IS NULL ORDER BY created_at DESC`) as { email: string; role: Role }[];
  const prefs = await emailPrefs(user.email).catch(() => ({ unsubscribed: false, anniversary: false, coming_up: true, coming_up_week: false }));
  const logos = (await sql`SELECT id, key, name FROM assets WHERE workspace_id = ${current.id} AND kind = 'logo' ORDER BY created_at DESC`) as { id: string; key: string; name: string }[];
  return (
    <main className="grain relative min-h-dvh overflow-hidden">
      <Aurora />
      <StudioNav current={current} list={list} email={user.email} admin={isAdmin(user)} active="settings" />
      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-28 pt-6 md:px-6">
        <Reveal>
          <p className="eyebrow text-rose">{t("Workspace", "Пространство")}</p>
          <h1 className="display mt-3 text-[2.6rem] leading-[1.05] md:text-6xl">{current.name}</h1>
        </Reveal>
        <Link href="/studio/settings/connections" className="glass mt-8 flex max-w-2xl items-center justify-between gap-4 rounded-[28px] p-6 transition hover:-translate-y-0.5">
          <span>
            <span className="eyebrow block text-rose">{t("Connections", "Подключения")}</span>
            <span className="mt-1 block text-sm text-muted">{t("Gmail, Outlook, Google Calendar and Google Contacts — send invitations from your own address and import your contacts.", "Gmail, Outlook, Google Календарь и Google Контакты — отправляйте приглашения со своего адреса и импортируйте контакты.")}</span>
          </span>
          <span aria-hidden className="text-2xl text-rose">→</span>
        </Link>
        <Settings ws={current} members={members} invites={invites} logos={logos} me={user.id} manage={canManage(current.role)} />
        <Link href="/studio/settings/slack" className="glass mt-6 flex max-w-2xl items-center justify-between rounded-[28px] p-6 transition hover:-translate-y-0.5">
          <span><span className="eyebrow block text-rose">{t("For companies", "Для компаний")}</span><span className="font-display text-2xl">{t("Festivelle for Slack", "Festivelle для Slack")}</span></span>
          <span className="text-rose">→</span>
        </Link>
        <form action={saveEmailPrefs} className="glass mt-10 max-w-2xl rounded-[28px] p-7">
          <p className="eyebrow text-rose">{t("Emails from us", "Наши письма")}</p>
          <p className="mt-2 text-sm text-muted">{t("A few helpful notes, never more than one a day: your saved draft, a week before your event, new replies, a thank-you card idea, and before your site goes offline.", "Несколько полезных писем, не чаще одного в день: о сохранённом черновике, за неделю до события, о новых ответах гостей, с идеей открытки-благодарности и перед тем, как сайт уйдёт офлайн.")}</p>
          <label className="mt-5 flex items-center gap-3 text-sm"><input type="checkbox" name="reminders" defaultChecked={!prefs.unsubscribed} className="h-4 w-4 accent-[#7a1f35]" /> {t("Send me these reminders", "Присылать мне эти напоминания")}</label>
          <p className="ml-7 mt-1 text-xs text-muted">{t("This is your marketing consent. Untick and save to withdraw it at any time (the unsubscribe link in our emails does the same). Receipts, security emails and messages you send to guests still arrive.", "Это ваше согласие на маркетинговые рассылки. Снимите галочку и сохраните, чтобы отозвать его в любой момент (ссылка «отписаться» в письмах делает то же самое). Чеки, письма безопасности и ваши сообщения гостям продолжат приходить.")} <a className="underline" href="/privacy-request">{t("Delete or download my data", "Удалить или получить мои данные")}</a></p>
          <label className="mt-3 flex items-center gap-3 text-sm"><input type="checkbox" name="anniversary" defaultChecked={prefs.anniversary} className="h-4 w-4 accent-[#7a1f35]" /> {t("Remind me of our wedding anniversary each year", "Напоминать о годовщине свадьбы каждый год")}</label>
          <label className="mt-3 flex items-center gap-3 text-sm"><input type="checkbox" name="coming_up" defaultChecked={prefs.coming_up} className="h-4 w-4 accent-[#7a1f35]" /> {t("“Coming up”: three weeks before birthdays, anniversaries and holidays in my calendar, with design ideas", "«Скоро»: за три недели до дней рождения, годовщин и праздников из моего календаря — с идеями дизайна")}</label>
          <label className="ml-7 mt-2 flex items-center gap-3 text-sm"><input type="checkbox" name="coming_up_week" defaultChecked={prefs.coming_up_week} className="h-4 w-4 accent-[#7a1f35]" /> {t("…and once more a week before", "…и ещё раз за неделю")}</label>
          <p className="ml-7 mt-1 text-xs text-muted">{t("Dates come from ", "Даты берутся из ")}<Link className="underline" href="/studio/calendar">{t("What’s next", "раздела «Что впереди»")}</Link>.</p>
          <button className="btn btn-ghost mt-5 !px-5 !py-2 text-sm">{t("Save", "Сохранить")}</button>
        </form>
      </div>
    </main>
  );
}

