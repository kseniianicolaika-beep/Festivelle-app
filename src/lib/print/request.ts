import { sql } from "../db";
import { requireWedding } from "../guard";
import { getDoc } from "../docs";
import { cleanAddress, cleanProduct, type PrintProduct, type Recipient } from "./core";

export const MAX_COPIES = 500;
export const MAX_GUESTS = 150;

type Parsed = { error: Response } | { user: { id: string; email: string; name?: string | null }; weddingId: string; workspaceId: string; docId: string; product: PrintProduct; recipients: Recipient[]; quantity: number; shipTo: Recipient["address"] | null };
const bad = (m: string, status = 400) => ({ error: Response.json({ error: m }, { status }) });

/** Validate a print request body: the piece, the product, and either "ship to me" or "mail each guest". */
export async function parsePrintBody(b: Record<string, unknown>): Promise<Parsed> {
  const g = await requireWedding(String(b.weddingId ?? ""));
  if ("error" in g) return { error: g.error! };
  const doc = await getDoc(g.wedding.id, String(b.docId ?? ""));
  if (!doc || doc.kind === "website" || doc.id !== b.docId) return bad("Choose a card, not the website.");
  const product = cleanProduct(b.product);
  if (!product) return bad("Choose a product.");
  let recipients: Recipient[];
  let shipTo: Recipient["address"] | null = null;
  if (b.mode === "guests") {
    const ids = Array.isArray(b.guestIds) ? b.guestIds.filter((x): x is string => typeof x === "string" && /^[0-9a-f-]{36}$/i.test(x)).slice(0, MAX_GUESTS) : [];
    if (!ids.length) return bad("Choose guests with a postal address.");
    const rows = (await sql`SELECT id, name, address FROM guests WHERE wedding_id = ${g.wedding.id} AND id = ANY(${ids}::uuid[]) AND address IS NOT NULL`) as { id: string; name: string; address: unknown }[];
    recipients = rows.flatMap((r) => { const a = cleanAddress({ name: r.name, ...(r.address as object) }); return a ? [{ guestId: r.id, address: a, copies: 1 }] : []; });
    if (!recipients.length) return bad("None of those guests has a complete postal address.");
  } else {
    shipTo = cleanAddress(b.shipTo);
    if (!shipTo) return bad("Please fill in the delivery address.");
    const q = Math.floor(Number(b.quantity));
    if (!(q >= 1 && q <= MAX_COPIES)) return bad(`Quantity must be between 1 and ${MAX_COPIES}.`);
    recipients = [{ address: shipTo, copies: q }];
  }
  return { user: g.user, weddingId: g.wedding.id, workspaceId: g.wedding.workspace_id, docId: doc.id, product, recipients, quantity: recipients.reduce((n, r) => n + r.copies, 0), shipTo };
}
