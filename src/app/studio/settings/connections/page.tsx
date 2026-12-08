import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/server";
import { isAdmin } from "@/lib/admin";
import { activeWorkspace } from "@/lib/workspace";
import { composioEnabled, connections, isToolkit } from "@/lib/composio";
import { Aurora } from "@/components/fx/Aurora";
import { Reveal } from "@/components/fx/Reveal";
import { StudioNav } from "../../StudioNav";
import { Connections } from "./Connections";
import { tr, uiLang } from "@/lib/ui-lang";

// Your own Gmail, Outlook, Google Calendar and Google Contacts, connected through Composio OAuth.
export default async function ConnectionsPage({ searchParams }: { searchParams: Promise<{ connected?: string; result?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/auth/sign-in?next=/studio/settings/connections");
  const { current, list } = await activeWorkspace(user);
  const t = tr(await uiLang());
  const sp = await searchParams;
  const enabled = await composioEnabled();
  const conns = enabled ? await connections(user.id) : [];
  const notice = isToolkit(sp.connected) ? { toolkit: sp.connected, ok: sp.result === "success" } : null;
  return (
    <main className="grain relative min-h-dvh overflow-hidden">
      <Aurora />
      <StudioNav current={current} list={list} email={user.email} admin={isAdmin(user)} active="settings" />
      <div className="relative z-10 mx-auto max-w-4xl px-5 pb-28 pt-6 md:px-6">
        <Link href="/studio/settings" className="text-sm text-muted hover:text-ink">{t("← Workspace settings", "← Настройки пространства")}</Link>
        <Reveal>
          <p className="eyebrow mt-6 text-rose">{t("Connections", "Подключения")}</p>
          <h1 className="display mt-3 text-[2.6rem] leading-[1.05] md:text-6xl">{t("Your ", "Ваши ")}<em className="text-rose">{t("accounts", "аккаунты")}</em></h1>
          <p className="mt-3 max-w-2xl text-muted">{t("Send invitations from your own address, bring in your address book and keep your calendar in step. Connections belong to you, not to the workspace.", "Отправляйте приглашения со своего адреса, импортируйте адресную книгу и держите календарь в курсе. Подключения принадлежат вам, а не пространству.")}</p>
        </Reveal>
        <Connections enabled={enabled} initial={conns} notice={notice} />
      </div>
    </main>
  );
}
