"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { useUiLang } from "@/components/UiLang";
import { Checkout, guessCurrency, money } from "@/components/Checkout";
import { uploadAsset } from "@/lib/upload-client";
import { printPixels, SIZES, type Format, type Paper, type PrintProduct, type Size } from "@/lib/print/core";

export type GuestAddr = { id: string; name: string; address: { line1?: string; line2?: string; city?: string; postcode?: string; state?: string; country?: string } | null };
export type PastOrder = { id: string; status: string; quantity: number; price: string | null; currency: string | null; tracking: { carrier?: string; number?: string; url?: string }[] | null; created_at: string };
type Quote = { provider: string; currency: "USD" | "INR"; items: number; shipping: number; cost: number; price: number; quantity: number; shipments: number };
type Addr = { name: string; line1: string; line2: string; city: string; postcode: string; state: string; country: string; phone: string };

const EMPTY: Addr = { name: "", line1: "", line2: "", city: "", postcode: "", state: "", country: "", phone: "" };
const STATUS: Record<string, [string, string]> = {
  requested: ["Requested — we'll reply by email", "Запрос отправлен — ответим по email"], paid: ["Paid", "Оплачено"], submitted: ["At the printer", "В печати"],
  in_production: ["Printing", "Печатается"], shipped: ["Shipped", "Отправлено"], delivered: ["Delivered", "Доставлено"], cancelled: ["Cancelled", "Отменено"], failed: ["Needs attention — we'll be in touch", "Требует внимания — мы свяжемся с вами"],
};

const complete = (a: Partial<Addr>) => !!(a.line1 && a.city && a.postcode && /^[A-Za-z]{2}$/.test(a.country ?? ""));

