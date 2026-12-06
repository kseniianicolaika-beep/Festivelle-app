import { sql } from "./db";
import { TERMS_VERSION } from "./entities";
import { setEmailPrefs } from "./lifecycle";

// Proof of consent to personal-data processing (152-FZ in Russia, DPDP Act in India): what was agreed to, which
// version of the documents, when, and from where. Never blocks the main action if logging fails.
//   personal_data        — the separate, mandatory consent to personal-data processing (sign-up, newsletter,
//                          /privacy-request — source "privacy-request:<type>")
//   marketing            — optional marketing emails (sign-up box, newsletter, turning reminders on in settings)
//   marketing_withdrawn  — marketing switched off (settings toggle or the one-click unsubscribe link)
// consents.kind is free text (no CHECK constraint), so new kinds need no migration.
export type ConsentKind =
  | "signup" | "newsletter" | "contact" | "partners" | "rsvp" | "checkout"
  | "personal_data" | "marketing" | "marketing_withdrawn";

export async function recordConsent(c: { kind: ConsentKind; userId?: string | null; email?: string | null; weddingId?: string | null; source?: string | null }) {
  await sql`INSERT INTO consents (kind, user_id, email, wedding_id, version, source)
    VALUES (${c.kind}, ${c.userId ?? null}, ${c.email?.toLowerCase() ?? null}, ${c.weddingId ?? null}, ${TERMS_VERSION}, ${c.source?.slice(0, 200) ?? null})`
    .catch((e) => console.error("consent log", (e as Error).message.slice(0, 120)));
}

/** Public forms send consent: "1" (checkbox) — or true from JSON clients. */
export const consented = (v: unknown) => v === true || v === "1" || v === "on" || v === "true";

/**
 * Give or withdraw marketing consent. Uses the same switch as the one-click unsubscribe link (email_prefs.unsubscribed)
 * and keeps a dated, versioned record of the change in consents.
 */
export async function setMarketing(c: { email: string; on: boolean; userId?: string | null; source: string }) {
  await setEmailPrefs(c.email, { unsubscribed: !c.on });
  await recordConsent({ kind: c.on ? "marketing" : "marketing_withdrawn", email: c.email, userId: c.userId ?? null, source: c.source });
}

/** Cookie set by the sign-up form (before Neon Auth creates the account) carrying the optional marketing choice. */
export const MARKETING_COOKIE = "fv-mkt";
