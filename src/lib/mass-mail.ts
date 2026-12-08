import { customAlphabet } from "nanoid";
import { sql, type Wedding } from "./db";
import { emailEnabled, sendEmail } from "./email";
import { composioEnabled, connections, runTool } from "./composio";
import { isExpired, siteUrl } from "./commerce";
import { displayNames } from "./occasions";
import { themeById } from "./themes";
import { signLink } from "./lifecycle";
import { blockedEmails } from "./contacts";
import { renderInviteEmail } from "./invite-email";

// Mass invitations: a job (mail_jobs) with one item per recipient (mail_job_items), sent in small batches so no
// request runs long — a first batch when the host presses Send, more each time the host's page polls progress,
// and the rest from the daily cron. Daily caps per sender protect the host's mailbox (Gmail / Outlook) and
// Festivelle's own sender. Each e-mail carries the invitation card, a personal RSVP link and an unsubscribe link.

export type Sender = "festivelle" | "gmail" | "outlook";
export const SENDERS: Sender[] = ["festivelle", "gmail", "outlook"];
/** Per account per rolling 24 h. Gmail allows ~500/day for personal accounts, Outlook.com ~300: we stay below. */
export const DAILY_CAP: Record<Sender, number> = { gmail: 400, outlook: 250, festivelle: 1500 };
/** Most recipients in one send (Festivelle matches the single-send limit of /api/weddings/[id]/send). */
export const JOB_MAX: Record<Sender, number> = { gmail: 2000, outlook: 2000, festivelle: 500 };
const MAX_ATTEMPTS = 3;

const newToken = customAlphabet("abcdefghijkmnpqrstuvwxyz23456789", 12);

/** Invitations go out only for a published (= paid, or comped by an admin), still-online celebration — the publishing paywall. */
export const canSendInvites = (w: Pick<Wedding, "published" | "expires_at">) => w.published && !isExpired(w);

export type Job = {
  id: string; wedding_id: string; workspace_id: string; created_by: string; sender: Sender; subject: string; body: string; button: string;
  lang: string; origin: string; status: "running" | "paused" | "done" | "cancelled"; note: string | null; total: number; created_at: string;
};

/** Sender is usable right now for this user (Gmail/Outlook need an active Composio connection). */
export async function senderReady(userId: string, sender: Sender) {
  if (sender === "festivelle") return emailEnabled();
  if (!(await composioEnabled())) return false;
  return (await connections(userId)).some((c) => c.toolkit === sender);
}

export async function sentToday(userId: string, sender: Sender, ownerId?: string) {
  const [{ n }] = (await sql`SELECT count(*)::int AS n FROM mail_job_items i JOIN mail_jobs j ON j.id = i.job_id
    WHERE j.created_by = ${userId} AND j.sender = ${sender} AND i.status = 'sent' AND i.sent_at > now() - interval '1 day'`) as { n: number }[];
  if (sender !== "festivelle" || !ownerId) return n;
  // Festivelle's sender also counts the single-send route's invitations (same 1,500/day account limit).
  const [{ g }] = (await sql`SELECT count(*)::int AS g FROM guests WHERE wedding_id IN (SELECT id FROM weddings WHERE owner_id = ${ownerId}) AND sent_at > now() - interval '1 day'`) as { g: number }[];
  return Math.max(n, g);
}

export const unsubscribeLink = async (origin: string, workspaceId: string, email: string) =>
  `${origin}/api/email/invite-unsubscribe?w=${workspaceId}&e=${encodeURIComponent(email)}&t=${await signLink(`inv-unsub:${workspaceId}:${email.toLowerCase()}`)}`;

export const cardUrl = (origin: string, w: Pick<Wedding, "slug">) => `${origin}/api/invite-card/${encodeURIComponent(w.slug)}`;

export const defaultButton = (lang: string) => (lang === "ru" ? "Открыть приглашение" : lang === "hi" ? "निमंत्रण देखें" : "View invitation & RSVP");

export async function renderFor(job: Pick<Job, "subject" | "body" | "button" | "lang" | "origin" | "workspace_id">, w: Wedding, guest: { name: string; email: string; token: string }) {
  const personal = siteUrl(w, job.origin);
  const link = `${personal}${personal.includes("?") ? "&" : "?"}g=${guest.token}`;
  return renderInviteEmail({
    theme: themeById(w.theme),
    names: displayNames(w.profile),
    subject: job.subject,
    body: job.body,
    button: job.button || defaultButton(job.lang),
    guestName: guest.name,
    link,
    cardUrl: cardUrl(job.origin, w),
    unsubscribeUrl: await unsubscribeLink(job.origin, job.workspace_id, guest.email),
    lang: job.lang,
  });
}

