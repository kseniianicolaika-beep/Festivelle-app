// Who sells what. Payments in roubles (YooKassa) are made to the Russian seller; payments in rupees or dollars
// (Razorpay, NOWPayments) to SENORIA PRIVATE LIMITED (India). Keep in sync with the website (src/lib/entities.ts there).
// Empty fields are simply not shown — fill them in as the owners provide them.
export const TERMS_VERSION = "2026-12-01";

export const RU_SELLER = {
  status: "" as "" | "ip" | "self", // "ip" = ИП (sole proprietor), "self" = самозанятый (self-employed)
  name: "", // full name, e.g. "Иванова Анна Сергеевна"
  inn: "663005605560",
  ogrnip: "",
  address: "",
};

export const INTL_SELLER = {
  name: "SENORIA PRIVATE LIMITED",
  cin: "",
  gstin: "",
  address: "",
};

export const CONTACT = { email: "kseniia@festivelle.love", phone: "+91 72186 78536" };
export const GRIEVANCE = { name: "", email: "kseniia@festivelle.love", phone: "+91 72186 78536" };

export type SellerKey = "ru" | "intl";
export const sellerFor = (currency: string): SellerKey => (currency === "RUB" ? "ru" : "intl");

/** One line naming the seller, e.g. for checkout and receipts. */
export function sellerLine(key: SellerKey, lang: "en" | "ru" = "en") {
  if (key === "ru") {
    const kind = RU_SELLER.status === "ip" ? (lang === "ru" ? "ИП " : "Sole proprietor ") : "";
    const self = RU_SELLER.status === "self" ? (lang === "ru" ? " (самозанятый)" : " (self-employed)") : "";
    const name = RU_SELLER.name ? `${kind}${RU_SELLER.name}${self}, ` : "";
    return `${name}${lang === "ru" ? "ИНН" : "INN"} ${RU_SELLER.inn}${RU_SELLER.ogrnip ? `, ${lang === "ru" ? "ОГРНИП" : "OGRNIP"} ${RU_SELLER.ogrnip}` : ""}`;
  }
  return `${INTL_SELLER.name}${INTL_SELLER.cin ? `, CIN ${INTL_SELLER.cin}` : ""}${INTL_SELLER.gstin ? `, GSTIN ${INTL_SELLER.gstin}` : ""}`;
}

/** Visitor country → region used for currency, payment method and which seller is shown first. */
export function regionFor(country?: string | null): "RU" | "IN" | "INTL" {
  const c = (country ?? "").toUpperCase();
  return c === "RU" ? "RU" : c === "IN" ? "IN" : "INTL";
}
