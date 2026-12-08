import type { Address, PrintProduct, ProviderName, ProviderQuote } from "./core";

export type PrintStatus = "requested" | "quoted" | "paid" | "submitted" | "in_production" | "shipped" | "delivered" | "cancelled" | "failed";
export type Tracking = { carrier?: string; number?: string; url?: string };
export type ProviderStatus = { status: PrintStatus; tracking: Tracking[] };

/** One shipment = one provider order: a product, copies, one address, one print file. */
export type ShipmentRequest = { reference: string; product: PrintProduct; skus: { card: string; envelope?: string }; copies: number; address: Address; fileUrl: string; currency: string; shipmentMethodUid?: string; callbackUrl?: string };

export interface PrintProvider {
  name: ProviderName;
  /** Price of one shipment (items + shipping) in the requested currency. Throws when the product can't be made. */
  quote(r: Omit<ShipmentRequest, "fileUrl" | "reference"> & { reference?: string }): Promise<ProviderQuote>;
  /** Place the order. Returns the provider's order id. */
  createOrder(r: ShipmentRequest): Promise<string>;
  /** Re-read an order from the provider (webhooks are never trusted on their own). */
  getStatus(providerOrderId: string): Promise<ProviderStatus>;
  /** Pull the provider order id and our reference out of a webhook body (unverified — always followed by getStatus). */
  parseWebhook(body: unknown): { providerOrderId: string | null; reference: string | null };
}
