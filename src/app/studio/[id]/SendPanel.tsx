"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Wedding } from "@/lib/db";
import type { Pricing, Tier } from "@/lib/pricing";
import { suitePrice } from "@/lib/pricing-math";
import { track } from "@/components/Analytics";
import { priceGroup, displayNames } from "@/lib/occasions";
import { Checkout, guessCurrency, money } from "@/components/Checkout";
import { LiveRsvps } from "./LiveRsvps";
import { useUiLang } from "@/components/UiLang";
import { pricingText } from "@/lib/ui-labels";

const TIERS: Tier[] = ["basic", "premium", "luxury"];
const rank = (t?: string | null) => TIERS.indexOf(t as Tier);

// Packages, live link, hosting window and extensions.
function Publishing({ wedding, published, onPublish, origin }: { wedding: Wedding; published: boolean; onPublish: (v: boolean) => void; origin: string }) {
  const { lang, ru, t } = useUiLang();
  const [pricing, setPricing] = useState<Pricing | null>(null);
  const [currency, setCurrency] = useState<"USD" | "INR" | "RUB">(() => guessCurrency());
  const [buy, setBuy] = useState<string | null>(null);
  // Package chosen on festivelle.love/pricing (remembered by the studio) is highlighted instead of "most loved".
  const [hint] = useState<Tier | null>(() => { try { const h = sessionStorage.getItem(`fv-tier-${wedding.id}`); return TIERS.includes(h as Tier) ? (h as Tier) : null; } catch { return null; } });
  const star: Tier = hint ?? "premium";
  useEffect(() => { track("share_opened", { paid: !!wedding.tier }); }, [wedding.tier]);
  useEffect(() => {
    fetch("/api/pricing").then((r) => r.json()).then((j) => setPricing(j.pricing));
  }, []);
  const group = priceGroup(wedding.profile);
  const pk = pricing?.packages[group];
  const expires = wedding.expires_at ? new Date(wedding.expires_at) : null;
  const expired = !!expires && expires < new Date();
  const live = wedding.subdomain && process.env.NEXT_PUBLIC_ROOT_DOMAIN ? `https://${wedding.subdomain}.${process.env.NEXT_PUBLIC_ROOT_DOMAIN}` : `${origin}/w/${wedding.slug}`;

  return (
    <div className="mt-8 rounded-2xl border border-line p-5">
      {!wedding.tier ? (
        <>
          <p className="font-medium">{t("Make it yours to share", "Готово к тому, чтобы делиться")}</p>
          <p className="text-sm text-muted">{t("Designing is free, as long as you like. Pay once to share it: your link", "Создавать дизайн можно бесплатно и сколько угодно. Платите один раз, когда захотите поделиться: ваша ссылка")} <span className="text-ink">{`${origin.replace(/^https?:\/\//, "")}/w/${wedding.slug}`}</span> {t("goes live the moment payment is confirmed. No subscription, never auto-renews.", "заработает сразу после подтверждения оплаты. Без подписки и автопродления.")}</p>
        </>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-medium">{expired ? t("Hosting has ended", "Срок размещения истёк") : published ? t("Your site is live", "Ваш сайт опубликован") : t("Ready to go live", "Всё готово к публикации")}</p>
            <p className="text-sm text-muted">{ru ? "Пакет " : ""}{pk?.[wedding.tier].name ?? wedding.tier}{ru ? "" : " package"}{expires ? ` · ${expired ? t("ended", "завершён") : t("online until", "онлайн до")} ${expires.toLocaleDateString(ru ? "ru-RU" : undefined, { day: "numeric", month: "long", year: "numeric" })}` : ""}</p>
          </div>
          {!expired && <button onClick={() => onPublish(!published)} className={`btn !px-4 !py-2 ${published ? "btn-ghost" : "btn-dark"}`}>{published ? t("Unpublish", "Снять с публикации") : t("Publish", "Опубликовать")}</button>}
        </div>
      )}

      {published && !expired && (
        <input readOnly value={live} onFocus={(e) => e.target.select()} className="field mt-4 !text-sm" />
      )}

      {pk && rank(wedding.tier) < 2 && (
        <div className="mt-4 grid gap-2">
          {TIERS.filter((t) => rank(t) > rank(wedding.tier)).map((t, i) => (
            <motion.button key={t} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} onClick={() => setBuy(`site_${t}`)}
              className={`group rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-lg ${t === star ? "border-rose bg-white" : "border-line bg-white/60"}`}>
              <div className="flex items-baseline justify-between">
                <span className="display text-2xl">{pk[t].name}{t === star && <span className="ml-2 align-middle text-[10px] uppercase tracking-widest text-rose">{hint ? (ru ? "ваш выбор" : "your choice") : (ru ? "рекомендуем" : "recommended")}</span>}</span>
                <span className="display text-2xl">{money(pk[t].price[currency], currency)}</span>
              </div>
              <ul className="mt-2 space-y-0.5 text-xs text-muted">{pk[t].features.map((f) => <li key={f}>♡ {pricingText(f, lang)}</li>)}</ul>
            </motion.button>
          ))}
        </div>
      )}

      {pricing && pk && !wedding.tier && !wedding.video_tier && group !== "greeting" && (
        <div className="mt-4 rounded-2xl border border-dashed border-rose/50 bg-white/50 p-4">
          <p className="text-[10px] uppercase tracking-widest text-rose">{t("Suite", "Комплект")} · {t("save", "выгода")} {pricing.suiteDiscountPct}%</p>
          <p className="mt-1 text-sm text-muted">{t("The website and a video invitation in the same design, bought together.", "Сайт и видеоприглашение в одном стиле — вместе выгоднее.")}</p>
          <div className="mt-2 grid gap-2">
            {(["premium", "luxury"] as Tier[]).map((t) => {
              const sp = suitePrice(pricing, group, t, currency);
              return (
                <button key={t} onClick={() => setBuy(`suite_${t}`)} className="flex items-baseline justify-between rounded-xl border border-line bg-white/70 px-4 py-2.5 text-left text-sm transition hover:border-rose">
                  <span>{pk[t].name} + {ru ? `видео ${pricing.video[t].name}` : `${pricing.video[t].name} video`}</span>
                  <span><span className="mr-1.5 text-xs text-muted line-through">{money(sp.full, currency)}</span><span className="display text-lg">{money(sp.price, currency)}</span></span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {wedding.tier && pricing && (
        <div className="mt-5">
          <p className="text-sm font-medium">{expired ? t("Bring it back", "Вернуть онлайн") : t("Keep it online longer", "Продлить размещение")}</p>
          <p className="text-xs text-muted">{t("One-time, never auto-renews.", "Разовый платёж, без автопродления.")}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {pricing.hosting.extensions.map((e) => (
              <button key={e.id} onClick={() => setBuy(e.id)} className="rounded-xl border border-line bg-white/60 px-3 py-2 text-left text-sm transition hover:border-rose">
                <span className="block">{pricingText(e.label, lang)}</span><span className="text-muted">{money(e.price[currency], currency)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <AnimatePresence>{buy && <Checkout product={buy} weddingId={wedding.id} currency={currency} onClose={() => setBuy(null)} />}</AnimatePresence>
    </div>
  );
}

type Props = { wedding: Wedding; published: boolean; onPublish: (v: boolean) => void; onClose: () => void; realtimeUrl: string; capabilities: { email: boolean; domains: boolean } };

export function SendPanel({ wedding, published, onPublish, onClose, realtimeUrl, capabilities }: Props) {
  const { ru, t } = useUiLang();
  const [origin] = useState(() => (typeof window === "undefined" ? "" : window.location.origin));
  const [guests, setGuests] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [domain, setDomain] = useState(wedding.custom_domain ?? "");
  const [domainStatus, setDomainStatus] = useState<string | null>(null);
  const url = wedding.subdomain && process.env.NEXT_PUBLIC_ROOT_DOMAIN ? `https://${wedding.subdomain}.${process.env.NEXT_PUBLIC_ROOT_DOMAIN}` : `${origin}/w/${wedding.slug}`;
  // The message guests receive is in the celebration's language; MAX (Russia's messenger) leads for Russian.
  const guestRu = wedding.profile.language === "ru";
  const invited = guestRu ? "Приглашаем вас" : "You're invited";
  const text = encodeURIComponent(`${invited} — ${displayNames(wedding.profile)} ✨ ${url}`);
  const withMax = ru || guestRu;
  const messengers = [
    { id: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${text}` },
    { id: "telegram", label: "Telegram", href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(`${invited} ✨`)}` },
    { id: "max", label: "MAX", href: `https://max.ru/:share?text=${text}` },
  ];
  const shown = withMax ? ["max", "telegram", "whatsapp"].map((id) => messengers.find((m) => m.id === id)!) : messengers.filter((m) => m.id !== "max");

  async function sendInvites() {
    const list = guests.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
      const email = l.match(/[^\s<>,]+@[^\s<>,]+/)?.[0] ?? "";
      return { name: l.replace(email, "").replace(/[<>,]/g, "").trim() || email.split("@")[0], email };
    }).filter((g) => g.email);
    if (!list.length) return setStatus(t("Add one guest per line, like: Priya Sharma priya@example.com", "По одному гостю в строке, например: Ольга Иванова olga@example.ru"));
    setStatus(t("Sending…", "Отправляю…"));
    const res = await fetch(`/api/weddings/${wedding.id}/send`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ guests: list }) });
    const data = await res.json();
    setStatus(res.ok ? data.message : data.error);
    if (res.ok) setGuests("");
  }

  async function connectDomain() {
    setDomainStatus(t("Connecting…", "Подключаю…"));
    const res = await fetch(`/api/weddings/${wedding.id}/domain`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ domain }) });
    const data = await res.json();
    setDomainStatus(res.ok ? data.message : data.error);
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex justify-end bg-wine/25 backdrop-blur-md" onClick={onClose}>
      <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 260, damping: 32 }} onClick={(e) => e.stopPropagation()} className="scroll-soft h-full w-full max-w-md overflow-y-auto bg-paper/95 p-7 shadow-[-30px_0_80px_-30px_rgba(74,20,36,.5)] backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <h2 className="display text-[2.2rem]">{ru ? <>Поделитесь <em className="text-rose">радостью</em></> : <>Share your <em className="text-rose">joy</em></>}</h2>
          <button onClick={onClose} className="text-2xl text-muted hover:text-ink" aria-label={t("Close", "Закрыть")}>×</button>
        </div>

        <Publishing wedding={wedding} published={published} onPublish={onPublish} origin={origin} />
        <div className="mt-4">
          {published && (
            <>
              <div className={`mt-3 grid gap-2 text-sm ${shown.length > 2 ? "grid-cols-2" : "grid-cols-3"}`}>
                <button onClick={() => navigator.clipboard.writeText(url)} className="btn btn-ghost !px-2 !py-2">{t("Copy link", "Скопировать ссылку")}</button>
                {shown.map((m) => <a key={m.id} target="_blank" rel="noopener noreferrer" href={m.href} className="btn btn-ghost !px-2 !py-2">{m.label}</a>)}
              </div>
              <a href={`/w/${wedding.slug}/invite`} target="_blank" className="mt-2 block text-center text-sm text-muted underline underline-offset-4">{t("Print or save invitation as PDF", "Распечатать или сохранить приглашение в PDF")}</a>
            </>
          )}
        </div>

        {published && (
          <div className="mt-6 rounded-2xl border border-line p-5">
            <p className="font-medium">{t("Email invitations", "Приглашения по почте")}</p>
            <p className="text-sm text-muted">{t("One guest per line — name and email.", "По одному гостю в строке — имя и email.")}</p>
            <textarea value={guests} onChange={(e) => setGuests(e.target.value)} rows={5} placeholder={"Priya Sharma priya@example.com\nОльга Иванова olga@example.ru"} className="field mt-3 !text-sm" />
            <button onClick={sendInvites} className="btn btn-dark mt-3 w-full">{t("Send invitations", "Отправить приглашения")}</button>
            {!capabilities.email && <p className="mt-2 text-xs text-muted">{t("Email delivery isn’t configured yet — guests will be saved and sent once it is.", "Отправка писем ещё не настроена — гости сохранятся, и приглашения уйдут, как только она заработает.")}</p>}
            {status && <p className="mt-3 text-sm">{status}</p>}
          </div>
        )}

        {published && wedding.tier === "luxury" && (
          <div className="mt-6 rounded-2xl border border-line p-5">
            <p className="font-medium">{t("Your own domain", "Свой домен")}</p>
            <p className="text-sm text-muted">{t("e.g. anya-and-rohan.com — we connect it for you.", "например, anya-i-rohan.ru — мы подключим его за вас.")}</p>
            <div className="mt-3 flex gap-2">
              <input value={domain} onChange={(e) => setDomain(e.target.value.trim().toLowerCase())} placeholder="yournames.com" className="field !text-sm" />
              <button onClick={connectDomain} disabled={!domain} className="btn btn-ghost !px-4 disabled:opacity-40">{t("Connect", "Подключить")}</button>
            </div>
            {(!capabilities.domains || wedding.tier !== "luxury") && <p className="mt-2 text-xs text-muted">{t("Your own domain is included with the top package.", "Свой домен входит в старший пакет.")}</p>}
            {domainStatus && <p className="mt-3 whitespace-pre-line text-sm">{domainStatus}</p>}
          </div>
        )}

        <a href={`/studio/${wedding.id}/guests`} className="mt-6 flex items-center justify-between rounded-2xl border border-line bg-white/60 p-5 transition hover:border-rose">
          <span><span className="block font-medium">{t("Guest list & RSVPs", "Список гостей и ответы")}</span><span className="text-sm text-muted">{t("Households, per-event invites, meals, personal WhatsApp/Telegram links, reminders, CSV, guest photos", "Семьи, приглашения на отдельные события, меню, личные ссылки для MAX, Telegram и WhatsApp, напоминания, CSV, фото гостей")}</span></span>
          <span className="text-rose">→</span>
        </a>

        <div className="mt-6 rounded-2xl border border-line p-5">
          <p className="font-medium">{t("Replies, live", "Ответы в реальном времени")}</p>
          <LiveRsvps weddingId={wedding.id} realtimeUrl={realtimeUrl} />
        </div>
      </motion.aside>
    </motion.div>
  );
}
