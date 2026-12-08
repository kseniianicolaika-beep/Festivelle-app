import { after } from "next/server";
import { sql, type Wedding } from "@/lib/db";
import { appUrl } from "@/lib/guard";
import { sendRsvpEmails, type RsvpRow } from "@/lib/rsvp-mail";
import { allowAll, clientIp, tooMany } from "@/lib/ratelimit";
import { consented, recordConsent } from "@/lib/consent";
import { stripNul } from "@/lib/public-api";

// RSVP 2.0: optional personal guest token, per-event answers, meal / dietary, plus-one name.
export async function POST(req: Request) {
  const b = stripNul(await req.json().catch(() => ({})));
  const name = String(b.name ?? "").trim().slice(0, 120);
  if (!name || typeof b.attending !== "boolean" || typeof b.slug !== "string") return Response.json({ error: "Please add your name." }, { status: 400 });
  if (!consented(b.consent)) return Response.json({ error: "Please tick the box to share your reply with the hosts." }, { status: 400 });
  const [w] = (await sql`SELECT id, slug, subdomain, custom_domain, workspace_id, owner_id, profile FROM weddings WHERE slug = ${b.slug} AND published AND (expires_at IS NULL OR expires_at > now())`) as Pick<Wedding, "id" | "slug" | "subdomain" | "custom_domain" | "workspace_id" | "owner_id" | "profile">[];
  if (!w) return Response.json({ error: "This celebration isn't accepting replies." }, { status: 404 });
  // A household replies a handful of times at most; this stops scripted floods of fake replies.
  if (!(await allowAll([[`rsvp:ip:${clientIp(req)}:${w.id}`, 15, 3600], [`rsvp:w:${w.id}`, 600, 86400]]))) return tooMany();

  const guest = typeof b.g === "string" && b.g
    ? ((await sql`SELECT id, plus_ones, events FROM guests WHERE wedding_id = ${w.id} AND token = ${b.g}`) as { id: string; plus_ones: number; events: string[] | null }[])[0]
    : undefined;
  const maxParty = guest ? 1 + guest.plus_ones : 20;
  const party = b.attending ? Math.min(Math.max(Number(b.party) || 1, 1), maxParty) : 0;
  let events: Record<string, boolean> | null = null;
  if (b.events && typeof b.events === "object") {
    events = {};
    for (const [k, v] of Object.entries(b.events as Record<string, unknown>).slice(0, 20)) {
      if (typeof v === "boolean" && (!guest?.events || guest.events.includes(k))) events[k.slice(0, 80)] = v;
    }
  }
  const s = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n) || null;
  const email = s(b.email, 200);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "Please check your email address." }, { status: 400 });
  // Phone: digits, spaces and + ( ) - . only; 6–20 digits.
  const phone = s(b.phone, 40);
  if (phone && (!/^[+\d\s().-]+$/.test(phone) || !/^(?:\D*\d){6,20}\D*$/.test(phone))) return Response.json({ error: "Please check your phone number." }, { status: 400 });
  const [row] = (await sql`
    INSERT INTO rsvps (wedding_id, guest_id, guest_name, email, phone, attending, party_size, message, events, meal, dietary, plus_one_name)
    VALUES (${w.id}, ${guest?.id ?? null}, ${name}, ${email}, ${phone}, ${b.attending}, ${Math.max(party, 1)}, ${s(b.message, 1000)},
      ${events ? JSON.stringify(events) : null}::jsonb, ${s(b.meal, 60)}, ${s(b.dietary, 200)}, ${b.attending ? s(b.plusOne, 120) : null})
    RETURNING id, guest_name, email, phone, attending, party_size, message, events, meal, dietary, plus_one_name`) as RsvpRow[];
  await recordConsent({ kind: "rsvp", email: s(b.email, 200), weddingId: w.id, source: guest ? `guest:${guest.id}` : "rsvp" });
  if (guest) await sql`UPDATE guests SET status = ${b.attending ? "attending" : "declined"} WHERE id = ${guest.id}`;
  // Confirmation to the guest + "new reply" to the hosts, after the response (never fails the RSVP).
  const origin = appUrl(req);
  after(() => sendRsvpEmails(w, row, { origin, appOrigin: origin, guestToken: guest ? b.g : null }).catch((e) => console.error("rsvp email", e)));
  return Response.json({ ok: true });
}
