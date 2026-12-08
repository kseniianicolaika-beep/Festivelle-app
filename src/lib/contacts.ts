import { sql } from "./db";
import { currentUser } from "./auth/server";
import { activeWorkspace, canEdit, roleIn, type Role } from "./workspace";
import { runTool } from "./composio";
import { cleanContact, dedupeContacts, NO_YEAR, type ContactInput } from "./contacts-parse";

// Contacts: one address book per workspace (table `contacts`, unique per lower(email)). Server-only.

export type Contact = ContactInput & { id: string; source: string; unsubscribed_at: string | null; created_at: string; updated_at: string };
export type ContactSource = "manual" | "csv" | "vcard" | "google" | "outlook" | "rsvp";

/** Signed-in member of the workspace (`ws` = id, or the active workspace when empty). Edits need owner/admin/designer. */
export async function requireWorkspace(ws: string | null | undefined, { edit = true } = {}) {
  const user = await currentUser();
  if (!user) return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) } as const;
  let id = ws ?? "", role: Role | null;
  if (id) role = await roleIn(user, id);
  else { const { current } = await activeWorkspace(user); id = current.id; role = current.role; }
  if (!role) return { error: Response.json({ error: "Not found" }, { status: 404 }) } as const;
  if (edit && !canEdit(role)) return { error: Response.json({ error: "You have view-only access to this workspace." }, { status: 403 }) } as const;
  return { user, workspaceId: id, role } as const;
}

/** Adds contacts, merging by e-mail: existing rows keep their name, gain missing details and new groups. */
export async function upsertContacts(workspaceId: string, userId: string, list: ContactInput[], source: ContactSource) {
  const clean = dedupeContacts(list.map((c) => cleanContact(c as unknown as Record<string, unknown>)).filter((c): c is ContactInput => !!c));
  let added = 0, updated = 0;
  for (let i = 0; i < clean.length; i += 1000) {
    const chunk = clean.slice(i, i + 1000);
    const withEmail = chunk.filter((c) => c.email), without = chunk.filter((c) => !c.email);
    if (withEmail.length) {
      const r = (await sql`
        INSERT INTO contacts (workspace_id, name, email, phone, groups, birthday, anniversary, notes, source, created_by)
        SELECT ${workspaceId}, x.name, x.email, x.phone, COALESCE(x.groups, '{}'), x.birthday, x.anniversary, x.notes, ${source}, ${userId}
        FROM jsonb_to_recordset(${JSON.stringify(withEmail)}::jsonb) AS x(name text, email text, phone text, groups text[], birthday date, anniversary date, notes text)
        ON CONFLICT (workspace_id, lower(email)) WHERE email IS NOT NULL DO UPDATE SET
          phone = COALESCE(contacts.phone, EXCLUDED.phone),
          groups = ARRAY(SELECT DISTINCT g FROM unnest(contacts.groups || EXCLUDED.groups) g),
          birthday = COALESCE(contacts.birthday, EXCLUDED.birthday),
          anniversary = COALESCE(contacts.anniversary, EXCLUDED.anniversary),
          notes = COALESCE(contacts.notes, EXCLUDED.notes),
          updated_at = now()
        RETURNING (xmax = 0) AS inserted`) as { inserted: boolean }[];
      added += r.filter((x) => x.inserted).length;
      updated += r.length - r.filter((x) => x.inserted).length;
    }
    if (without.length) {
      // No e-mail: skip people already in the book with the same name (and phone, when given).
      const r = (await sql`
        INSERT INTO contacts (workspace_id, name, phone, groups, birthday, anniversary, notes, source, created_by)
        SELECT ${workspaceId}, x.name, x.phone, COALESCE(x.groups, '{}'), x.birthday, x.anniversary, x.notes, ${source}, ${userId}
        FROM jsonb_to_recordset(${JSON.stringify(without)}::jsonb) AS x(name text, phone text, groups text[], birthday date, anniversary date, notes text)
        WHERE NOT EXISTS (SELECT 1 FROM contacts c WHERE c.workspace_id = ${workspaceId} AND lower(c.name) = lower(x.name)
          AND COALESCE(c.phone, '') = COALESCE(x.phone, COALESCE(c.phone, '')))
        RETURNING id`) as unknown[];
      added += r.length;
    }
  }
  return { added, updated, total: clean.length };
}

