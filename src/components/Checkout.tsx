"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { track } from "@/components/Analytics";
import { sellerLine } from "@/lib/entities";
import { useUiLang } from "@/components/UiLang";

const SITE = "https://www.festivelle.love";

type Currency = "USD" | "INR" | "RUB";
type Quote = { description: string; list: number; amount: number; currency: Currency; promo?: string; upgradeFrom?: string | null; includes?: string[] };
type Provider = { id: string; label: string; note: string };

const SYM = { USD: "$", INR: "₹", RUB: "₽" } as const;
export const money = (n: number, c: Currency) => (c === "RUB" ? `${n.toLocaleString("ru-RU")} ₽` : `${SYM[c]}${n.toLocaleString(c === "INR" ? "en-IN" : "en-US")}`);

const cookie = (k: string) => (typeof document === "undefined" ? "" : decodeURIComponent(document.cookie.split("; ").find((c) => c.startsWith(`${k}=`))?.split("=")[1] ?? ""));

// Which currency checkout opens with is decided by the visitor's location only — never by the site language:
//  1. the country of their connection (fv-country, set by proxy.ts from Vercel's IP lookup);
//  2. if that is unknown, the region the visitor picked on festivelle.love (fv-region, shared across *.festivelle.love);
//  3. otherwise USD.
// India → INR, Russia → RUB, everywhere else → USD. They can always switch in checkout.
export function guessCurrency(): Currency {
  if (typeof document === "undefined") return "USD";
  const where = cookie("fv-country") || cookie("fv-region");
  return where === "IN" ? "INR" : where === "RU" ? "RUB" : "USD";
}

