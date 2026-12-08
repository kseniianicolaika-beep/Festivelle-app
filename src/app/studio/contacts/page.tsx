import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/server";
import { sql } from "@/lib/db";
import { isAdmin } from "@/lib/admin";
import { activeWorkspace, canEdit } from "@/lib/workspace";
import { composioEnabled, connections } from "@/lib/composio";
import { displayNames } from "@/lib/occasions";
import type { Profile } from "@/lib/profile";
import { Aurora } from "@/components/fx/Aurora";
import { Reveal } from "@/components/fx/Reveal";
import { StudioNav } from "../StudioNav";
import { Contacts } from "./Contacts";
import { tr, uiLang } from "@/lib/ui-lang";

export default async function ContactsPage() {
  const user = await currentUser();
  if (!user) redirect("/auth/sign-in?next=/studio/contacts");
  const { current, list } = await activeWorkspace(user);
  const t = tr(await uiLang());
  const weddings = ((await sql`SELECT id, profile, published FROM weddings WHERE workspace_id = ${current.id} ORDER BY created_at DESC LIMIT 100`) as { id: string; profile: Profile; published: boolean }[])
    .map((w) => ({ id: w.id, name: displayNames(w.profile), published: w.published }));
  const enabled = await composioEnabled();
  const conns = enabled ? await connections(user.id) : [];
  return (
    <main className="grain relative min-h-dvh overflow-hidden">
      <Aurora />
      <StudioNav current={current} list={list} email={user.email} admin={isAdmin(user)} active="contacts" />
      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-28 pt-6 md:px-6">
        <Reveal>
          <p className="eyebrow text-rose">{t("Contacts", "Контакты")}</p>
          <h1 className="display mt-3 text-[2.6rem] leading-[1.05] md:text-6xl">{t("Your ", "Ваши ")}<em className="text-rose">{t("people", "близкие")}</em></h1>
          <p className="mt-3 max-w-xl text-muted">{t("One address book for every celebration in ", "Одна адресная книга для всех праздников пространства ")}{current.name}{t(": invite them, remember birthdays and anniversaries.", ": приглашайте, помните дни рождения и годовщины.")}</p>
        </Reveal>
        <Contacts
          ws={current.id}
          editable={canEdit(current.role)}
          weddings={weddings}
          composio={enabled}
          google={conns.some((c) => c.toolkit === "googlecontacts")}
          outlook={conns.some((c) => c.toolkit === "outlook")}
        />
      </div>
    </main>
  );
}
