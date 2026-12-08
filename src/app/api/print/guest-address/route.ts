import { sql } from "@/lib/db";
import { requireWedding } from "@/lib/guard";
import { cleanAddress } from "@/lib/print/core";

// Optional postal address per guest (guests.address), used to mail printed cards to each guest directly.
export async function PATCH(req: Request) {
  const b = await req.json().catch(() => ({}));
  const g = await requireWedding(String(b.weddingId ?? ""));
  if ("error" in g) return g.error;
  if (!/^[0-9a-f-]{36}$/i.test(String(b.guestId ?? ""))) return Response.json({ error: "Unknown guest" }, { status: 400 });
  let address: object | null = null;
  if (b.address) {
    const a = cleanAddress({ name: "guest", ...b.address });
    if (!a) return Response.json({ error: "Please fill in street, city, postcode and country." }, { status: 400 });
    const { name: _n, ...rest } = a; // the guest's name stays in guests.name
    void _n;
    address = rest;
  }
  const r = (await sql`UPDATE guests SET address = ${address ? JSON.stringify(address) : null}::jsonb WHERE id = ${b.guestId} AND wedding_id = ${g.wedding.id} RETURNING id`) as unknown[];
  if (!r.length) return Response.json({ error: "Unknown guest" }, { status: 404 });
  return Response.json({ ok: true, address });
}