/** Sends one e-mail through the chosen sender. Throws a short, user-safe reason on failure. */
export async function sendVia(sender: Sender, userId: string, to: string, subject: string, html: string, toName?: string) {
  try {
    if (sender === "festivelle") {
      // Sequenzy fills {{…}} placeholders, so braces from guests' names or the host's text are neutralised.
      return await sendEmail(to, subject.replace(/[{}]/g, ""), html.replace(/\{/g, "&#123;").replace(/\}/g, "&#125;"));
    }
    if (sender === "gmail") await runTool(userId, "GMAIL_SEND_EMAIL", { recipient_email: to, subject, body: html, is_html: true });
    else await runTool(userId, "OUTLOOK_SEND_EMAIL", { to, ...(toName ? { to_name: toName } : {}), subject, body: html, is_html: true, save_to_sent_items: true });
  } catch (e) {
    const m = (e as Error).message ?? "";
    console.warn("mass-mail send", sender, m.slice(0, 200));
    throw new Error(/429|quota|rate|limit/i.test(m) ? "The mailbox is sending too fast or hit its daily limit" : /auth|token|connect|401|403|expired/i.test(m) ? "The mailbox connection needs reconnecting" : /invalid|recipient|address/i.test(m) ? "The address was refused" : "Couldn’t send");
  }
}

/** Creates guests (with personal tokens) for e-mails not yet on the celebration's list; returns every recipient's guest row. */
export async function ensureGuests(weddingId: string, people: { name: string; email: string; phone?: string | null }[]) {
  if (!people.length) return [] as { id: string; name: string; email: string; token: string }[];
  const rows = people.map((p) => ({ name: p.name.slice(0, 120), email: p.email.toLowerCase(), phone: p.phone ?? null, token: newToken() }));
  await sql`INSERT INTO guests (wedding_id, name, email, phone, token)
    SELECT ${weddingId}, x.name, x.email, x.phone, x.token FROM jsonb_to_recordset(${JSON.stringify(rows)}::jsonb) AS x(name text, email text, phone text, token text)
    ON CONFLICT (wedding_id, email) DO NOTHING`;
  // Older guests may lack a token.
  await sql`UPDATE guests SET token = substr(md5(random()::text || id::text), 1, 12) WHERE wedding_id = ${weddingId} AND token IS NULL AND email = ANY(${rows.map((r) => r.email)})`;
  return (await sql`SELECT id, name, email, token FROM guests WHERE wedding_id = ${weddingId} AND email = ANY(${rows.map((r) => r.email)})`) as { id: string; name: string; email: string; token: string }[];
}

/** Queue a job. Recipients must already be guests (ensureGuests). Unsubscribed addresses are left out. */
export async function createJob(opts: { wedding: Wedding; userId: string; sender: Sender; subject: string; body: string; button: string; lang: string; origin: string; guests: { id: string; name: string; email: string }[] }) {
  const w = opts.wedding;
  const blocked = await blockedEmails(w.workspace_id, opts.guests.map((g) => g.email.toLowerCase()));
  const seen = new Set<string>();
  const list = opts.guests.filter((g) => { const e = g.email.toLowerCase(); if (blocked.has(e) || seen.has(e)) return false; seen.add(e); return true; });
  const [job] = (await sql`INSERT INTO mail_jobs (wedding_id, workspace_id, created_by, sender, subject, body, button, lang, origin, total)
    VALUES (${w.id}, ${w.workspace_id}, ${opts.userId}, ${opts.sender}, ${opts.subject}, ${opts.body}, ${opts.button}, ${opts.lang}, ${opts.origin}, ${list.length})
    RETURNING *`) as Job[];
  if (list.length) {
    await sql`INSERT INTO mail_job_items (job_id, guest_id, email, name)
      SELECT ${job.id}, x.id, x.email, x.name FROM jsonb_to_recordset(${JSON.stringify(list.map((g) => ({ id: g.id, email: g.email.toLowerCase(), name: g.name })))}::jsonb) AS x(id uuid, email text, name text)
      ON CONFLICT (job_id, email) DO NOTHING`;
  } else await sql`UPDATE mail_jobs SET status = 'done' WHERE id = ${job.id}`;
  return { job, skipped: blocked.size };
}

type Item = { id: string; job_id: string; guest_id: string | null; email: string; name: string; attempts: number };

/**
 * Sends queued items: at most `limit` e-mails within `budgetMs`. Filters by job or celebration when given
 * (the host's page), otherwise every running job (cron). Safe to call concurrently: items are claimed atomically.
 */