/** E-mails (lower-case) in this list that the workspace must not e-mail: unsubscribed contacts or unsubscribe clicks. */
export async function blockedEmails(workspaceId: string, emails: string[]): Promise<Set<string>> {
  if (!emails.length) return new Set();
  const r = (await sql`
    SELECT lower(email) AS e FROM contacts WHERE workspace_id = ${workspaceId} AND unsubscribed_at IS NOT NULL AND lower(email) = ANY(${emails})
    UNION SELECT email FROM mail_unsubscribes WHERE workspace_id = ${workspaceId} AND email = ANY(${emails})`) as { e: string }[];
  return new Set(r.map((x) => x.e));
}

// ---- Google / Outlook contacts through the user's Composio connection ----

/** Composio wraps payloads differently per tool/version; find the first array/value under one of these keys. */
function dig(data: unknown, keys: string[], depth = 0): unknown {
  if (!data || typeof data !== "object" || depth > 4) return undefined;
  const o = data as Record<string, unknown>;
  for (const k of keys) if (o[k] !== undefined && o[k] !== null) return o[k];
  for (const v of Object.values(o)) {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      const hit = dig(v, keys, depth + 1);
      if (hit !== undefined) return hit;
    }
  }
  return undefined;
}

type GDate = { year?: number; month?: number; day?: number };
const gdate = (d?: GDate) => (d?.month && d?.day ? `${d.year ?? NO_YEAR}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}` : null);
const first = <T,>(a: unknown): T | undefined => (Array.isArray(a) ? (a[0] as T) : undefined);

/** People API person → contact (names, e-mail, phone, birthday, anniversary event, labels are not resolved). */
function fromGooglePerson(p: Record<string, unknown>): ContactInput | null {
  const name = first<{ displayName?: string }>(p.names)?.displayName ?? "";
  const emails = (p.emailAddresses as { value?: string; metadata?: { primary?: boolean } }[] | undefined) ?? [];
  const email = (emails.find((e) => e.metadata?.primary) ?? emails[0])?.value ?? "";
  const bday = (p.birthdays as { date?: GDate; text?: string }[] | undefined) ?? [];
  const anniv = ((p.events as { type?: string; date?: GDate }[] | undefined) ?? []).find((e) => /anniversary/i.test(e.type ?? ""));
  return cleanContact({
    name, email,
    phone: first<{ value?: string }>(p.phoneNumbers)?.value ?? "",
    birthday: gdate(bday.find((b) => b.date)?.date) ?? bday[0]?.text ?? "",
    anniversary: gdate(anniv?.date) ?? "",
  });
}

function fromOutlook(c: Record<string, unknown>): ContactInput | null {
  const emails = (c.emailAddresses as { address?: string }[] | undefined) ?? [];
  return cleanContact({
    name: (c.displayName as string) || [c.givenName, c.surname].filter(Boolean).join(" "),
    email: emails[0]?.address ?? "",
    phone: (c.mobilePhone as string) || first<string>(c.homePhones) || first<string>(c.businessPhones) || "",
    birthday: typeof c.birthday === "string" ? c.birthday.slice(0, 10) : "",
    groups: Array.isArray(c.categories) ? c.categories : [],
  });
}

/** Reads up to 5,000 contacts from the user's connected Google or Outlook account (read-only tools). */
export async function fetchProviderContacts(userId: string, provider: "google" | "outlook"): Promise<ContactInput[]> {
  const out: ContactInput[] = [];
  let token: string | undefined;
  for (let page = 0; page < 10 && out.length < 5000; page++) {
    const data = provider === "google"
      ? await runTool(userId, "GOOGLECONTACTS_LIST_CONNECTIONS", { person_id: "me", page_size: 1000, person_fields: "names,emailAddresses,phoneNumbers,birthdays,events", ...(token ? { page_token: token } : {}) })
      : await runTool(userId, "OUTLOOK_LIST_USER_CONTACTS", { user_id: "me", top: 500, select: ["displayName", "givenName", "surname", "emailAddresses", "mobilePhone", "homePhones", "businessPhones", "birthday", "categories"], ...(token ? { page_token: token } : {}) });
    const list = (dig(data, provider === "google" ? ["connections"] : ["value", "contacts"]) as Record<string, unknown>[] | undefined) ?? [];
    for (const p of list) {
      const c = provider === "google" ? fromGooglePerson(p) : fromOutlook(p);
      if (c) out.push(c);
    }
    const next = dig(data, provider === "google" ? ["nextPageToken", "next_page_token"] : ["next_page_token", "nextPageToken"]);
    token = typeof next === "string" && next ? next : undefined;
    if (!token || !list.length) break;
  }
  return out.slice(0, 5000);
}
