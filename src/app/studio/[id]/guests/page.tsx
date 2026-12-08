import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/server";
import { getWeddingForUser } from "@/lib/db";
import { canEdit } from "@/lib/workspace";
import { displayNames } from "@/lib/occasions";
import { emailEnabled } from "@/lib/email";
import { GuestManager } from "./GuestManager";
import { tr, uiLang } from "@/lib/ui-lang";

export default async function GuestsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await currentUser();
  if (!user) redirect(`/auth/sign-in?next=/studio/${id}/guests`);
  const w = await getWeddingForUser(id, user);
  if (!w) notFound();
  const t = tr(await uiLang());
  return (
    <main className="grain min-h-dvh bg-paper">
      <div className="mx-auto max-w-6xl px-5 pb-28 pt-6 md:px-6">
        <Link href={`/studio/${id}`} className="text-sm text-muted hover:text-ink">{t("← Back to the studio", "← Назад в студию")}</Link>
        <p className="eyebrow mt-6 text-rose">{displayNames(w.profile)}</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="display mt-2 text-5xl">{t("Your ", "Ваши ")}<em className="text-rose">{t("guests", "гости")}</em></h1>
          {canEdit(w.role) && <Link href={`/studio/${id}/invitations`} className="btn btn-dark !py-2 text-sm">{t("✉ Invite by e-mail", "✉ Пригласить по почте")}</Link>}
        </div>
        <GuestManager
          weddingId={id}
          editable={canEdit(w.role)}
          published={w.published}
          events={(w.profile.events ?? []).map((e) => e.name)}
          names={displayNames(w.profile)}
          lang={w.profile.language ?? "en"}
          email={await emailEnabled()}
          guestPhotos={w.tier === "premium" || w.tier === "luxury"}
          showGuestNames={w.profile.privacy?.showGuestNames === true}
        />
      </div>
    </main>
  );
}

