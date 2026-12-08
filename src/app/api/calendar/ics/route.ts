import { sql } from "@/lib/db";
import { allow, tooMany } from "@/lib/ratelimit";
import { importIcsFile, syncIcsUrl, syncState } from "@/lib/important-dates";
import { calendarUser } from "@/lib/calendar-route";
import { checkPublicUrl, UnsafeUrlError } from "@/lib/safe-fetch";

export const maxDuration = 60;
const MAX_FILE = 2_000_000;

// .ics fallback for calendars that aren't connected:
//   multipart/form-data with `file` → one-off import of an exported calendar (additive)
//   JSON { url }                    → save the secret iCal link (https/webcal only, public hosts only) and read it now;
//                                     the daily cron re-reads it
export async function POST(req: Request) {
  const c = await calendarUser(req);
  if ("error" in c) return c.error;
  if (!(await allow(`calics:${c.user.id}`, 12, 3600))) return tooMany();
  const type = req.headers.get("content-type") ?? "";
  if (type.startsWith("multipart/form-data")) {
    if (Number(req.headers.get("content-length") ?? 0) > MAX_FILE + 10_000) return Response.json({ error: "That file is too large (2 MB max)." }, { status: 413 });
    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    if (!file || typeof file === "string") return Response.json({ error: "Choose an .ics file." }, { status: 400 });
    if (file.size > MAX_FILE) return Response.json({ error: "That file is too large (2 MB max)." }, { status: 413 });
    const text = await file.text();
    if (!/BEGIN:VCALENDAR/i.test(text.slice(0, 5000))) return Response.json({ error: "That doesn't look like a calendar (.ics) file." }, { status: 400 });
    return Response.json({ ok: true, ...(await importIcsFile(c.user.id, c.workspace.id, text)) });
  }
  const body = (await req.json().catch(() => ({}))) as { url?: unknown };
  let url: URL;
  try {
    url = checkPublicUrl(String(body.url ?? ""));
  } catch (e) {
    return Response.json({ error: e instanceof UnsafeUrlError ? e.message : "That link can't be used." }, { status: 400 });
  }
  await sql`UPDATE calendar_sync SET ics_url = ${url.toString()}, updated_at = now() WHERE user_id = ${c.user.id}`;
  const n = await syncIcsUrl(c.user.id, c.workspace.id, url.toString());
  const state = await syncState(c.user.id);
  const st = state?.status?.ics_url;
  if (st && !st.ok) return Response.json({ ok: false, error: "We saved the link but couldn't read a calendar from it yet. Check that it's the secret iCal address.", state }, { status: 200 });
  return Response.json({ ok: true, saved: n, state });
}

// Forget the iCal link and everything that came from it.
export async function DELETE(req: Request) {
  const c = await calendarUser(req);
  if ("error" in c) return c.error;
  await sql`UPDATE calendar_sync SET ics_url = NULL, status = status - 'ics_url', updated_at = now() WHERE user_id = ${c.user.id}`;
  await sql`DELETE FROM important_dates WHERE user_id = ${c.user.id} AND source = 'ics' AND external_id LIKE 'url:%'`;
  return Response.json({ ok: true });
}
