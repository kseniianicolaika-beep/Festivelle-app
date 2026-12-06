import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/server";
import { sql } from "@/lib/db";
import { isAdmin } from "@/lib/admin";
import { activeWorkspace } from "@/lib/workspace";
import { creditBalance, friendCode } from "@/lib/commerce";
import { getPricing } from "@/lib/pricing";
import { Wash } from "@/components/fx/Wash";
import { StudioNav } from "../StudioNav";
import { BuyCredits } from "./BuyCredits";
import { tr, uiLang } from "@/lib/ui-lang";

type O = { id: string; description: string; currency: string; amount_minor: number; status: string; created_at: string };

export default async function Billing() {
  const user = await currentUser();
  if (!user) redirect("/auth/sign-in?next=/studio/billing");
  const { current, list } = await activeWorkspace(user);
  const lang = await uiLang();
  const t = tr(lang);
  const STATUS_RU: Record<string, string> = { paid: "оплачено", pending: "ожидает оплаты", refunded: "возврат", cancelled: "отменено", canceled: "отменено" };
  const [balance, P, orders, usage, code] = await Promise.all([
    creditBalance(user.id),
    getPricing(),
    sql`SELECT id, description, currency, amount_minor, status, created_at FROM orders WHERE user_id = ${user.id} AND status <> 'failed' ORDER BY created_at DESC LIMIT 50` as unknown as Promise<O[]>,
    sql`SELECT COALESCE(SUM(n),0)::int AS n FROM ai_usage WHERE user_id = ${user.id} AND kind = 'text' AND day = current_date` as unknown as Promise<{ n: number }[]>,
    friendCode(user.id).catch(() => null),
  ]);
  return (
    <main className="relative min-h-dvh overflow-x-clip">
      <Wash />
      <StudioNav current={current} list={list} email={user.email} admin={isAdmin(user)} active="billing" />
      <div className="relative z-10 mx-auto max-w-[1100px] px-5 pb-28 pt-10 md:px-10">
        <p className="kicker text-rose">{t("Your account", "Ваш аккаунт")}</p>
        <h1 className="t-h1 mt-4">{t("Billing & ", "Оплата и ")}<em className="text-rose">{t("credits", "кредиты")}</em></h1>
        <p className="t-lede mt-4 max-w-xl">{t("Designing is free. You pay once per celebration to publish — never a subscription.", "Создавать дизайн — бесплатно. Платите один раз за праздник, когда публикуете, — никаких подписок.")}</p>
        <div className="mt-12 grid gap-px overflow-hidden rounded-[28px] border border-line-strong bg-line-strong md:grid-cols-2">
          <div className="bg-paper/90 p-8">
            <p className="eyebrow text-muted">{t("AI today", "ИИ сегодня")}</p>
            <p className="display mt-3 text-7xl font-light">{Math.max(P.credits.freeTextPerDay - usage[0].n, 0)}</p>
            <p className="text-sm text-muted">{t(`free messages left today (of ${P.credits.freeTextPerDay})`, `бесплатных сообщений осталось на сегодня (из ${P.credits.freeTextPerDay})`)}</p>
          </div>
          <div className="bg-paper/90 p-8">
            <p className="eyebrow text-muted">{t("Credits", "Кредиты")}</p>
            <p className="display mt-3 text-7xl font-light">{balance}</p>
            <BuyCredits packs={P.credits.packs} />
          </div>
        </div>
        {code && (
          <div className="mt-6 rounded-[28px] border border-line-strong bg-paper/90 p-8">
            <p className="eyebrow text-muted">{t("Tell a friend", "Расскажите друзьям")}</p>
            <p className="mt-3 text-sm text-muted">{lang === "ru" ? <>Друзья, которые готовят праздник, получат <b className="text-ink">скидку {P.referral.percentOff}%</b> на первый пакет по вашему коду. А вы — <b className="text-ink">{P.referral.credits} ИИ-кредитов</b> каждый раз, когда кто-то им воспользуется.</> : <>Planning friends get <b className="text-ink">{P.referral.percentOff}% off</b> their first package with your code. You get <b className="text-ink">{P.referral.credits} AI credits</b> each time someone uses it.</>}</p>
            <p className="display mt-4 select-all text-4xl tracking-wider text-rose">{code}</p>
          </div>
        )}
        <h2 className="t-h3 mt-16">{t("Your purchases", "Ваши покупки")}</h2>
        <div className="mt-5 divide-y divide-line-strong border-y border-line-strong">
          {orders.map((o) => (
            <div key={o.id} className="flex items-center justify-between gap-4 px-1 py-5 text-sm">
              <span className="font-display text-lg">{o.description}<span className="block text-xs text-muted">{new Date(o.created_at).toLocaleDateString(lang === "ru" ? "ru-RU" : undefined)}</span></span>
              <span className="text-right">{(o.amount_minor / 100).toLocaleString(lang === "ru" ? "ru-RU" : undefined)} {o.currency}<span className={`block text-xs ${o.status === "paid" ? "text-emerald-700" : "text-muted"}`}>{lang === "ru" ? STATUS_RU[o.status] ?? o.status : o.status}</span></span>
            </div>
          ))}
          {!orders.length && <p className="px-5 py-8 text-center text-muted">{t("Nothing yet — designing is free.", "Пока ничего — создавать дизайн можно бесплатно.")}</p>}
        </div>
      </div>
    </main>
  );
}

