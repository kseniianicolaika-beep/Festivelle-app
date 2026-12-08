import { sql } from "@/lib/db";
import { appUrl, requireWedding } from "@/lib/guard";
import { allowAll, tooMany } from "@/lib/ratelimit";
import { canEdit } from "@/lib/workspace";
import { composioEnabled, connections } from "@/lib/composio";
import { emailEnabled } from "@/lib/email";
import { blockedEmails } from "@/lib/contacts";
import { canSendInvites, createJob, DAILY_CAP, ensureGuests, JOB_MAX, jobProgress, processMailJobs, renderFor, SENDERS, sendVia, sentToday, type Sender } from "@/lib/mass-mail";

export const maxDuration = 60;

const UUID = /^[0-9a-f-]{36}$/i;
const uuids = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && UUID.test(x)).slice(0, 5000) : []);

async function senders(userId: string) {
  const composio = await composioEnabled();
  const conns = composio ? await connections(userId) : [];
  return { festivelle: await emailEnabled(), gmail: conns.some((c) => c.toolkit === "gmail"), outlook: conns.some((c) => c.toolkit === "outlook"), composio };
}

// Mass invitations for one celebration. GET: recipients to choose from, senders, progress (and, with ?tick=1
// from the host's open page, sends the next small batch). POST: test-send or queue a send. PATCH: retry / cancel / resume.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const g = await requireWedding(id, { edit: false });
  if ("error" in g) return g.error;
  const w = g.wedding;
  const u = new URL(req.url);
  const editor = canEdit(w.role);
  if (editor && u.searchParams.get("tick") === "1" && (await allowAll([[`mass:tick:${id}`, 30, 60]]))) {
    await processMailJobs({ weddingId: id, limit: 8, budgetMs: 20_000 }).catch((e) => console.error("mass tick", (e as Error).message.slice(0, 200)));
  }
  const jobs = await jobProgress(id);
  const jobId = u.searchParams.get("job") ?? jobs[0]?.id;
  const failed = jobId && UUID.test(jobId)
    ? ((await sql`SELECT i.id, i.email, i.name, i.status, i.error, i.attempts FROM mail_job_items i JOIN mail_jobs j ON j.id = i.job_id
        WHERE i.job_id = ${jobId} AND j.wedding_id = ${id} AND i.status IN ('failed','skipped') ORDER BY i.updated_at DESC LIMIT 200`) as { id: string; email: string; name: string; status: string; error: string | null }[])
    : [];
  if (u.searchParams.get("progress") === "1") return Response.json({ jobs, failed });
  const guests = (await sql`SELECT g.id, g.name, g.email, g.status, g.sent_at, g.household,
      EXISTS (SELECT 1 FROM rsvps r WHERE r.wedding_id = g.wedding_id AND (r.guest_id = g.id OR (g.email IS NOT NULL AND lower(r.email) = g.email))) AS replied
    FROM guests g WHERE g.wedding_id = ${id} ORDER BY coalesce(g.household, g.name), g.created_at`) as { id: string; name: string; email: string | null; status: string; sent_at: string | null; replied: boolean }[];
  const contacts = (await sql`SELECT id, name, lower(email) AS email, groups, unsubscribed_at FROM contacts WHERE workspace_id = ${w.workspace_id} AND email IS NOT NULL ORDER BY lower(name) LIMIT 5000`) as { id: string; name: string; email: string; groups: string[]; unsubscribed_at: string | null }[];
  const blocked = await blockedEmails(w.workspace_id, [...guests.map((x) => x.email ?? ""), ...contacts.map((c) => c.email)].filter(Boolean));
  const s = await senders(g.user.id);
  const today = Object.fromEntries(await Promise.all(SENDERS.map(async (k) => [k, await sentToday(g.user.id, k, w.owner_id)] as const)));
  return Response.json({
    canSend: canSendInvites(w), editable: editor, senders: s, caps: DAILY_CAP, max: JOB_MAX, today,
    me: { name: g.user.name ?? "", email: g.user.email },
    guests: guests.map((x) => ({ ...x, unsubscribed: !!x.email && blocked.has(x.email) })),
    contacts: contacts.map((c) => ({ ...c, unsubscribed: !!c.unsubscribed_at || blocked.has(c.email) })),
    jobs, failed,
  });
}