export function PrintOrder({ weddingId, workspaceId, docId, live, landscape, guests: initialGuests, past, hostEmail, children }: { weddingId: string; workspaceId: string; docId: string; live: boolean; landscape: boolean; guests: GuestAddr[]; past: PastOrder[]; hostEmail: string; children: React.ReactNode }) {
  const { ru, t } = useUiLang();
  const [format, setFormat] = useState<Format>("folded");
  const [size, setSize] = useState<Size>("5x7");
  const [paper, setPaper] = useState<Paper>("standard");
  const [envelopes, setEnvelopes] = useState(true);
  const [quantity, setQuantity] = useState(50);
  const [mode, setMode] = useState<"me" | "guests">("me");
  const [addr, setAddr] = useState<Addr>(EMPTY);
  const [guests, setGuests] = useState(initialGuests);
  const [picked, setPicked] = useState<Set<string>>(new Set(initialGuests.filter((g) => complete(g.address ?? {})).map((g) => g.id)));
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<Addr>>({});
  const [notes, setNotes] = useState("");
  const [currency, setCurrency] = useState<"USD" | "INR">(() => (guessCurrency() === "INR" ? "INR" : "USD"));
  const [fetched, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [checkout, setCheckout] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const pieceRef = useRef<HTMLDivElement>(null);

  const product: PrintProduct = { format, size, paper, envelopes, orientation: landscape ? "landscape" : "portrait" };
  const body = { weddingId, docId, product, mode, quantity, currency, shipTo: { ...addr, country: addr.country.toUpperCase() }, guestIds: [...picked] };
  const ready = mode === "me" ? !!addr.name && complete(addr) && quantity >= 1 : picked.size > 0;
  const key = JSON.stringify(body);
  const quote = live && ready ? fetched : null;

  // Live quote (debounced) whenever the order changes.
  useEffect(() => {
    if (!live || !ready) return;
    let on = true;
    const id = setTimeout(async () => {
      setBusy("quote");
      const r = await fetch("/api/print/quote", { method: "POST", headers: { "content-type": "application/json" }, body: key });
      const j = await r.json().catch(() => ({}));
      if (!on) return;
      setBusy(null);
      if (!r.ok) { setQuote(null); setError(j.error ?? t("No quote right now.", "Сейчас не удалось рассчитать цену.")); return; }
      setError(null); setQuote(j.quote);
    }, 700);
    return () => { on = false; clearTimeout(id); };
  }, [key, live, ready, t]);

  // High-resolution print file: the piece rendered at 300 dpi for the chosen size, with 3 mm bleed, as JPEG.
  async function printFile(): Promise<File> {
    const node = pieceRef.current?.firstElementChild as HTMLElement | null;
    if (!node) throw new Error("no piece");
    const { width, height } = printPixels(product);
    const { toCanvas } = await import("html-to-image");
    const rect = node.getBoundingClientRect();
    const scale = Math.max(width / rect.width, height / rect.height);
    const src = await toCanvas(node, { pixelRatio: scale, cacheBust: true });
    const out = Object.assign(document.createElement("canvas"), { width, height });
    const ctx = out.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    // Cover the whole sheet (bleed included), centred.
    const s = Math.max(width / src.width, height / src.height);
    ctx.drawImage(src, (width - src.width * s) / 2, (height - src.height * s) / 2, src.width * s, src.height * s);
    const blob: Blob = await new Promise((res, rej) => out.toBlob((b) => (b ? res(b) : rej(new Error("render"))), "image/jpeg", 0.93));
    return new File([blob], `print-${docId}-${width}x${height}.jpg`, { type: "image/jpeg" });
  }

  async function pay() {
    setError(null);
    try {
      setBusy("file");
      const asset = await uploadAsset(await printFile(), workspaceId, { kind: "other", weddingId });
      setBusy("order");
      const r = await fetch("/api/print/orders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, fileKey: asset.key }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setCheckout(`print_${j.id}`);
      setCurrency(j.currency);
    } catch (e) { setError((e as Error).message || t("Something went wrong — please try again.", "Что-то пошло не так — попробуйте ещё раз.")); }
    finally { setBusy(null); }
  }

  async function request() {
    setBusy("request");
    const r = await fetch("/api/print/request", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ weddingId, docId, product, quantity, notes, shipTo: { ...addr, country: addr.country.toUpperCase(), email: hostEmail } }) });
    const j = await r.json().catch(() => ({}));
    setBusy(null);
    if (!r.ok) return setError(j.error);
    setSent(true);
  }

  async function saveAddress(g: GuestAddr, clear = false) {
    const address = clear ? null : { ...draft, country: (draft.country ?? "").toUpperCase() };
    const r = await fetch("/api/print/guest-address", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ weddingId, guestId: g.id, address }) });
    const j = await r.json();
    if (!r.ok) return setError(j.error);
    setGuests((all) => all.map((x) => (x.id === g.id ? { ...x, address: j.address } : x)));
    setPicked((p) => { const n = new Set(p); if (j.address) n.add(g.id); else n.delete(g.id); return n; });
    setEditing(null);
  }

  const seg = (on: boolean) => `flex-1 rounded-full py-1.5 transition ${on ? "bg-wine text-[#fbeee6]" : "text-muted"}`;
  const field = (k: keyof Addr, label: string, cls = "") => (
    <input value={addr[k]} onChange={(e) => setAddr({ ...addr, [k]: e.target.value })} placeholder={label} className={`field !py-2 !text-sm ${cls}`} maxLength={k === "country" ? 2 : 120} />
  );

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,420px)_1fr]">
      <div>
        <div ref={pieceRef} className={`mx-auto w-full ${landscape ? "max-w-[420px]" : "max-w-[340px]"} shadow-[0_40px_80px_-50px_rgba(74,20,36,.7)]`}>{children}</div>
        <p className="mt-3 text-center text-xs text-muted">{t(`Print file: ${printPixels(product).width} × ${printPixels(product).height} px · 300 dpi · 3 mm bleed`, `Файл для печати: ${printPixels(product).width} × ${printPixels(product).height} px · 300 dpi · вылеты 3 мм`)}</p>
      </div>

      <div className="glass rounded-[28px] p-6 md:p-8">
        <p className="eyebrow text-muted">{t("Card", "Открытка")}</p>
        <div className="mt-2 flex gap-1 rounded-full bg-white/60 p-1 text-sm">
          <button className={seg(format === "folded")} onClick={() => setFormat("folded")}>{t("Folded", "Сложенная")}</button>
          <button className={seg(format === "flat")} onClick={() => setFormat("flat")}>{t("Flat", "Плоская")}</button>
        </div>
        <div className="mt-2 flex gap-1 rounded-full bg-white/60 p-1 text-sm">
          {(Object.keys(SIZES) as Size[]).map((s) => <button key={s} className={seg(size === s)} onClick={() => setSize(s)}>{SIZES[s].label.split(" · ")[0]}</button>)}
        </div>
        <div className="mt-2 flex gap-1 rounded-full bg-white/60 p-1 text-sm">
          <button className={seg(paper === "standard")} onClick={() => setPaper("standard")}>{t("Silk paper", "Шёлковая бумага")}</button>
          <button className={seg(paper === "premium")} onClick={() => setPaper("premium")}>{t("Premium matte", "Премиум матовая")}</button>
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={envelopes} onChange={(e) => setEnvelopes(e.target.checked)} /> {t("With envelopes", "С конвертами")}</label>

        {live && (
          <>
            <p className="eyebrow mt-6 text-muted">{t("Delivery", "Доставка")}</p>
            <div className="mt-2 flex gap-1 rounded-full bg-white/60 p-1 text-sm">
              <button className={seg(mode === "me")} onClick={() => setMode("me")}>{t("Ship to me", "Мне")}</button>
              <button className={seg(mode === "guests")} onClick={() => setMode("guests")}>{t("Mail each guest", "Каждому гостю")}</button>
            </div>
          </>
        )}

        {(mode === "me" || !live) ? (
          <div className="mt-4 grid grid-cols-2 gap-2">
            <label className="col-span-2 text-xs text-muted">{t("Quantity", "Количество")}<input type="number" min={1} max={500} value={quantity} onChange={(e) => setQuantity(Math.max(1, Math.min(500, Number(e.target.value) || 1)))} className="field mt-1 !py-2 !text-sm" /></label>
            {field("name", t("Full name", "Имя и фамилия"), "col-span-2")}
            {field("line1", t("Street address", "Улица, дом"), "col-span-2")}
            {field("line2", t("Apartment, building (optional)", "Квартира, корпус (необязательно)"), "col-span-2")}
            {field("city", t("City", "Город"))}
            {field("postcode", t("Postcode", "Индекс"))}
            {field("state", t("State / region", "Регион"))}
            {field("country", t("Country code (IN, GB…)", "Код страны (IN, GB…)"))}
            {field("phone", t("Phone (for the courier)", "Телефон (для курьера)"), "col-span-2")}
          </div>
        ) : (
          <div className="mt-4 max-h-[360px] space-y-1 overflow-y-auto text-sm">
            {!guests.length && <p className="text-muted">{t("Add guests on the Guests page first.", "Сначала добавьте гостей на странице «Гости».")}</p>}
            {guests.map((g) => (
              <div key={g.id} className="rounded-xl bg-white/50 px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" disabled={!complete(g.address ?? {})} checked={picked.has(g.id)} onChange={(e) => setPicked((p) => { const n = new Set(p); if (e.target.checked) n.add(g.id); else n.delete(g.id); return n; })} />
                    <span>{g.name}</span>
                  </label>
                  <button className="text-xs text-muted underline" onClick={() => { setEditing(editing === g.id ? null : g.id); setDraft({ ...(g.address ?? {}) }); }}>{g.address ? `${g.address.city}, ${g.address.country}` : t("add address", "добавить адрес")}</button>
                </div>
                {editing === g.id && (
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {(["line1", "line2", "city", "postcode", "state", "country"] as const).map((k) => (
                      <input key={k} value={draft[k] ?? ""} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} placeholder={{ line1: t("Street", "Улица"), line2: t("Apt", "Кв."), city: t("City", "Город"), postcode: t("Postcode", "Индекс"), state: t("Region", "Регион"), country: "IN / GB / US" }[k]} className={`field !py-1.5 !text-xs ${k === "line1" ? "col-span-2" : ""}`} />
                    ))}
                    <div className="col-span-2 flex gap-3 text-xs">
                      <button className="btn btn-ghost !px-3 !py-1" onClick={() => saveAddress(g)}>{t("Save", "Сохранить")}</button>
                      {g.address && <button className="text-rose" onClick={() => saveAddress(g, true)}>{t("Remove", "Удалить")}</button>}
                    </div>
                  </div>
                )}
              </div>
            ))}
            <p className="pt-2 text-xs text-muted">{t("One card per selected guest, each posted to their own address.", "По одной открытке каждому выбранному гостю, на его адрес.")}</p>
          </div>
        )}

        {live ? (
          <div className="mt-6">
            {quote && (
              <div className="rounded-2xl bg-white/60 p-4 text-sm">
                <p className="flex justify-between"><span>{t(`Printing · ${quote.quantity} cards`, `Печать · ${quote.quantity} шт.`)}</span><span>{money(quote.items, quote.currency)}</span></p>
                <p className="flex justify-between"><span>{t(`Shipping · ${quote.shipments} ${quote.shipments === 1 ? "parcel" : "parcels"}`, `Доставка · отправлений: ${quote.shipments}`)}</span><span>{money(quote.shipping, quote.currency)}</span></p>
                <p className="flex justify-between text-muted"><span>{t("Festivelle design & handling", "Дизайн и сопровождение Festivelle")}</span><span>{money(Math.round((quote.price - quote.cost) * 100) / 100, quote.currency)}</span></p>
                <p className="mt-2 flex justify-between border-t border-line pt-2 font-medium"><span>{t("Total", "Итого")}</span><span className="display text-2xl">{money(quote.price, quote.currency)}</span></p>
              </div>
            )}
            {busy === "quote" && <p className="mt-2 text-xs text-muted">{t("Asking the printer…", "Узнаём цену у типографии…")}</p>}
            <div className="mt-3 flex gap-1 rounded-full bg-white/60 p-1 text-xs">
              {(["USD", "INR"] as const).map((c) => <button key={c} className={seg(currency === c)} onClick={() => setCurrency(c)}>{c}</button>)}
            </div>
            <button disabled={!quote || !!busy} onClick={pay} className="btn btn-dark mt-4 w-full !py-3 disabled:opacity-50">
              {busy === "file" ? t("Preparing the print file…", "Готовим файл для печати…") : busy === "order" ? "…" : t("Continue to payment", "Перейти к оплате")}
            </button>
          </div>
        ) : sent ? (
          <p className="mt-6 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">{t("Thank you ♥ We'll email you a price and proof. Nothing has been charged.", "Спасибо ♥ Мы пришлём цену и макет по email. Оплата не списывалась.")}</p>
        ) : (
          <div className="mt-6">
            <p className="text-sm text-muted">{t("Online printing is being connected. Tell us what you need and we'll reply with a price — nothing is charged now.", "Онлайн-печать скоро подключим. Расскажите, что нужно, и мы ответим с ценой — сейчас ничего не списывается.")}</p>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} placeholder={t("Notes (paper, deadline…)", "Пожелания (бумага, сроки…)")} className="field mt-3 !text-sm" rows={3} />
            <button disabled={!ready || !!busy} onClick={request} className="btn btn-dark mt-3 w-full !py-3 disabled:opacity-50">{t("Request printed cards", "Запросить печать")}</button>
          </div>
        )}
        {error && <p className="mt-3 text-sm text-rose">{error}</p>}

        {past.length > 0 && (
          <div className="mt-8">
            <p className="eyebrow text-muted">{t("Your print orders", "Ваши заказы печати")}</p>
            <ul className="mt-2 space-y-1.5 text-sm">
              {past.map((o) => (
                <li key={o.id} className="flex flex-wrap justify-between gap-2 rounded-xl bg-white/50 px-3 py-2">
                  <span>{new Date(o.created_at).toLocaleDateString(ru ? "ru-RU" : "en-GB")} · {o.quantity} · {(STATUS[o.status] ?? [o.status, o.status])[ru ? 1 : 0]}</span>
                  <span className="text-muted">{o.price && o.currency ? money(Number(o.price), o.currency as "USD") : ""} {(o.tracking ?? []).filter((x) => x.url).map((x, i) => <a key={i} href={x.url} target="_blank" rel="noopener noreferrer" className="ml-2 underline">{t("track", "трек")}</a>)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <AnimatePresence>{checkout && <Checkout product={checkout} weddingId={weddingId} currency={currency} onClose={() => setCheckout(null)} />}</AnimatePresence>
    </div>
  );
}
