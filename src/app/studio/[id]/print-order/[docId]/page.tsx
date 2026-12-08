import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/server";
import { getWeddingForUser, sql } from "@/lib/db";
import { getDoc } from "@/lib/docs";
import { canEdit } from "@/lib/workspace";
import { KINDS } from "@/lib/templates";
import { PieceView } from "@/components/designs/PieceView";
import { displayNames } from "@/lib/occasions";
import { printConfig, printEnabled } from "@/lib/print";
import { tr, uiLang } from "@/lib/ui-lang";
import { PrintOrder, type GuestAddr, type PastOrder } from "./PrintOrder";

// Order printed cards of one piece: Gelato / Prodigi when connected, otherwise a request to the team.
export default async function PrintOrderPage({ params, searchParams }: { params: Promise<{ id: string; docId: string }>; searchParams: Promise<{ paid?: string; pending?: string }> }) {
  const { id, docId } = await params;
  const sp = await searchParams;
  const user = await currentUser();
  if (!user) redirect(`/auth/sign-in?next=/studio/${id}/print-order/${docId}`);
  const w = await getWeddingForUser(id, user);
  const doc = w && (await getDoc(id, docId));
  if (!w || !doc || doc.kind === "website" || doc.id !== docId) notFound();
  const t = tr(await uiLang());
  const editable = canEdit(w.role);
  const [guests, past] = await Promise.all([
    sql`SELECT id, name, address FROM guests WHERE wedding_id = ${id} ORDER BY name LIMIT 500` as unknown as Promise<GuestAddr[]>,
    sql`SELECT id, status, quantity, price::text, currency, tracking, created_at FROM print_orders WHERE wedding_id = ${id} AND doc_id = ${docId} AND status <> 'quoted' ORDER BY created_at DESC LIMIT 20` as unknown as Promise<PastOrder[]>,
  ]);
  const live = printEnabled(await printConfig());
  return (
    <main className="grain relative min-h-dvh">
      <div className="mx-auto max-w-6xl px-5 pb-28 pt-8 md:px-8">
        <Link href={`/studio/${id}?piece=${doc.kind}`} className="text-sm text-muted hover:text-ink">← {t("Back to the studio", "Назад в студию")}</Link>
        <p className="eyebrow mt-6 text-rose">{displayNames(w.profile)}</p>
        <h1 className="display mt-2 text-5xl">{t("Printed cards", "Печатные открытки")}</h1>
        {sp.paid && <p className="mt-5 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">{t("Thank you ♥ Your order has gone to the printer. We'll email tracking when it ships.", "Спасибо ♥ Заказ передан в печать. Мы пришлём трек-номер, когда его отправят.")}</p>}
        {sp.pending && <p className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">{t("We're waiting for the payment confirmation.", "Ждём подтверждения оплаты.")}</p>}
        {editable ? (
          <PrintOrder weddingId={id} workspaceId={w.workspace_id} docId={docId} live={live} landscape={KINDS[doc.kind].ratio === "7/5"} guests={guests} past={past} hostEmail={user.email}>
            <PieceView doc={doc} profile={w.profile} suiteTheme={w.theme} animate={false} />
          </PrintOrder>
        ) : <p className="mt-8 text-muted">{t("You have view-only access to this celebration.", "У вас доступ только для просмотра.")}</p>}
      </div>
    </main>
  );
}