export async function processMailJobs({ jobId, weddingId, limit = 10, budgetMs = 20_000 }: { jobId?: string; weddingId?: string; limit?: number; budgetMs?: number } = {}) {
  const t0 = Date.now();
  let sent = 0, failed = 0, processed = 0;
  // Items stuck in "sending" (a crashed request) go back to the queue.
  await sql`UPDATE mail_job_items SET status = 'queued', updated_at = now() WHERE status = 'sending' AND updated_at < now() - interval '10 minutes'`;
  const jobs = (await sql`SELECT * FROM mail_jobs WHERE status = 'running'
    AND (${jobId ?? null}::uuid IS NULL OR id = ${jobId ?? null}::uuid) AND (${weddingId ?? null}::uuid IS NULL OR wedding_id = ${weddingId ?? null}::uuid)
    ORDER BY created_at LIMIT 25`) as Job[];
  const ready = new Map<string, boolean>();
  for (const job of jobs) {
    if (processed >= limit || Date.now() - t0 > budgetMs) break;
    const pause = (note: string) => sql`UPDATE mail_jobs SET status = 'paused', note = ${note}, updated_at = now() WHERE id = ${job.id}`;
    const [w] = (await sql`SELECT * FROM weddings WHERE id = ${job.wedding_id}`) as Wedding[];
    if (!w || !canSendInvites(w)) { await pause("The celebration isn’t online, so sending is paused."); continue; }
    const rk = `${job.created_by}:${job.sender}`;
    if (!ready.has(rk)) ready.set(rk, await senderReady(job.created_by, job.sender));
    if (!ready.get(rk)) { await pause(job.sender === "festivelle" ? "Festivelle e-mail isn’t available right now." : `Your ${job.sender === "gmail" ? "Gmail" : "Outlook"} isn’t connected any more — reconnect it, then resume.`); continue; }
    const left = DAILY_CAP[job.sender] - (await sentToday(job.created_by, job.sender, w.owner_id));
    if (left <= 0) {
      await sql`UPDATE mail_jobs SET note = 'daily_cap', updated_at = now() WHERE id = ${job.id}`;
      continue;
    }
    const n = Math.min(limit - processed, left);
    const items = (await sql`UPDATE mail_job_items SET status = 'sending', attempts = attempts + 1, updated_at = now()
      WHERE id IN (SELECT id FROM mail_job_items WHERE job_id = ${job.id} AND status = 'queued' ORDER BY created_at LIMIT ${n} FOR UPDATE SKIP LOCKED)
        AND status = 'queued'
      RETURNING id, job_id, guest_id, email, name, attempts`) as Item[];
    if (items.length && job.note) await sql`UPDATE mail_jobs SET note = NULL WHERE id = ${job.id}`;
    const blocked = await blockedEmails(job.workspace_id, items.map((i) => i.email));
    for (const it of items) {
      if (Date.now() - t0 > budgetMs) {
        await sql`UPDATE mail_job_items SET status = 'queued', attempts = attempts - 1, updated_at = now() WHERE id = ${it.id}`;
        continue;
      }
      processed++;
      if (blocked.has(it.email)) { await sql`UPDATE mail_job_items SET status = 'skipped', error = 'Unsubscribed', updated_at = now() WHERE id = ${it.id}`; continue; }
      const [g] = it.guest_id ? ((await sql`SELECT token FROM guests WHERE id = ${it.guest_id}`) as { token: string | null }[]) : [];
      if (!g?.token) { await sql`UPDATE mail_job_items SET status = 'skipped', error = 'No longer on the guest list', updated_at = now() WHERE id = ${it.id}`; continue; }
      try {
        const { subject, html } = await renderFor(job, w, { name: it.name, email: it.email, token: g.token });
        await sendVia(job.sender, job.created_by, it.email, subject, html, it.name);
        sent++;
        await sql.transaction([
          sql`UPDATE mail_job_items SET status = 'sent', sent_at = now(), error = NULL, updated_at = now() WHERE id = ${it.id}`,
          // Same bookkeeping as /api/weddings/[id]/send: invited, unless they already replied.
          sql`UPDATE guests SET status = CASE WHEN status IN ('attending','declined') THEN status ELSE 'sent' END, sent_at = now() WHERE id = ${it.guest_id}`,
        ]);
      } catch (e) {
        failed++;
        const final = it.attempts >= MAX_ATTEMPTS;
        await sql`UPDATE mail_job_items SET status = ${final ? "failed" : "queued"}, error = ${(e as Error).message.slice(0, 200)}, updated_at = now() WHERE id = ${it.id}`;
      }
    }
    const [{ open }] = (await sql`SELECT count(*)::int AS open FROM mail_job_items WHERE job_id = ${job.id} AND status IN ('queued','sending')`) as { open: number }[];
    await sql`UPDATE mail_jobs SET status = CASE WHEN ${open} = 0 THEN 'done' ELSE status END, note = CASE WHEN ${open} = 0 THEN NULL ELSE note END, updated_at = now() WHERE id = ${job.id}`;
  }
  return { sent, failed, processed, jobs: jobs.length };
}

export async function jobProgress(weddingId: string) {
  return (await sql`
    SELECT j.id, j.sender, j.subject, j.status, j.note, j.total, j.created_at,
      count(*) FILTER (WHERE i.status = 'sent')::int AS sent,
      count(*) FILTER (WHERE i.status = 'failed')::int AS failed,
      count(*) FILTER (WHERE i.status = 'skipped')::int AS skipped,
      count(*) FILTER (WHERE i.status IN ('queued','sending'))::int AS queued
    FROM mail_jobs j LEFT JOIN mail_job_items i ON i.job_id = j.id
    WHERE j.wedding_id = ${weddingId} GROUP BY j.id ORDER BY j.created_at DESC LIMIT 10`) as {
    id: string; sender: Sender; subject: string; status: Job["status"]; note: string | null; total: number; created_at: string; sent: number; failed: number; skipped: number; queued: number;
  }[];
}
