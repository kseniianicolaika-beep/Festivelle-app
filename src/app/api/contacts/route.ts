import { sql, getWeddingForUser } from "@/lib/db";
import { currentUser } from "@/lib/auth/server";
import { canEdit } from "@/lib/workspace";
import { allowAll, tooMany } from "@/lib/ratelimit";
import { requireWorkspace, upsertContacts, type Contact, type ContactSource } from "@/lib/contacts";
import { cleanContact, MAX_IMPORT_ROWS, NO_YEAR, splitGroups, type ContactInput } from "@/lib/contacts-parse";
import { toCsv } from "../guests/_lib";

// A workspace's contacts. Every call names the workspace (`ws`, else the active one) and checks membership;
// changes need owner/admin/designer.

const UUID = /^[0-9a-f-]{36}$/i;
const ids = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && UUID.test(x)).slice(0, MAX_IMPORT_ROWS) : []);
const day = (d: string | null) => (d ? (d.startsWith(`${NO_YEAR}-`) ? `--${d.slice(5)}` : d) : "");

export async function GET(req: Request) {
  const u = new URL(req.url);
  const g = await requireWorkspace(u.searchParams.get("ws"), { edit: false });
  if ("error" in g) return g.error;
  if (!(await allowAll([[`contacts:get:${g.user.id}`, 300, 600]]))) return tooMany();
  const q = (u.searchParams.get("q") ?? "").trim().slice(0, 100).toLowerCase();
  const group = (u.searchParams.get("group") ?? "").trim().slice(0, 40);
  const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  const rows = (await sql`
    SELECT c.id, name, c.email, phone, groups, to_char(birthday, 'YYYY-MM-DD') AS birthday, to_char(anniversary, 'YYYY-MM-DD') AS anniversary,
      notes, source, COALESCE(c.unsubscribed_at, mu.created_at) AS unsubscribed_at, c.created_at, updated_at
    FROM contacts c LEFT JOIN mail_unsubscribes mu ON mu.workspace_id = c.workspace_id AND mu.email = lower(c.email)
    WHERE c.workspace_id = ${g.workspaceId}
      AND (${q} = '' OR lower(name) LIKE ${like} OR lower(coalesce(c.email, '')) LIKE ${like} OR coalesce(phone, '') LIKE ${like})
      AND (${group} = '' OR ${group} = ANY(groups))
    ORDER BY lower(name) LIMIT ${MAX_IMPORT_ROWS}`) as Contact[];
  if (u.searchParams.get("format") === "csv") {
    const csv = toCsv([
      ["name", "email", "phone", "groups", "birthday", "anniversary", "notes", "source", "unsubscribed"],
      ...rows.map((r) => [r.name, r.email, r.phone, r.groups.join("|"), day(r.birthday), day(r.anniversary), r.notes, r.source, r.unsubscribed_at ? "yes" : ""]),
    ]);
    return new Response("﻿" + csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="contacts.csv"`, "cache-control": "no-store" } });
  }
  const groups = (await sql`SELECT g AS name, count(*)::int AS n FROM contacts, unnest(groups) g WHERE workspace_id = ${g.workspaceId} GROUP BY g ORDER BY lower(g)`) as { name: string; n: number }[];
  return Response.json({ contacts: rows, groups, workspace: g.workspaceId, editable: canEdit(g.role) });
}

// { contact } add one · { contacts, source: 'csv'|'vcard' } import (≤ 5,000, merged by e-mail) ·
// { fromWedding, guestIds } save guests (e.g. after their RSVP) to the celebration's workspace contacts.
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (typeof b.fromWedding === "string") return fromGuests(b.fromWedding, ids(b.guestIds));
  const g = await requireWorkspace(typeof b.ws === "string" ? b.ws : null);
  if ("error" in g) return g.error;
  if (!(await allowAll([[`contacts:add:${g.user.id}`, 120, 3600]]))) return tooMany();
  const many = Array.isArray(b.contacts);
  if (many && (b.contacts as unknown[]).length > MAX_IMPORT_ROWS) return Response.json({ error: `Up to ${MAX_IMPORT_ROWS.toLocaleString("en")} contacts per import — please split the file.` }, { status: 400 });
  const list = (many ? (b.contacts as Record<string, unknown>[]) : b.contact ? [b.contact as Record<string, unknown>] : [])
    .map((x) => (x && typeof x === "object" ? cleanContact(x) : null)).filter((x): x is ContactInput => !!x);
  if (!list.length) return Response.json({ error: "No contacts found — each needs a name or an e-mail." }, { status: 400 });
  const source: ContactSource = b.source === "csv" || b.source === "vcard" ? b.source : "manual";
  const r = await upsertContacts(g.workspaceId, g.user.id, list, source);
  return Response.json(r);
}

async function fromGuests(weddingId: string, guestIds: string[]) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const w = await getWeddingForUser(weddingId, user);
  if (!w) return Response.json({ error: "Not found" }, { status: 404 });
  if (!canEdit(w.role)) return Response.json({ error: "You have view-only access to this celebration." }, { status: 403 });
  if (!guestIds.length) return Response.json({ error: "Choose guests first." }, { status: 400 });
  if (!(await allowAll([[`contacts:add:${user.id}`, 120, 3600]]))) return tooMany();
  // E-mail from the guest list, else the one they gave with their RSVP.
  const rows = (await sql`
    SELECT g.name, COALESCE(g.email, r.email) AS email, g.phone FROM guests g
    LEFT JOIN LATERAL (SELECT email FROM rsvps r WHERE r.guest_id = g.id AND r.email IS NOT NULL ORDER BY created_at DESC LIMIT 1) r ON true
    WHERE g.wedding_id = ${weddingId} AND g.id = ANY(${guestIds})`) as { name: string; email: string | null; phone: string | null }[];
  const list = rows.map((r) => cleanContact({ ...r, groups: [] })).filter((x): x is ContactInput => !!x?.email);
  if (!list.length) return Response.json({ error: "Those guests have no e-mail address to save." }, { status: 400 });
  const r = await upsertContacts(w.workspace_id, user.id, list, "rsvp");
  return Response.json({ ...r, message: `Saved ${r.added} new contact${r.added === 1 ? "" : "s"}${r.updated ? `, ${r.updated} already there` : ""}.` });
}

// { id, name, email, phone, groups, birthday, anniversary, notes, subscribed? } edit one ·
// { ids, addGroup | removeGroup } bulk group change.
export async function PATCH(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const g = await requireWorkspace(typeof b.ws === "string" ? b.ws : null);
  if ("error" in g) return g.error;
  if (!(await allowAll([[`contacts:edit:${g.user.id}`, 600, 3600]]))) return tooMany();
  const list = ids(b.ids);
  if (list.length && (typeof b.addGroup === "string" || typeof b.removeGroup === "string")) {
    const add = splitGroups(b.addGroup ?? "")[0], rm = splitGroups(b.removeGroup ?? "")[0];
    if (add) await sql`UPDATE contacts SET groups = ARRAY(SELECT DISTINCT x FROM unnest(groups || ARRAY[${add}]::text[]) x), updated_at = now() WHERE workspace_id = ${g.workspaceId} AND id = ANY(${list})`;
    if (rm) await sql`UPDATE contacts SET groups = array_remove(groups, ${rm}), updated_at = now() WHERE workspace_id = ${g.workspaceId} AND id = ANY(${list})`;
    return Response.json({ ok: true });
  }
  if (typeof b.id !== "string" || !UUID.test(b.id)) return Response.json({ error: "Unknown contact" }, { status: 400 });
  const c = cleanContact(b);
  if (!c) return Response.json({ error: "A name or e-mail is required." }, { status: 400 });
  try {
    const r = (await sql`UPDATE contacts SET name = ${c.name}, email = ${c.email}, phone = ${c.phone}, groups = ${c.groups}, birthday = ${c.birthday},
      anniversary = ${c.anniversary}, notes = ${c.notes},
      unsubscribed_at = CASE WHEN ${b.subscribed === true} THEN NULL WHEN ${b.subscribed === false} THEN COALESCE(unsubscribed_at, now()) ELSE unsubscribed_at END,
      updated_at = now() WHERE id = ${b.id} AND workspace_id = ${g.workspaceId} RETURNING id`) as unknown[];
    if (!r.length) return Response.json({ error: "Unknown contact" }, { status: 404 });
    // A guest's own unsubscribe click (mail_unsubscribes) can't be undone by the host — only by the guest asking.
  } catch (e) {
    if (/contacts_ws_email_uidx|duplicate key/.test((e as Error).message)) return Response.json({ error: "Another contact already has this e-mail." }, { status: 409 });
    throw e;
  }
  return Response.json({ ok: true });
}

// { ids } delete (one or many).
export async function DELETE(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const g = await requireWorkspace(typeof b.ws === "string" ? b.ws : null);
  if ("error" in g) return g.error;
  const list = ids(b.ids);
  if (!list.length) return Response.json({ error: "Choose contacts first." }, { status: 400 });
  const r = (await sql`DELETE FROM contacts WHERE workspace_id = ${g.workspaceId} AND id = ANY(${list}) RETURNING id`) as unknown[];
  return Response.json({ deleted: r.length });
}
