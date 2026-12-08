import type { PrintProvider, PrintStatus, ShipmentRequest, Tracking } from "./types";
import type { Address } from "./core";

// Gelato Order API v4 — https://dashboard.gelato.com/docs/ (header X-API-KEY).
// CONFIRMED (docs excerpts / OpenAPI copy): POST /v4/orders, POST /v4/orders:quote, GET /v4/orders/{id};
// order fields orderType, orderReferenceId, customerReferenceId, currency, items[{itemReferenceId, productUid, files[{type,url}],
// quantity}], shipmentMethodUid, shippingAddress{firstName,lastName,addressLine1,addressLine2,city,postCode,state,country,email,phone};
// quote request {orderReferenceId, customerReferenceId, currency, allowMultipleQuotes, recipient, products[]};
// quote response quotes[].shipmentMethods[{shipmentMethodUid, price, currency}] + product prices;
// GET order fulfillmentStatus + shipment.packages[{trackingCode, trackingUrl}];
// webhook order_status_updated {orderId, orderReferenceId, fulfillmentStatus, items[].fulfillments[]}.
// ASSUMED: files[].type "default" for the front; quotes[].products[].price as the line total; no webhook signature
// (Gelato lets you add your own header/query token — we use ?token=, then re-fetch the order).
const BASE = "https://order.gelatoapis.com/v4";

const split = (name: string) => { const [first, ...rest] = name.trim().split(/\s+/); return { firstName: first || name, lastName: rest.join(" ") || "-" }; };
const recipient = (a: Address) => ({ ...split(a.name), addressLine1: a.line1, ...(a.line2 ? { addressLine2: a.line2 } : {}), city: a.city, postCode: a.postcode, ...(a.state ? { state: a.state } : {}), country: a.country, email: a.email || "orders@festivelle.love", ...(a.phone ? { phone: a.phone } : {}) });

const MAP: Record<string, PrintStatus> = { created: "submitted", uploading: "submitted", passed: "submitted", printed: "in_production", shipped: "shipped", delivered: "delivered", canceled: "cancelled", failed: "failed", returned: "failed" };

export function gelato(apiKey: string): PrintProvider {
  const call = async (path: string, init: RequestInit = {}) => {
    const res = await fetch(`${BASE}${path}`, { ...init, headers: { "X-API-KEY": apiKey, "content-type": "application/json", ...(init.headers ?? {}) } });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Gelato ${res.status}: ${String((j as { message?: string }).message ?? "").slice(0, 200)}`);
    return j as Record<string, unknown>;
  };
  const products = (r: Pick<ShipmentRequest, "skus" | "copies">, fileUrl?: string) => [
    { itemReferenceId: "card", productUid: r.skus.card, quantity: r.copies, ...(fileUrl ? { files: [{ type: "default", url: fileUrl }] } : {}) },
    ...(r.skus.envelope ? [{ itemReferenceId: "envelope", productUid: r.skus.envelope, quantity: r.copies }] : []),
  ];
  return {
    name: "gelato",
    async quote(r) {
      const j = await call("/orders:quote", { method: "POST", body: JSON.stringify({ orderReferenceId: r.reference ?? "quote", customerReferenceId: "festivelle", currency: r.currency, allowMultipleQuotes: false, recipient: recipient(r.address), products: products(r) }) });
      const q = (j.quotes as { products?: { price?: number }[]; shipmentMethods?: { shipmentMethodUid: string; price: number; currency: string }[] }[] | undefined)?.[0];
      const methods = (q?.shipmentMethods ?? []).filter((m) => m.currency === r.currency).sort((a, b) => a.price - b.price);
      if (!q || !methods.length || !q.products?.length) throw new Error("Gelato: no quote");
      const items = q.products.reduce((n, p) => n + Number(p.price ?? NaN), 0);
      if (!Number.isFinite(items)) throw new Error("Gelato: no product price");
      return { provider: "gelato", currency: r.currency, items, shipping: Number(methods[0].price), shipmentMethodUid: methods[0].shipmentMethodUid };
    },
    async createOrder(r) {
      const j = await call("/orders", { method: "POST", body: JSON.stringify({ orderType: "order", orderReferenceId: r.reference, customerReferenceId: "festivelle", currency: r.currency, items: products(r, r.fileUrl), ...(r.shipmentMethodUid ? { shipmentMethodUid: r.shipmentMethodUid } : {}), shippingAddress: recipient(r.address) }) });
      if (typeof j.id !== "string") throw new Error("Gelato: no order id");
      return j.id;
    },
    async getStatus(id) {
      const j = await call(`/orders/${encodeURIComponent(id)}`);
      const packages = ((j.shipment as { packages?: { trackingCode?: string; trackingUrl?: string }[] } | undefined)?.packages ?? []);
      const tracking: Tracking[] = packages.map((p) => ({ number: p.trackingCode, url: p.trackingUrl }));
      return { status: MAP[String(j.fulfillmentStatus)] ?? "submitted", tracking };
    },
    parseWebhook(body) {
      const b = (body ?? {}) as { orderId?: unknown; orderReferenceId?: unknown };
      return { providerOrderId: typeof b.orderId === "string" ? b.orderId : null, reference: typeof b.orderReferenceId === "string" ? b.orderReferenceId : null };
    },
  };
}
