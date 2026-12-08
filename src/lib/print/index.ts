import { sql } from "../db";
import { secrets } from "../integrations";
import { presignReadFor } from "../storage";
import { brandedEmail, esc, OWNER_INBOX, sendTransactional, sequenzyEnabled } from "../sequenzy";
import { routeFor, skusFor, totalQuote, type PrintProduct, type ProviderName, type ProviderQuote, type Recipient } from "./core";
import { gelato } from "./gelato";
import { prodigi } from "./prodigi";
import type { PrintProvider, PrintStatus, Tracking } from "./types";

// Printed cards: provider keys, quoting with fallback, submission after payment, status refresh + shipping email.
// Keys (env first, else settings.integrations): gelato_api_key, prodigi_api_key, prodigi_sandbox ("1"/"true"),
// print_markup_percent (default 30), print_webhook_secret (token in the webhook URLs), print_sku_overrides (JSON).

export type PrintConfig = { providers: Partial<Record<ProviderName, PrintProvider>>; markup: number; webhookSecret: string; overrides: Record<string, string> };

export async function printConfig(): Promise<PrintConfig> {
  const s = await secrets("gelato_api_key", "prodigi_api_key", "prodigi_sandbox", "print_markup_percent", "print_webhook_secret", "print_sku_overrides");
  const providers: PrintConfig["providers"] = {};
  if (s.gelato_api_key) providers.gelato = gelato(s.gelato_api_key);
  if (s.prodigi_api_key) providers.prodigi = prodigi(s.prodigi_api_key, /^(1|true|yes)$/i.test(s.prodigi_sandbox));
  let overrides: Record<string, string> = {};
  try { const o = JSON.parse(s.print_sku_overrides || "{}"); if (o && typeof o === "object") overrides = o; } catch {}
  const m = Number(s.print_markup_percent);
  return { providers, markup: s.print_markup_percent !== "" && Number.isFinite(m) && m >= 0 ? m : 30, webhookSecret: s.print_webhook_secret, overrides };
}
export const printEnabled = (c: PrintConfig) => Object.keys(c.providers).length > 0;

/** Checkout currencies the providers price in. Roubles have no payment method yet and the providers may not quote them. */
export const printCurrency = (c: string) => (c === "INR" ? "INR" : "USD");

export type StoredQuote = ReturnType<typeof totalQuote> & { parts: { shipmentMethodUid?: string }[]; at: string };

/** Quote every shipment with the preferred provider for the main destination; if that fails, try the other one. */
export async function quotePrint(cfg: PrintConfig, product: PrintProduct, recipients: Recipient[], currency: string): Promise<StoredQuote> {
  if (!recipients.length) throw new Error("No address");
  const counts = new Map<string, number>();
  for (const r of recipients) counts.set(r.address.country, (counts.get(r.address.country) ?? 0) + 1);
  const main = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
  let last: unknown = null;
  for (const name of routeFor(main)) {
    const p = cfg.providers[name];
    const skus = p && skusFor(name, product, cfg.overrides);
    if (!p || !skus) continue;
    try {
      const parts: ProviderQuote[] = [];
      for (const r of recipients) parts.push(await p.quote({ product, skus, copies: r.copies, address: r.address, currency }));
      return { ...totalQuote(parts, cfg.markup), parts: parts.map((x) => ({ shipmentMethodUid: x.shipmentMethodUid })), at: new Date().toISOString() };
    } catch (e) { last = e; console.error("print quote", name, (e as Error).message.slice(0, 200)); }
  }
  throw new Error(last ? "No printer could quote this order." : "Printing isn't available for this product.");
}

export type PrintRow = {
  id: string; wedding_id: string; doc_id: string | null; user_id: string; provider: ProviderName | null; product: PrintProduct; quantity: number;
  ship_to: Recipient["address"] | null; recipients: Recipient[] | null; file_url: string | null; quote: StoredQuote | null; price: string | null;
  currency: string | null; order_id: string | null; provider_order_id: string | null; status: PrintStatus; tracking: Tracking[] | null; notes: string | null; created_at: string; updated_at: string;
};

const appBase = () => (process.env.APP_URL || "https://hugs.festivelle.love").replace(/\/$/, "");

