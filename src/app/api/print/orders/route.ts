import { sql } from "@/lib/db";
import { allow, tooMany } from "@/lib/ratelimit";
import { printConfig, printCurrency, printEnabled, quotePrint } from "@/lib/print";
import { parsePrintBody } from "@/lib/print/request";

export const maxDuration = 60;

// Create a payable print order: re-quote server-side (the client's price is never trusted), attach the uploaded
// print file, and hand back the id for checkout (product `print_<id>`).
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const p = await parsePrintBody(b);
  if ("error" in p) return p.error;
  if (!(await allow(`print:order:${p.user.id}`, 15, 600))) return tooMany();
  const fileKey = String(b.fileKey ?? "");
  // The file must be in this workspace's library (uploaded a moment ago by the print-order page).
  if (!new RegExp(`^workspaces/${p.workspaceId}/[\\w-]+\\.(jpg|png)$`).test(fileKey)) return Response.json({ error: "The print file is missing." }, { status: 400 });
  const [asset] = (await sql`SELECT id FROM assets WHERE key = ${fileKey} AND workspace_id = ${p.workspaceId}`) as { id: string }[];
  if (!asset) return Response.json({ error: "The print file is missing." }, { status: 400 });
  const cfg = await printConfig();
  if (!printEnabled(cfg)) return Response.json({ error: "Printing isn't connected yet." }, { status: 400 });
  let q;
  try { q = await quotePrint(cfg, p.product, p.recipients, printCurrency(String(b.currency ?? ""))); }
  catch (e) { return Response.json({ error: (e as Error).message }, { status: 502 }); }
  const [row] = (await sql`
    INSERT INTO print_orders (wedding_id, doc_id, user_id, provider, product, quantity, ship_to, recipients, file_url, quote, price, currency, status)
    VALUES (${p.weddingId}, ${p.docId}, ${p.user.id}, ${q.provider}, ${JSON.stringify(p.product)}::jsonb, ${p.quantity}, ${p.shipTo ? JSON.stringify(p.shipTo) : null}::jsonb,
      ${JSON.stringify(p.recipients)}::jsonb, ${fileKey}, ${JSON.stringify(q)}::jsonb, ${q.price}, ${q.currency}, 'quoted')
    RETURNING id`) as { id: string }[];
  return Response.json({ id: row.id, price: q.price, currency: q.currency });
}
