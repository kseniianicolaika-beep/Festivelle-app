"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { track } from "@/components/Analytics";
import { sellerFor, sellerLine } from "@/lib/entities";

const SITE = "https://www.festivelle.love";

type Currency = "USD" | "INR" | "RUB";
type Quote = { description: string; list: number; amount: number; currency: Currency; promo?: string; upgradeFrom?: string | null; includes?: string[] };
type Provider = { id: string; label: string; note: string };

const SYM = { USD: "$", INR: "₹", RUB: "₽" } as const;
export const money = (n: number, c: Currency) => (c === "RUB" ? `${n.toLocaleString("ru-RU")} ₽` : `${SYM[c]}${n.toLocaleString(c === "INR" ? "en-IN" : "en-US")}`);

const cookie = (k: string) => (typeof document === "undefined" ? "" : decodeURIComponent(document.cookie.split("; ").find((c) => c.startsWith(`${k}=`))?.split("=")[1] ?? ""));

// Which currency (and so which payment method) to open with:
//  1. the region the visitor picked on festivelle.love (fv-region cookie, shared across *.festivelle.love)
//  2. the country of their connection (fv-country, set by proxy.ts from Vercel's IP lookup)
//  3. the browser language.
// Russia → RUB (YooKassa), India → INR (Razorpay), elsewhere → USD. They can always switch.
export function guessCurrency(): Currency {
  if (typeof navigator === "undefined") return "USD";
  const pick = cookie("fv-region") || cookie("fv-country");
  if (pick === "RU") return "RUB";
  if (pick === "IN") return "INR";
  if (pick) return "USD";
  const l = navigator.language.toLowerCase();
  return l.startsWith("ru") ? "RUB" : l.endsWith("-in") || l.startsWith("hi") ? "INR" : "USD";
}

// A calm, single-sheet checkout: price (with upgrade credit / promo), currency, then the payment method.
export function Checkout({ product, weddingId, currency: initial, onClose }: { product: string; weddingId?: string; currency?: Currency; onClose: () => void }) {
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
  const ru = currency === "RUB";
  const seller = sellerFor(currency);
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
            <p className="eyebrow text-rose">One-time · no subscription</p>
            <h3 className="display mt-1 text-3xl leading-tight">{quote?.description.split(" · ").slice(0, 2).join(" · ") ?? "Checkout"}</h3>
          </div>
          <button onClick={onClose} className="text-2xl text-muted hover:text-ink" aria-label="Close">×</button>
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
              {quote.upgradeFrom && <p className="mt-1 text-xs text-muted">What you already paid is credited.</p>}
              {!quote.upgradeFrom && <p className="mt-1 text-xs text-muted">One-time · never renews</p>}
            </motion.div>
          )}
        </AnimatePresence>

        {quote?.includes?.length ? (
          <details className="mt-4 rounded-2xl bg-white/60 px-4 py-3 text-sm" open>
            <summary className="cursor-pointer text-xs uppercase tracking-widest text-muted">What’s included</summary>
            <ul className="mt-2 space-y-1">{quote.includes.map((f) => <li key={f} className="flex gap-2"><span className="text-rose">♡</span><span>{f}</span></li>)}</ul>
          </details>
        ) : null}

        <form onSubmit={(e) => { e.preventDefault(); setApplied(promo.trim().toUpperCase()); }} className="mt-5 flex gap-2">
          <input value={promo} onChange={(e) => setPromo(e.target.value)} placeholder="Promo or partner code" className="field !py-2 !text-sm" />
          <button className="btn btn-ghost !px-4 !py-2 text-sm" disabled={!promo.trim()}>Apply</button>
        </form>
        {applied && quote?.promo && <p className="mt-2 text-xs text-emerald-700">Code {quote.promo} applied ♥</p>}
        {error && <p className="mt-3 text-sm text-rose">{error}</p>}

        {quote && askPhone && (
          <label className="mt-5 block text-xs text-muted">
            Mobile number, with country code (needed for card payments in USD)
            <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder="+1 555 123 4567" className="field mt-1 !py-2 !text-sm" />
          </label>
        )}

        {quote && providers.length > 0 && (
          <div className="mt-5 rounded-2xl bg-white/60 px-4 py-3 text-xs leading-relaxed text-muted">
            <p>
              {ru ? "Получение: онлайн, сразу после подтверждения оплаты — в вашей студии на hugs.festivelle.love; письмо-подтверждение придёт на email. Физической доставки нет. "
                : "Delivery: online, the moment payment is confirmed — your package unlocks in your studio at hugs.festivelle.love and we email a confirmation. Nothing is shipped. "}
              <a href={`${SITE}${ru ? "/ru" : ""}/delivery/`} target="_blank" rel="noopener noreferrer" className="underline">{ru ? "Подробнее" : "How delivery works"}</a>
            </p>
            <p className="mt-1.5">{ru ? "Продавец: " : "Seller: "}{sellerLine(seller, ru ? "ru" : "en")}</p>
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
              <p>{currency === "RUB" ? "Paying in roubles isn’t available yet. If you have an international card, you can pay in dollars or rupees today:" : `Payments in ${currency} aren’t available yet. You can pay in another currency:`}</p>
              <div className="mt-3 flex gap-2">
                {(["USD", "INR"] as Currency[]).filter((c) => c !== currency).map((c) => (
                  <button key={c} onClick={() => setCurrency(c)} className="btn btn-ghost !px-4 !py-1.5 text-sm">Pay in {c}</button>
                ))}
              </div>
              <p className="mt-3 text-xs">Or write to us via the heart below and we’ll find a way together.</p>
            </div>
          )}
        </div>
        <p className="mt-5 text-center text-[11px] text-muted">Secure checkout. Your link goes live the moment payment is confirmed.<br />By paying you agree to our <a href="https://festivelle.love/terms/" target="_blank" rel="noopener noreferrer" className="underline">Terms</a> and <a href="https://festivelle.love/refunds/" target="_blank" rel="noopener noreferrer" className="underline">Cancellation &amp; Refund Policy</a>.</p>
      </motion.div>
    </motion.div>
  );
}
