import { sql } from "@/lib/db";
import { verifyLink } from "@/lib/lifecycle";
import { allowAll, clientIp, tooMany } from "@/lib/ratelimit";

// Unsubscribe link in hosts' mass invitations (?w=workspace&e=email&t=HMAC). GET shows a confirm button (mail
// scanners prefetch links, so a GET never changes anything); POST records it: the address is never e-mailed by
// that workspace again (mail_unsubscribes + the contact's unsubscribed_at).

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const page = (title: string, text: string, form = "") =>
  new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f8efe7;font-family:Georgia,serif;color:#3b2228;padding:24px">
<main style="max-width:460px;text-align:center"><h1 style="font-weight:400;font-size:28px;color:#7a1f35;margin:0 0 12px">${title}</h1><p style="font-size:16px;line-height:1.55">${text}</p>${form}</main></body></html>`,
  { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });

async function check(req: Request) {
  const u = new URL(req.url);
  const ws = u.searchParams.get("w") ?? "", email = (u.searchParams.get("e") ?? "").trim().toLowerCase(), t = u.searchParams.get("t") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(ws) || !email || email.length > 200) return null;
  return (await verifyLink(`inv-unsub:${ws}:${email}`, t)) ? { ws, email } : null;
}

export async function GET(req: Request) {
  const v = await check(req);
  if (!v) return page("Link not valid", "This unsubscribe link isn’t valid. Ссылка недействительна.");
  return page("Unsubscribe? · Отписаться?",
    `Stop invitation e-mails from these hosts to <b>${esc(v.email)}</b>.<br><span style="color:#8a6a5e">Больше не получать приглашения от этих хозяев на этот адрес.</span>`,
    `<form method="post"><button style="margin-top:20px;padding:14px 32px;border:0;border-radius:999px;background:#7a1f35;color:#fff;font-size:15px;cursor:pointer">Unsubscribe · Отписаться</button></form>`);
}

export async function POST(req: Request) {
  if (!(await allowAll([[`inv-unsub:${clientIp(req)}`, 30, 3600]]))) return tooMany();
  const v = await check(req);
  if (!v) return page("Link not valid", "This unsubscribe link isn’t valid. Ссылка недействительна.");
  await sql`INSERT INTO mail_unsubscribes (workspace_id, email) VALUES (${v.ws}, ${v.email}) ON CONFLICT DO NOTHING`;
  await sql`UPDATE contacts SET unsubscribed_at = COALESCE(unsubscribed_at, now()), updated_at = now() WHERE workspace_id = ${v.ws} AND lower(email) = ${v.email}`;
  // Anything still queued for this address in that workspace is dropped.
  await sql`UPDATE mail_job_items i SET status = 'skipped', error = 'Unsubscribed', updated_at = now() FROM mail_jobs j
    WHERE j.id = i.job_id AND j.workspace_id = ${v.ws} AND i.email = ${v.email} AND i.status = 'queued'`;
  return page("You’re unsubscribed · Вы отписались", "These hosts won’t send you invitation e-mails any more. Эти хозяева больше не будут присылать вам приглашения.");
}
