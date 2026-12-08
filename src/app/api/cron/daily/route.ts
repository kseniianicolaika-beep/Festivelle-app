import { createHash, timingSafeEqual } from "node:crypto";
import { sql } from "@/lib/db";
import { runLifecycle } from "@/lib/lifecycle";
import { syncDue } from "@/lib/important-dates";
import { deleteObject } from "@/lib/storage";
import { runSlackDaily } from "@/lib/slack/handlers";
import { processMailJobs } from "@/lib/mass-mail";

// Guests' personal data (guest list, RSVP replies incl. dietary needs, guest photos) is deleted 12 months after a
// celebration's site went offline. Hosts' own designs and accounts are kept until they delete them.
const GUEST_DATA_MONTHS = 12;

export const maxDuration = 60;

const digest = (s: string) => createHash("sha256").update(s).digest();

// Vercel Cron (vercel.json) calls this once a day with `Authorization: Bearer $CRON_SECRET` (a sensitive env
// var in the Vercel project). Nothing else is accepted — without CRON_SECRET the job simply doesn't run.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const given = req.headers.get("authorization") ?? "";
  if (!secret || !timingSafeEqual(digest(given), digest(`Bearer ${secret}`))) return new Response("Unauthorized", { status: 401 });
  const dry = new URL(req.url).searchParams.get("dry") === "1";
  if (!dry) await housekeeping().catch((e) => console.error("cron housekeeping", (e as Error).message.slice(0, 200)));
  const t0 = Date.now();
  // Connected calendars and iCal links are re-read (bounded: max 25 users, no new user after 15 s) before "Coming up" reminders go out.
  const calendars = dry ? null : await syncDue().catch((e) => (console.error("cron calendars", (e as Error).message.slice(0, 200)), null));
  const out = { ...(await runLifecycle({ dry })), calendars };
  // Festivelle for Slack: birthdays / work anniversaries today, and a heads-up 3 days before.
  const slack = dry ? null : await runSlackDaily().catch((e) => { console.error("cron slack", (e as Error).message.slice(0, 200)); return null; });
  // Mass invitations still queued (big lists, or the host closed the page, or yesterday's daily cap) continue
  // here with whatever time is left (Hobby cron runs once a day; the host's open page also sends batches).
  const mail = dry ? null : await processMailJobs({ limit: 400, budgetMs: Math.max(0, 50_000 - (Date.now() - t0)) }).catch((e) => { console.error("cron mail jobs", (e as Error).message.slice(0, 200)); return null; });
  console.log("cron daily", dry ? "dry" : "run", JSON.stringify(out).slice(0, 500), slack ? JSON.stringify(slack) : "", mail ? JSON.stringify(mail) : "");
  return Response.json({ ...out, slack, mail });
}

// Old rate-limit windows go; promo uses reserved by checkouts that were never paid (1 day+) are released.
async function housekeeping() {
  await sql`DELETE FROM rate_limits WHERE window_start < now() - interval '2 days'`;
  await sql`WITH stale AS (
      UPDATE orders SET promo_claimed = false
      WHERE promo_claimed AND status IN ('pending','failed') AND created_at < now() - interval '1 day'
      RETURNING promo_code)
    UPDATE promos p SET uses = GREATEST(p.uses - s.n, 0)
    FROM (SELECT promo_code, count(*)::int AS n FROM stale GROUP BY promo_code) s WHERE p.code = s.promo_code`;
  await purgeGuestData();
}

async function purgeGuestData() {
  const old = (await sql`SELECT id FROM weddings WHERE expires_at IS NOT NULL
    AND expires_at < now() - make_interval(months => ${GUEST_DATA_MONTHS}) LIMIT 50`) as { id: string }[];
  for (const { id } of old) {
    const photos = (await sql`SELECT key FROM guest_photos WHERE wedding_id = ${id}`) as { key: string }[];
    for (const p of photos) await deleteObject(p.key).catch(() => {});
    await sql.transaction([
      sql`DELETE FROM guest_photos WHERE wedding_id = ${id}`,
      sql`DELETE FROM mail_jobs WHERE wedding_id = ${id}`,
      sql`DELETE FROM rsvps WHERE wedding_id = ${id}`,
      sql`DELETE FROM guests WHERE wedding_id = ${id}`,
      sql`DELETE FROM consents WHERE wedding_id = ${id} AND kind = 'rsvp'`,
    ]);
  }
  if (old.length) console.log("guest data purged for", old.length, "celebrations");
}
