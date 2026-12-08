import { sql } from "@/lib/db";
import { requireWedding, appUrl } from "@/lib/guard";
import { getDoc } from "@/lib/docs";
import { allow, tooMany } from "@/lib/ratelimit";
import { cleanAddress, cleanProduct } from "@/lib/print/core";
import { emailPrintRequest } from "@/lib/print";
import { MAX_COPIES } from "@/lib/print/request";

// No print provider connected: "Request printed cards" → print_orders (status 'requested') + an email to the team.
// Nothing is charged; the team replies with a price.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const g = await requireWedding(String(b.weddingId ?? ""));
  if ("error" in g) return g.error;
  if (!(await allow(`print:request:${g.user.id}`, 5, 3600))) return tooMany();
  const doc = await getDoc(g.wedding.id, String(b.docId ?? ""));
  if (!doc || doc.kind === "website" || doc.id !== b.docId) return Response.json({ error: "Choose a card, not the website." }, { status: 400 });
  const product = cleanProduct(b.product);
  const address = cleanAddress(b.shipTo);
  const q = Math.floor(Number(b.quantity));
  if (!product || !address || !(q >= 1 && q <= MAX_COPIES)) return Response.json({ error: "Please choose the product, quantity and address." }, { status: 400 });
  const notes = typeof b.notes === "string" ? b.notes.trim().slice(0, 1000) || null : null;
  const [po] = (await sql`INSERT INTO print_orders (wedding_id, doc_id, user_id, product, quantity, ship_to, notes, status)
    VALUES (${g.wedding.id}, ${doc.id}, ${g.user.id}, ${JSON.stringify(product)}::jsonb, ${q}, ${JSON.stringify(address)}::jsonb, ${notes}, 'requested')
    RETURNING id`) as { id: string }[];
  await emailPrintRequest({ id: po.id, quantity: q, product, ship_to: address, notes }, g.user.email, `${appUrl(req)}/studio/${g.wedding.id}?piece=${doc.kind}`).catch((e) => console.error("print request email", (e as Error).message));
  return Response.json({ ok: true, id: po.id });
}
