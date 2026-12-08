// Printed cards — the pure part: products, provider routing, SKU mapping, markup and print-file pixel sizes.
// No database or network here, so scripts/check-slack-print.ts can test it, and the client can import it.

export type ProviderName = "gelato" | "prodigi";
export type Format = "flat" | "folded";
export type Size = "a5" | "5x7";
export type Paper = "standard" | "premium";
export type Orientation = "portrait" | "landscape";
export type PrintProduct = { format: Format; size: Size; paper: Paper; envelopes: boolean; orientation: Orientation };

export type Address = {
  name: string; line1: string; line2?: string; city: string; postcode: string; state?: string;
  country: string; // ISO 3166-1 alpha-2
  email?: string; phone?: string;
};
export type Recipient = { guestId?: string; address: Address; copies: number };

/** A provider's price for one shipment group, in `currency` (major units). */
export type ProviderQuote = { provider: ProviderName; currency: string; items: number; shipping: number; shipmentMethodUid?: string };

export const SIZES: Record<Size, { label: string; w: number; h: number }> = {
  a5: { label: "A5 · 148 × 210 mm", w: 148, h: 210 },
  "5x7": { label: "5 × 7 in · 127 × 178 mm", w: 127, h: 178 },
};
export const BLEED_MM = 3; // ASSUMED for both providers (their templates show ~3 mm; not stated in the API docs)
export const DPI = 300;

/** Pixel size of the print file: trim size + bleed on every side, at 300 dpi. */
export function printPixels(p: Pick<PrintProduct, "size" | "orientation">) {
  const s = SIZES[p.size];
  const [w, h] = p.orientation === "landscape" ? [s.h, s.w] : [s.w, s.h];
  const px = (mm: number) => Math.round(((mm + 2 * BLEED_MM) / 25.4) * DPI);
  return { width: px(w), height: px(h) };
}

// ── Routing: India → Gelato; UK / EU / US / CA / AU → Prodigi; everywhere else → Gelato. The other is the fallback. ──
const EU = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"];
const PRODIGI_HOME = new Set(["GB", "US", "CA", "AU", ...EU]);
export function routeFor(country: string): [ProviderName, ProviderName] {
  const c = country.toUpperCase();
  return c !== "IN" && PRODIGI_HOME.has(c) ? ["prodigi", "gelato"] : ["gelato", "prodigi"];
}

// ── SKUs ──
// Prodigi SKUs were CONFIRMED on prodigi.com product pages (GLOBAL-GRE-* folded greeting cards with a blank envelope,
// GLOBAL-POST-* flat cards without one; CLASSIC-GRE-FEDR-A5-BLA ships from the UK only). Combinations Prodigi has
// no product for return null, so the order falls back to Gelato.
// Gelato: only `cards_pf_a5_pt_350-gsm-coated-silk_cl_4-4_ver` and the 5R (5×7) pattern were CONFIRMED in docs;
// the premium paper and folded UIDs follow the same pattern and are ASSUMED — check them with the product catalogue
// (GET https://product.gelatoapis.com/v3/catalogs/cards) and override with settings.integrations.print_sku_overrides
// ({"gelato:folded:a5:standard:portrait":"cards_…"}). Gelato has no envelope here unless an override
// "gelato:envelope:<size>" exists; without one an envelope request falls back to Prodigi.
const prodigiSku = (p: PrintProduct): string | null => {
  if (p.format === "folded") {
    if (p.size === "5x7") return p.paper === "premium" ? "GLOBAL-GRE-MOH-7X5-BLA" : "GLOBAL-GRE-GLOS-7X5-BLA";
    return p.paper === "standard" ? "CLASSIC-GRE-FEDR-A5-BLA" : null;
  }
  if (p.envelopes) return null; // flat 5×7 with envelope: no confirmed SKU
  return p.size === "5x7" ? (p.paper === "premium" ? "GLOBAL-POST-MOH-7X5" : "GLOBAL-POST-GLOS-7X5") : null;
};
const gelatoUid = (p: PrintProduct): string => {
  const fmt = p.size === "a5" ? "a5" : "5r";
  const paper = p.paper === "premium" ? "350-gsm-uncoated" : p.size === "a5" ? "350-gsm-coated-silk" : "100-lb-cover-coated-silk";
  const o = p.orientation === "landscape" ? "hor" : "ver";
  return p.format === "folded" ? `cards_pf_${fmt}_pt_${paper}_cl_4-4_ft_half-fold_${o}` : `cards_pf_${fmt}_pt_${paper}_cl_4-4_${o}`;
};

export const skuKey = (provider: ProviderName, p: PrintProduct) => `${provider}:${p.format}:${p.size}:${p.paper}:${p.orientation}`;

/** Product codes for a provider (main card + optional envelope), or null when it can't make this product. */
export function skusFor(provider: ProviderName, p: PrintProduct, overrides: Record<string, string> = {}): { card: string; envelope?: string } | null {
  const card = overrides[skuKey(provider, p)] ?? (provider === "prodigi" ? prodigiSku(p) : gelatoUid(p));
  if (!card) return null;
  if (provider === "gelato" && p.envelopes) {
    const envelope = overrides[`gelato:envelope:${p.size}`];
    return envelope ? { card, envelope } : null;
  }
  return { card };
}

// ── Money ──
/** Customer price: (items + shipping) plus markup, rounded UP to a whole unit (app prices are whole numbers). */
export function withMarkup(cost: number, markupPercent: number): number {
  const m = Number.isFinite(markupPercent) && markupPercent >= 0 ? markupPercent : 0;
  return Math.ceil(Math.round(cost * (1 + m / 100) * 100) / 100);
}

/** Sum quotes for several shipments (one per recipient) into one customer price. */
export function totalQuote(parts: ProviderQuote[], markupPercent: number) {
  if (!parts.length) throw new Error("Nothing to quote");
  const currency = parts[0].currency;
  if (parts.some((p) => p.currency !== currency)) throw new Error("Mixed currencies");
  const items = parts.reduce((n, p) => n + p.items, 0);
  const shipping = parts.reduce((n, p) => n + p.shipping, 0);
  const cost = Math.round((items + shipping) * 100) / 100;
  return { provider: parts[0].provider, currency, items: Math.round(items * 100) / 100, shipping: Math.round(shipping * 100) / 100, cost, markupPercent, price: withMarkup(cost, markupPercent) };
}

export const cleanProduct = (x: unknown): PrintProduct | null => {
  const o = (x ?? {}) as Record<string, unknown>;
  if (!["flat", "folded"].includes(o.format as string) || !(typeof o.size === "string" && Object.hasOwn(SIZES, o.size)) || !["standard", "premium"].includes(o.paper as string)) return null;
  return { format: o.format as Format, size: o.size as Size, paper: o.paper as Paper, envelopes: o.envelopes === true, orientation: o.orientation === "landscape" ? "landscape" : "portrait" };
};

const str = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
export const cleanAddress = (x: unknown): Address | null => {
  const o = (x ?? {}) as Record<string, unknown>;
  const a: Address = { name: str(o.name, 100), line1: str(o.line1, 120), line2: str(o.line2, 120) || undefined, city: str(o.city, 80), postcode: str(o.postcode, 20), state: str(o.state, 80) || undefined, country: str(o.country, 3).toUpperCase(), email: str(o.email, 200) || undefined, phone: str(o.phone, 30) || undefined };
  return a.name && a.line1 && a.city && a.postcode && /^[A-Z]{2}$/.test(a.country) ? a : null;
};