/** After payment: one provider order per shipment, with a 7-day signed link to the print file. */
export async function submitPrintOrder(id: string) {
  const [po] = (await sql`UPDATE print_orders SET status = 'submitted', updated_at = now() WHERE id = ${id} AND status = 'paid' RETURNING *`) as PrintRow[];
  if (!po) return false;
  try {
    const cfg = await printConfig();
    const p = po.provider && cfg.providers[po.provider];
    const skus = p && skusFor(po.provider!, po.product, cfg.overrides);
    if (!p || !skus || !po.file_url || !po.recipients?.length || !po.quote || !po.currency) throw new Error("Print order is incomplete or the provider is not configured");
    const fileUrl = await presignReadFor(po.file_url, 7 * 24 * 3600);
    const callbackUrl = cfg.webhookSecret ? `${appBase()}/api/print/webhook/${po.provider}?token=${encodeURIComponent(cfg.webhookSecret)}` : undefined;
    const ids: string[] = (po.provider_order_id ?? "").split(",").filter(Boolean);
    for (let i = ids.length; i < po.recipients.length; i++) {
      const r = po.recipients[i];
      ids.push(await p.createOrder({ reference: `${po.id}-${i}`, product: po.product, skus, copies: r.copies, address: r.address, fileUrl, currency: po.currency, shipmentMethodUid: po.quote.parts[i]?.shipmentMethodUid, callbackUrl }));
      await sql`UPDATE print_orders SET provider_order_id = ${ids.join(",")}, updated_at = now() WHERE id = ${po.id}`;
    }
    return true;
  } catch (e) {
    const msg = (e as Error).message.slice(0, 300);
    console.error("print submit", po.id, msg);
    await sql`UPDATE print_orders SET status = 'failed', notes = ${msg}, updated_at = now() WHERE id = ${po.id}`;
    if (await sequenzyEnabled()) await sendTransactional({ to: OWNER_INBOX(), subject: `Print order ${po.id.slice(0, 8)} could not be submitted`, html: brandedEmail("A paid print order needs attention", `<p>${esc(msg)}</p><p>Open Admin → Print to retry.</p>`) }).catch(() => {});
    return false;
  }
}

const RANK: PrintStatus[] = ["submitted", "in_production", "shipped", "delivered"];

/** Re-read every provider order of a print order; email the customer the first time it ships. */
export async function refreshPrintOrder(id: string) {
  const [po] = (await sql`SELECT * FROM print_orders WHERE id = ${id}`) as PrintRow[];
  if (!po?.provider || !po.provider_order_id) return null;
  const p = (await printConfig()).providers[po.provider];
  if (!p) return null;
  const all = await Promise.all(po.provider_order_id.split(",").filter(Boolean).map((x) => p.getStatus(x)));
  const live = all.filter((s) => s.status !== "cancelled");
  const status: PrintStatus = !live.length ? "cancelled" : live.some((s) => s.status === "failed") ? "failed" : RANK[Math.min(...live.map((s) => Math.max(RANK.indexOf(s.status), 0)))];
  const tracking = all.flatMap((s) => s.tracking);
  // Only the call that moves the row into "shipped" sends the email.
  const moved = (await sql`UPDATE print_orders SET status = ${status}, tracking = ${JSON.stringify(tracking)}::jsonb, updated_at = now()
    WHERE id = ${id} AND status NOT IN ('shipped','delivered') RETURNING id`) as unknown[];
  if (!moved.length) await sql`UPDATE print_orders SET tracking = ${JSON.stringify(tracking)}::jsonb, status = CASE WHEN ${status} = 'delivered' THEN 'delivered' ELSE status END, updated_at = now() WHERE id = ${id}`;
  if (status === "shipped" && moved.length) await emailShipped(po, tracking).catch((e) => console.error("print shipped email", (e as Error).message));
  return status;
}

async function emailShipped(po: PrintRow, tracking: Tracking[]) {
  if (!(await sequenzyEnabled())) return;
  const [o] = (await sql`SELECT email FROM orders WHERE id = ${po.order_id}`) as { email: string | null }[];
  if (!o?.email) return;
  const links = tracking.filter((t) => t.url || t.number).map((t) => `<li>${t.carrier ? esc(t.carrier) + " · " : ""}${t.url ? `<a href="${esc(t.url)}" style="color:#7a1f35">${esc(t.number ?? "Track")}</a>` : esc(t.number ?? "")}</li>`).join("");
  await sendTransactional({
    to: o.email, subject: "Your printed cards are on their way", idempotencyKey: `print-shipped:${po.id}`,
    html: brandedEmail("Your cards are on their way ♥", `<p style="font-size:16px;line-height:1.6">${po.quantity} printed card${po.quantity === 1 ? "" : "s"} left the printer and ${po.recipients && po.recipients.length > 1 ? "are travelling to your guests" : "are travelling to you"}.</p>${links ? `<ul style="font-size:15px;line-height:1.6">${links}</ul>` : ""}<p style="font-size:14px;color:#9a7f78">Seller: SENORIA PRIVATE LIMITED</p>`),
  });
}

/** Without provider keys: a request for printed cards goes to the team by email. Never charged. */
export async function emailPrintRequest(po: { id: string; quantity: number; product: PrintProduct; ship_to: unknown; notes: string | null }, who: string, link: string) {
  if (!(await sequenzyEnabled())) return;
  const body = `<p>${esc(who)} asked for printed cards.</p><pre style="white-space:pre-wrap;font-size:13px">${esc(JSON.stringify({ quantity: po.quantity, product: po.product, ship_to: po.ship_to, notes: po.notes }, null, 2))}</pre><p><a href="${esc(link)}" style="color:#7a1f35">Open the piece</a> · Admin → Print</p>`;
  await sendTransactional({ to: OWNER_INBOX(), subject: `Printed cards request ${po.id.slice(0, 8)}`, html: brandedEmail("Printed cards request", body), replyTo: who, idempotencyKey: `print-request:${po.id}` });
}
