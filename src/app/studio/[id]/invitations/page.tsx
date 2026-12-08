import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/server";
import { getWeddingForUser } from "@/lib/db";
import { displayNames } from "@/lib/occasions";
import { themeById } from "@/lib/themes";
import { siteUrl } from "@/lib/commerce";
import { headers } from "next/headers";
import { cardUrl, defaultButton } from "@/lib/mass-mail";
import { MassInvite } from "./MassInvite";
import { tr, uiLang } from "@/lib/ui-lang";

// Mass invitations by e-mail: pick guests / contacts / groups, write with AI, preview, test, send, follow progress.
export default async function InvitationsPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ from?: string }> }) {
  const { id } = await params;
  const fromContacts = (await searchParams).from === "contacts";
  const user = await currentUser();
  if (!user) redirect(`/auth/sign-in?next=/studio/${id}/invitations`);
  const w = await getWeddingForUser(id, user);
  if (!w) notFound();
  const ui = await uiLang();
  const t = tr(ui);
  const h = await headers();
  // Same origin the API uses for links in the e-mails (lib/guard.ts appUrl).
  const origin = process.env.APP_URL || `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host") ?? "localhost"}`;
  const th = themeById(w.theme);
  const lang = w.profile.language ?? (ui === "ru" ? "ru" : "en");
  return (
    <main className="grain min-h-dvh bg-paper">
      <div className="mx-auto max-w-6xl px-5 pb-28 pt-6 md:px-6">
        <Link href={`/studio/${id}/guests`} className="text-sm text-muted hover:text-ink">{t("← Guests", "← Гости")}</Link>
        <p className="eyebrow mt-6 text-rose">{displayNames(w.profile)}</p>
        <h1 className="display mt-2 text-5xl">{t("Invite by ", "Приглашения по ")}<em className="text-rose">{t("e-mail", "почте")}</em></h1>
        <MassInvite
          weddingId={id}
          names={displayNames(w.profile)}
          theme={{ bg: th.bg, surface: th.surface, ink: th.ink, muted: th.muted, accent: th.accent, gold: th.gold }}
          cardUrl={cardUrl(origin, w)}
          siteLink={siteUrl(w, origin)}
          defaultLang={lang}
          defaultButton={defaultButton(lang)}
          fromContacts={fromContacts}
        />
      </div>
    </main>
  );
}