type Body = { test?: boolean; sender?: string; subject?: string; body?: string; button?: string; lang?: string; guestIds?: unknown; contactIds?: unknown; groups?: unknown; guestFilter?: string };

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const g = await requireWedding(id);
  if ("error" in g) return g.error;
  const w = g.wedding;
  if (!canSendInvites(w)) return Response.json({ error: "Publish your celebration first — invitations open once it’s live.", needs: "package" }, { status: 402 });
  const b = (await req.json().catch(() => ({}))) as Body;
  const sender = (SENDERS as string[]).includes(b.sender ?? "") ? (b.sender as Sender) : null;
  const subject = String(b.subject ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 200);
  const body = String(b.body ?? "").trim().slice(0, 5000);
  const button = String(b.button ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 40);
  const lang = /^[a-z]{2}$/.test(b.lang ?? "") ? (b.lang as string) : "en";
  if (!sender) return Response.json({ error: "Choose how to send." }, { status: 400 });
  if (!subject || !body) return Response.json({ error: "Add a subject and a message." }, { status: 400 });
  const s = await senders(g.user.id);
  if (!s[sender]) {
    return Response.json({ error: sender === "festivelle" ? "Festivelle e-mail isn’t available right now — connect your Gmail or Outlook, or share personal links by WhatsApp or Telegram." : `Connect your ${sender === "gmail" ? "Gmail" : "Outlook"} first (Settings → Connections).`, needs: sender === "festivelle" ? undefined : "connection" }, { status: 409 });
  }
  const origin = appUrl(req);
  const job = { subject, body, button, lang, origin, workspace_id: w.workspace_id };

  if (b.test) {
    if (!(await allowAll([[`mass:test:${g.user.id}`, 10, 3600]]))) return tooMany();
    // A preview to the host's own address, merged with the host's first name; the RSVP link is a sample.
    const { subject: sj, html } = await renderFor(job, w, { name: g.user.name || g.user.email.split("@")[0], email: g.user.email, token: "preview" });
    try {
      await sendVia(sender, g.user.id, g.user.email, `[Test] ${sj}`, html);
    } catch (e) {
      return Response.json({ error: (e as Error).message }, { status: 502 });
    }
    return Response.json({ message: `Test sent to ${g.user.email}.` });
  }

  if (!(await allowAll([[`mass:w:${id}`, 5, 3600], [`mass:u:${g.user.id}`, 20, 86400]]))) return tooMany();
  // Recipients: chosen guests (or a filter of the guest list), chosen contacts, and contacts in chosen groups.
  const guestIds = uuids(b.guestIds), contactIds = uuids(b.contactIds);
  const groups = Array.isArray(b.groups) ? b.groups.filter((x): x is string => typeof x === "string").map((x) => x.slice(0, 40)).slice(0, 50) : [];
  const filter = ["all", "not_invited", "waiting"].includes(b.guestFilter ?? "") ? b.guestFilter! : "";
  const fromGuests = (await sql`SELECT g.id, g.name, g.email FROM guests g WHERE g.wedding_id = ${id} AND g.email IS NOT NULL AND (
      g.id = ANY(${guestIds}) OR ${filter} = 'all'
      OR (${filter} = 'not_invited' AND g.sent_at IS NULL)
      OR (${filter} = 'waiting' AND NOT EXISTS (SELECT 1 FROM rsvps r WHERE r.wedding_id = g.wedding_id AND (r.guest_id = g.id OR lower(r.email) = g.email))))`) as { id: string; name: string; email: string }[];
  const fromContacts = contactIds.length || groups.length
    ? ((await sql`SELECT name, lower(email) AS email, phone FROM contacts WHERE workspace_id = ${w.workspace_id} AND email IS NOT NULL AND unsubscribed_at IS NULL
        AND (id = ANY(${contactIds}) OR groups && ${groups}::text[])`) as { name: string; email: string; phone: string | null }[])
    : [];
  const have = new Set(fromGuests.map((x) => x.email));
  const newPeople = fromContacts.filter((c) => !have.has(c.email));
  const total = have.size + new Set(newPeople.map((c) => c.email)).size;
  if (!total) return Response.json({ error: "Choose at least one recipient with an e-mail address." }, { status: 400 });
  if (total > JOB_MAX[sender]) return Response.json({ error: `Up to ${JOB_MAX[sender].toLocaleString("en")} recipients per send from this sender — please split the list.` }, { status: 400 });
  // Contacts who aren't guests yet join the guest list, so each gets a personal RSVP link.
  const added = await ensureGuests(id, newPeople);
  const { job: created, skipped } = await createJob({ wedding: w, userId: g.user.id, sender, subject, body, button, lang, origin, guests: [...fromGuests, ...added] });
  const first = await processMailJobs({ jobId: created.id, limit: 10, budgetMs: 25_000 }).catch((e) => { console.error("mass first batch", (e as Error).message.slice(0, 200)); return { sent: 0 }; });
  const left = DAILY_CAP[sender] - (await sentToday(g.user.id, sender, w.owner_id));
  return Response.json({
    job: created.id, total: created.total, skipped, sent: first.sent,
    message: `Sending ${created.total} invitation${created.total === 1 ? "" : "s"}${skipped ? ` (${skipped} unsubscribed left out)` : ""}.${created.total > left + first.sent ? " Today’s sending limit will be reached — the rest go out automatically tomorrow." : ""}`,
  });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const g = await requireWedding(id);
  if ("error" in g) return g.error;
  const b = (await req.json().catch(() => ({}))) as { job?: string; action?: string; items?: unknown };
  if (!b.job || !UUID.test(b.job)) return Response.json({ error: "Unknown send" }, { status: 400 });
  const [job] = (await sql`SELECT id, status FROM mail_jobs WHERE id = ${b.job} AND wedding_id = ${id}`) as { id: string; status: string }[];
  if (!job) return Response.json({ error: "Unknown send" }, { status: 404 });
  if (b.action === "cancel") {
    await sql.transaction([
      sql`UPDATE mail_job_items SET status = 'skipped', error = 'Cancelled', updated_at = now() WHERE job_id = ${job.id} AND status = 'queued'`,
      sql`UPDATE mail_jobs SET status = 'cancelled', updated_at = now() WHERE id = ${job.id}`,
    ]);
    return Response.json({ ok: true });
  }
  if (b.action === "retry" || b.action === "resume") {
    if (!canSendInvites(g.wedding)) return Response.json({ error: "Publish your celebration first." }, { status: 402 });
    if (!(await allowAll([[`mass:retry:${g.user.id}`, 30, 3600]]))) return tooMany();
    const only = uuids(b.items);
    if (b.action === "retry") {
      // Failed items go back to the queue (never items skipped because the guest unsubscribed).
      await sql`UPDATE mail_job_items SET status = 'queued', attempts = 0, error = NULL, updated_at = now()
        WHERE job_id = ${job.id} AND status = 'failed' AND (${only.length} = 0 OR id = ANY(${only}))`;
    }
    await sql`UPDATE mail_jobs SET status = 'running', note = NULL, updated_at = now() WHERE id = ${job.id} AND status <> 'cancelled'`;
    await processMailJobs({ jobId: job.id, limit: 8, budgetMs: 20_000 }).catch(() => {});
    return Response.json({ ok: true });
  }
  return Response.json({ error: "Unknown action" }, { status: 400 });
}
