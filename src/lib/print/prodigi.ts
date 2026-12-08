import type { PrintProvider, PrintStatus, ShipmentRequest, Tracking } from "./types";

// Prodigi Print API v4.0 — https://www.prodigi.com/print-api/docs/v4/ (header X-API-Key). CONFIRMED from the v4 docs:
// live https://api.prodigi.com/v4.0, sandbox https://api.sandbox.prodigi.com/v4.0; POST /orders {merchantReference,
// shippingMethod, recipient{name,email,phoneNumber,address{line1,line2,postalOrZipCode,countryCode,townOrCity,stateOrCounty}},
// items[{merchantReference, sku, copies, sizing, assets[{printArea, url}]}], callbackUrl, idempotencyKey};
// POST /quotes {shippingMethod, destinationCountryCode, currencyCode, items[{sku, copies, assets[{printArea}]}]} →
// quotes[].costSummary{items{amount,currency}, shipping{amount,currency}} (amounts are strings);
// GET /orders/{id} → order.status.stage (InProgress|Complete|Cancelled), status.details.inProduction, shipments[].tracking.
// Callbacks are CloudEvents {type, subject: "ord_…", data.order}; there is NO signature — we use a secret ?token= and re-fetch.
// ASSUMED: printArea "default" for these greeting/flat card SKUs (check GET /v4.0/products/{sku}); "Standard" shipping.

export function prodigi(apiKey: string, sandbox: boolean): PrintProvider {
  const BASE = sandbox ? "https://api.sandbox.prodigi.com/v4.0" : "https://api.prodigi.com/v4.0";
  const call = async (path: string, init: RequestInit = {}) => {
    const res = await fetch(`${BASE}${path}`, { ...init, headers: { "X-API-Key": apiKey, "content-type": "application/json", ...(init.headers ?? {}) } });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Prodigi ${res.status}: ${String((j as { outcome?: string }).outcome ?? "").slice(0, 200)}`);
    return j as Record<string, unknown>;
  };
  return {
    name: "prodigi",
    async quote(r) {
      if (r.skus.envelope) throw new Error("Prodigi: envelopes come with the SKU");
      const j = await call("/quotes", { method: "POST", body: JSON.stringify({ shippingMethod: "Standard", destinationCountryCode: r.address.country, currencyCode: r.currency, items: [{ sku: r.skus.card, copies: r.copies, attributes: {}, assets: [{ printArea: "default" }] }] }) });
      const q = (j.quotes as { costSummary?: { items?: { amount: string; currency: string }; shipping?: { amount: string; currency: string } } }[] | undefined)?.[0]?.costSummary;
      if (!q?.items || !q.shipping) throw new Error("Prodigi: no quote");
      if (q.items.currency !== r.currency || q.shipping.currency !== r.currency) throw new Error("Prodigi: other currency");
      return { provider: "prodigi", currency: r.currency, items: Number(q.items.amount), shipping: Number(q.shipping.amount) };
    },
    async createOrder(r: ShipmentRequest) {
      const a = r.address;
      const j = await call("/orders", {
        method: "POST",
        body: JSON.stringify({
          merchantReference: r.reference, idempotencyKey: r.reference, shippingMethod: "Standard", ...(r.callbackUrl ? { callbackUrl: r.callbackUrl } : {}),
          recipient: { name: a.name, ...(a.email ? { email: a.email } : {}), ...(a.phone ? { phoneNumber: a.phone } : {}), address: { line1: a.line1, ...(a.line2 ? { line2: a.line2 } : {}), postalOrZipCode: a.postcode, countryCode: a.country, townOrCity: a.city, ...(a.state ? { stateOrCounty: a.state } : {}) } },
          items: [{ merchantReference: r.reference, sku: r.skus.card, copies: r.copies, sizing: "fillPrintArea", assets: [{ printArea: "default", url: r.fileUrl }] }],
        }),
      });
      const id = (j.order as { id?: string } | undefined)?.id;
      if (!id) throw new Error(`Prodigi: ${String(j.outcome ?? "no order id")}`);
      return id;
    },
    async getStatus(id) {
      const j = await call(`/orders/${encodeURIComponent(id)}`);
      const o = (j.order ?? {}) as { status?: { stage?: string; details?: { inProduction?: string } }; shipments?: { status?: string; carrier?: { name?: string }; tracking?: { number?: string; url?: string } }[] };
      const shipped = (o.shipments ?? []).filter((s) => s.status === "Shipped");
      const tracking: Tracking[] = shipped.map((s) => ({ carrier: s.carrier?.name, number: s.tracking?.number, url: s.tracking?.url }));
      const stage = o.status?.stage;
      const status: PrintStatus = stage === "Cancelled" ? "cancelled" : stage === "Complete" || shipped.length ? "shipped" : o.status?.details?.inProduction && o.status.details.inProduction !== "NotStarted" ? "in_production" : "submitted";
      return { status, tracking };
    },
    parseWebhook(body) {
      const b = (body ?? {}) as { subject?: unknown; data?: { order?: { id?: unknown; merchantReference?: unknown } } };
      const id = typeof b.data?.order?.id === "string" ? b.data.order.id : typeof b.subject === "string" ? b.subject : null;
      const ref = typeof b.data?.order?.merchantReference === "string" ? b.data.order.merchantReference : null;
      return { providerOrderId: id, reference: ref };
    },
  };
}