// A calm, single-sheet checkout: price (with upgrade credit / promo), currency, then the payment method.
export function Checkout({ product, weddingId, currency: initial, onClose }: { product: string; weddingId?: string; currency?: Currency; onClose: () => void }) {
  // Printed cards are a physical product with a fixed quote: no promo codes, shipped by the print partner.
  const physical = product.startsWith("print_");
  const [currency, setCurrency] = useState<Currency>(initial ?? "USD");
  const [promo, setPromo] = useState("");
  const [applied, setApplied] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  // Paying is acceptance of the offer / terms of the seller for this currency — asked explicitly, never pre-ticked.
  const [accept, setAccept] = useState(false);
  // Words follow the studio language (lib/ui-lang.ts), never the currency.
  const { lang, ru, t } = useUiLang();
  // Razorpay needs a phone number for international (USD) card payments.
  const askPhone = currency === "USD" && providers.some((p) => p.id === "razorpay");

  useEffect(() => {
    const q = new URLSearchParams({ product, currency, ...(weddingId ? { weddingId } : {}), ...(applied ? { promo: applied } : {}) });
    let live = true;
    fetch(`/api/checkout?${q}`).then(async (r) => {
      const j = await r.json();
      if (!live) return;
      if (!r.ok) { setError(j.error); setQuote(null); if (applied) setApplied(""); return; }
      setError(null); setQuote(j.quote); setProviders(j.providers);
    });
    return () => { live = false; };
  }, [product, currency, weddingId, applied]);

  useEffect(() => { track("checkout_opened", { product }); }, [product]);

  async function pay(provider: string) {
    setBusy(provider);
    if (!accept) { setError(ru ? "Пожалуйста, примите условия оферты." : "Please accept the terms first."); setBusy(null); return; }
    track("checkout_started", { product, provider, currency });
    const r = await fetch("/api/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ product, currency, weddingId, promo: applied, provider, phone, accept: true }) });
    const j = await r.json();
    if (!r.ok) { setError(j.error); setBusy(null); return; }
    window.location.assign(j.url);
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] flex items-end justify-center bg-wine/30 backdrop-blur-md sm:items-center" onClick={onClose}>
      <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: "spring", stiffness: 260, damping: 30 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-t-[32px] bg-paper p-7 shadow-2xl sm:rounded-[32px]">
        <div className="flex items-start justify-between">
          <div>
            <p className="eyebrow text-rose">{t("One-time · no subscription", "Разовый платёж · без подписки")}</p>
            <h3 className="display mt-1 text-3xl leading-tight">{quote?.description.split(" · ").slice(0, 2).join(" · ") ?? t("Checkout", "Оплата")}</h3>
          </div>
          <button onClick={onClose} className="text-2xl text-muted hover:text-ink" aria-label={t("Close", "Закрыть")}>×</button>
        </div>

        <div className="mt-5 flex gap-1 rounded-full bg-white/70 p-1 text-sm">
          {(["USD", "INR", "RUB"] as Currency[]).map((c) => (
            <button key={c} onClick={() => setCurrency(c)} className={`flex-1 rounded-full py-1.5 transition ${currency === c ? "bg-wine text-[#fbeee6]" : "text-muted"}`}>{SYM[c]} {c}</button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {quote && (
            <motion.div key={`${quote.amount}${quote.currency}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-6 text-center">
              {quote.amount !== quote.list && <p className="text-muted line-through">{money(quote.list, quote.currency)}</p>}
              <p className="display foil text-6xl">{money(quote.amount, quote.currency)}</p>
              {quote.upgradeFrom && <p className="mt-1 text-xs text-muted">{t("What you already paid is credited.", "Уже оплаченное засчитывается.")}</p>}
              {!quote.upgradeFrom && <p className="mt-1 text-xs text-muted">{t("One-time · never renews", "Разово · без автопродления")}</p>}
            </motion.div>
          )}
        </AnimatePresence>

        {quote?.includes?.length ? (
          <details className="mt-4 rounded-2xl bg-white/60 px-4 py-3 text-sm" open>
            <summary className="cursor-pointer text-xs uppercase tracking-widest text-muted">{t("What’s included", "Что входит")}</summary>
            <ul className="mt-2 space-y-1">{quote.includes.map((f) => <li key={f} className="flex gap-2"><span className="text-rose">♡</span><span>{f}</span></li>)}</ul>
          </details>
        ) : null}

        {!physical && <form onSubmit={(e) => { e.preventDefault(); setApplied(promo.trim().toUpperCase()); }} className="mt-5 flex gap-2">
          <input value={promo} onChange={(e) => setPromo(e.target.value)} placeholder={t("Promo or partner code", "Промокод или код партнёра")} className="field !py-2 !text-sm" />
          <button className="btn btn-ghost !px-4 !py-2 text-sm" disabled={!promo.trim()}>{t("Apply", "Применить")}</button>
        </form>}
        {applied && quote?.promo && <p className="mt-2 text-xs text-emerald-700">{t(`Code ${quote.promo} applied ♥`, `Код ${quote.promo} применён ♥`)}</p>}
        {error && <p className="mt-3 text-sm text-rose">{error}</p>}

        {quote && askPhone && (
          <label className="mt-5 block text-xs text-muted">
            {t("Mobile number, with country code (needed for card payments in USD)", "Номер мобильного с кодом страны (нужен для оплаты картой в долларах)")}
            <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder="+1 555 123 4567" className="field mt-1 !py-2 !text-sm" />
          </label>
        )}

        {quote && providers.length > 0 && (
          <div className="mt-5 rounded-2xl bg-white/60 px-4 py-3 text-xs leading-relaxed text-muted">
            <p>
              {physical ? (ru ? "Доставка: карточки печатает и отправляет наш партнёр по печати после подтверждения оплаты; трек-номер придёт на email. "
                : "Delivery: our print partner prints and ships your cards once payment is confirmed; we email tracking when they leave the printer. ")
                : ru ? "Получение: онлайн, сразу после подтверждения оплаты — в вашей студии на hugs.festivelle.love; письмо-подтверждение придёт на email. Физической доставки нет. "
                : "Delivery: online, the moment payment is confirmed — your package unlocks in your studio at hugs.festivelle.love and we email a confirmation. Nothing is shipped. "}
              <a href={`${SITE}${ru ? "/ru" : ""}/delivery/`} target="_blank" rel="noopener noreferrer" className="underline">{ru ? "Подробнее" : "How delivery works"}</a>
            </p>
            <p className="mt-1.5">{ru ? "Продавец: " : "Seller: "}{sellerLine(lang)}</p>
            <label className="mt-2.5 flex items-start gap-2 text-ink">
              <input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} className="mt-0.5" />
              <span>
                {ru ? <>Я принимаю <a href={`${SITE}/ru/offer/`} target="_blank" rel="noopener noreferrer" className="underline">публичную оферту</a>, <a href={`${SITE}/ru/refunds/`} target="_blank" rel="noopener noreferrer" className="underline">условия возврата</a> и <a href={`${SITE}/ru/personal-data/`} target="_blank" rel="noopener noreferrer" className="underline">политику обработки персональных данных</a></>
                  : <>I accept the <a href={`${SITE}/terms/`} target="_blank" rel="noopener noreferrer" className="underline">Terms of Service</a>, the <a href={`${SITE}/refunds/`} target="_blank" rel="noopener noreferrer" className="underline">Refund Policy</a> and the <a href={`${SITE}/privacy/`} target="_blank" rel="noopener noreferrer" className="underline">Privacy Policy</a></>}
              </span>
            </label>
          </div>
        )}

        <div className="mt-5 space-y-2">
          {quote && providers.map((p) => (
            <button key={p.id} onClick={() => pay(p.id)} disabled={!!busy || !accept} className="flex w-full items-center justify-between rounded-2xl border border-line bg-white/70 px-5 py-3.5 text-left transition hover:-translate-y-0.5 hover:border-rose hover:shadow-md disabled:opacity-50">
              <span><span className="block font-medium">{p.label}</span><span className="text-xs text-muted">{p.note}</span></span>
              <span className="text-rose">{busy === p.id ? "…" : "→"}</span>
            </button>
          ))}
          {quote && !providers.length && (
            <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
              <p>{currency === "RUB" ? t("Paying in roubles isn’t available yet. If you have an international card, you can pay in dollars or rupees today:", "Оплата в рублях пока недоступна. Если у вас есть международная карта, можно оплатить в долларах или рупиях уже сегодня:") : t(`Payments in ${currency} aren’t available yet. You can pay in another currency:`, `Оплата в ${currency} пока недоступна. Можно оплатить в другой валюте:`)}</p>
              <div className="mt-3 flex gap-2">
                {(["USD", "INR"] as Currency[]).filter((c) => c !== currency).map((c) => (
                  <button key={c} onClick={() => setCurrency(c)} className="btn btn-ghost !px-4 !py-1.5 text-sm">{t(`Pay in ${c}`, `Оплатить в ${c}`)}</button>
                ))}
              </div>
              <p className="mt-3 text-xs">{t("Or write to us via the heart below and we’ll find a way together.", "Или напишите нам через сердечко внизу — вместе найдём способ.")}</p>
            </div>
          )}
        </div>
        <p className="mt-5 text-center text-[11px] text-muted">{ru ? <>Безопасная оплата. Ваша ссылка заработает сразу после подтверждения платежа.<br />Оплачивая, вы соглашаетесь с <a href={`${SITE}/ru/offer/`} target="_blank" rel="noopener noreferrer" className="underline">офертой</a> и <a href={`${SITE}/ru/refunds/`} target="_blank" rel="noopener noreferrer" className="underline">условиями отмены и возврата</a>.</> : <>Secure checkout. Your link goes live the moment payment is confirmed.<br />By paying you agree to our <a href="https://festivelle.love/terms/" target="_blank" rel="noopener noreferrer" className="underline">Terms</a> and <a href="https://festivelle.love/refunds/" target="_blank" rel="noopener noreferrer" className="underline">Cancellation &amp; Refund Policy</a>.</>}</p>
      </motion.div>
    </motion.div>
  );
}
