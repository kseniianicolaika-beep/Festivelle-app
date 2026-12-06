// Who sells — keep in sync with the website (Festivelle/src/lib/entities.ts).
// SENORIA PRIVATE LIMITED (India) is the only seller and service provider for Festivelle, worldwide (Russia included),
// in every currency.
export const TERMS_VERSION = "2026-12-06";

export const SELLER = {
  name: "SENORIA PRIVATE LIMITED",
  country: "India",
  countryRu: "Индия",
  cin: "U55101GA2026PTC018395",
  gstin: "", // fill in when issued
  address: "Plot No N-66, PH-IV, Verna Industrial Estate, Verna, Goa, 403722, India",
  email: "kseniia@festivelle.love",
};

export const CONTACT = { email: SELLER.email, phone: "+91 72186 78536" };
export const GRIEVANCE = { name: "", email: SELLER.email, phone: "+91 72186 78536" };

/** Kept as a type for orders.seller (old orders may say "ru"); every new order is "senoria". */
export type SellerKey = "senoria";
export const sellerFor = (_currency?: string): SellerKey => "senoria";

/** One line naming the seller, e.g. for checkout and receipts. */
export function sellerLine(lang: "en" | "ru" = "en") {
  return `${SELLER.name} (${lang === "ru" ? SELLER.countryRu : SELLER.country}), CIN ${SELLER.cin}${SELLER.gstin ? `, GSTIN ${SELLER.gstin}` : ""}`;
}

/** Visitor country → region used for currency, payment method and which seller is shown first. */
export function regionFor(country?: string | null): "RU" | "IN" | "INTL" {
  const c = (country ?? "").toUpperCase();
  return c === "RU" ? "RU" : c === "IN" ? "IN" : "INTL";
}
