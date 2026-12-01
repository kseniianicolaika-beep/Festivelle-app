import { sql } from "./db";
import { TERMS_VERSION } from "./entities";

// Proof of consent to personal-data processing (152-FZ in Russia, DPDP Act in India): what was agreed to, which
// version of the documents, when, and from where. Never blocks the main action if logging fails.
export type ConsentKind = "signup" | "newsletter" | "contact" | "partners" | "rsvp" | "checkout";

export async function recordConsent(c: { kind: ConsentKind; userId?: string | null; email?: string | null; weddingId?: string | null; source?: string | null }) {
  await sql`INSERT INTO consents (kind, user_id, email, wedding_id, version, source)
    VALUES (${c.kind}, ${c.userId ?? null}, ${c.email?.toLowerCase() ?? null}, ${c.weddingId ?? null}, ${TERMS_VERSION}, ${c.source?.slice(0, 200) ?? null})`
    .catch((e) => console.error("consent log", (e as Error).message.slice(0, 120)));
}

/** Public forms send consent: "1" (checkbox) — or true from JSON clients. */
export const consented = (v: unknown) => v === true || v === "1" || v === "on" || v === "true";
