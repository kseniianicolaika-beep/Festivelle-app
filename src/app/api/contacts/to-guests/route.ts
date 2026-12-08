import { sql, getWeddingForUser } from "@/lib/db";
import { canEdit } from "@/lib/workspace";
import { allowAll, tooMany } from "@/lib/ratelimit";
import { currentUser } from "@/lib/auth/server";
import { newToken } from "../../guests/_lib";

// { weddingId, ids?: contact ids, group?: name } — adds contacts to a celebration's guest list (same workspace),
// each with a personal RSVP token. Guests already on the list (same e-mail) are left as they are.
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as { weddingId?: string; ids?: unknown; group?: unknown };
  const w = await getWeddingForUser(String(b.weddingId ?? ""), user);
  if (!w) return Response.json({ error: "Not found" }, { status: 404 });
  if (!canEdit(w.role)) return Response.json({ error: "You have view-only access to this celebration." }, { status: 403 });
  if (!(await allowAll([[`contacts:toguests:${user.id}`, 60, 3600]]))) return tooMany();
  const ids = Array.isArray(b.ids) ? b.ids.filter((x): x is string => typeof x === "string" && /^[0-9a-f-]{36}$/i.test(x)).slice(0, 5000) : [];
  const group = typeof b.group === "string" ? b.group.trim().slice(0, 40) : "";
  if (!ids.length && !group) return Response.json({ error: "Choose contacts first." }, { status: 400 });
  const people = (await sql`SELECT name, lower(email) AS email, phone FROM contacts WHERE workspace_id = ${w.workspace_id}
    AND (id = ANY(${ids}) OR (${group} <> '' AND ${group} = ANY(groups))) LIMIT 5000`) as { name: string; email: string | null; phone: string | null }[];
  if (!people.length) return Response.json({ error: "No matching contacts." }, { status: 400 });
  const rows = people.map((p) => ({ ...p, token: newToken() }));
  const withEmail = rows.filter((r) => r.email), noEmail = rows.filter((r) => !r.email);
  let added = 0;
  if (withEmail.length) {
    added += ((await sql`INSERT INTO guests (wedding_id, name, email, phone, token)
      SELECT ${w.id}, x.name, x.email, x.phone, x.token FROM jsonb_to_recordset(${JSON.stringify(withEmail)}::jsonb) AS x(name text, email text, phone text, token text)
      ON CONFLICT (wedding_id, email) DO NOTHING RETURNING id`) as unknown[]).length;
  }
  if (noEmail.length) {
    added += ((await sql`INSERT INTO guests (wedding_id, name, phone, token)
      SELECT ${w.id}, x.name, x.phone, x.token FROM jsonb_to_recordset(${JSON.stringify(noEmail)}::jsonb) AS x(name text, phone text, token text)
      WHERE NOT EXISTS (SELECT 1 FROM guests g WHERE g.wedding_id = ${w.id} AND g.email IS NULL AND lower(g.name) = lower(x.name)) RETURNING id`) as unknown[]).length;
  }
  return Response.json({ added, already: people.length - added, message: `Added ${added} guest${added === 1 ? "" : "s"}${people.length - added ? ` (${people.length - added} already on the list)` : ""}.` });
}
