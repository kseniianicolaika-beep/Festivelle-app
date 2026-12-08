import { randomUUID } from "node:crypto";
import { sql } from "./db";
import { completeText, aiEnabled } from "./ai";
import { connections, runTool } from "./composio";
import { parseIcs, validDay } from "./ics";
import { safeFetchText } from "./safe-fetch";
import { classifyTitle, isAmbiguous, isDateKind, type DateKind, type DateSource } from "./date-classify";
import { templateById } from "./catalog";
import { buildSuggestions, emptyTaste, nextOccurrence, regionFor, type DateRow, type Taste } from "./recommend";

// Important dates (birthdays, anniversaries, holidays…) for "What's next" — table `important_dates`, one row per
// (user, source, external id). Sources:
//   google / outlook  — the user's own calendars through Composio (next 12 months + the birthdays calendar)
//   ics               — an uploaded .ics file ("file:<uid>") or a secret iCal link ("url:<uid>", re-read daily)
//   contacts          — contacts.birthday / contacts.anniversary, when the contacts table exists
//   celebration       — past celebrations made here (wedding → yearly anniversary, kids' party → next birthday)
//   manual            — added by hand
// Sync status per user lives in `calendar_sync`. Server-only.

export type DateRecord = DateRow & { dismissed: boolean; edited: boolean; next: string | null };
type Candidate = { title: string; person: string | null; kind: DateKind; date: string; yearly: boolean; source: DateSource; externalId: string };
type Raw = { title: string; date: string; allDay: boolean; yearly: boolean; guess?: boolean; externalId: string; birthday?: boolean; categories?: string[] };

export type SourceStatus = { at: string; ok: boolean; n: number; error?: string };
export type SyncState = { user_id: string; country: string | null; lang: string | null; ics_url: string | null; status: Record<string, SourceStatus>; synced_at: string | null; local_at: string | null };

const today = () => new Date().toISOString().slice(0, 10);
const plusDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
export const AI_PER_SYNC = 30; // ambiguous titles sent to the AI per sync, at most (one batched request)
const MAX_PER_SOURCE = 400;

// ── State ───────────────────────────────────────────────────────────────────────────────────────────────────────

export async function syncState(userId: string): Promise<SyncState | null> {
  const r = (await sql`SELECT user_id, country, lang, ics_url, status, synced_at, local_at FROM calendar_sync WHERE user_id = ${userId}`) as SyncState[];
  return r[0] ?? null;
}

/** Remember the user's country / language / email for the daily sync and reminder emails (writes only on change). */
export async function touchSync(u: { userId: string; workspaceId: string; email: string; country?: string | null; lang?: string | null }) {
  await sql`INSERT INTO calendar_sync (user_id, workspace_id, email, country, lang) VALUES (${u.userId}, ${u.workspaceId}, ${u.email.toLowerCase()}, ${u.country ?? null}, ${u.lang ?? null})
    ON CONFLICT (user_id) DO UPDATE SET workspace_id = EXCLUDED.workspace_id, email = EXCLUDED.email,
      country = COALESCE(EXCLUDED.country, calendar_sync.country), lang = COALESCE(EXCLUDED.lang, calendar_sync.lang), updated_at = now()
    WHERE calendar_sync.workspace_id IS DISTINCT FROM EXCLUDED.workspace_id OR calendar_sync.email IS DISTINCT FROM EXCLUDED.email
      OR (EXCLUDED.country IS NOT NULL AND calendar_sync.country IS DISTINCT FROM EXCLUDED.country)
      OR (EXCLUDED.lang IS NOT NULL AND calendar_sync.lang IS DISTINCT FROM EXCLUDED.lang)`;
}

async function setStatus(userId: string, source: string, s: SourceStatus) {
  await sql`UPDATE calendar_sync SET status = status || ${JSON.stringify({ [source]: s })}::jsonb, updated_at = now() WHERE user_id = ${userId}`;
}

// ── Writing ─────────────────────────────────────────────────────────────────────────────────────────────────────

/** Upsert candidates in batches. Hand-edited rows keep their title/kind/person; dismissed rows stay dismissed. */
async function upsert(userId: string, workspaceId: string | null, rows: Candidate[]) {
  for (let i = 0; i < rows.length; i += 200) {
    const b = rows.slice(i, i + 200);
    await sql`INSERT INTO important_dates (workspace_id, user_id, title, person, kind, date, yearly, source, external_id)
      SELECT ${workspaceId}::uuid, ${userId}, t, p, k, d, y, s, e
      FROM unnest(${b.map((r) => r.title)}::text[], ${b.map((r) => r.person)}::text[], ${b.map((r) => r.kind)}::text[], ${b.map((r) => r.date)}::date[],
        ${b.map((r) => r.yearly)}::boolean[], ${b.map((r) => r.source)}::text[], ${b.map((r) => r.externalId)}::text[]) AS x(t, p, k, d, y, s, e)
      ON CONFLICT (user_id, source, external_id) DO UPDATE SET
        date = EXCLUDED.date, yearly = EXCLUDED.yearly, updated_at = now(),
        title = CASE WHEN important_dates.edited THEN important_dates.title ELSE EXCLUDED.title END,
        person = CASE WHEN important_dates.edited THEN important_dates.person ELSE EXCLUDED.person END,
        kind = CASE WHEN important_dates.edited THEN important_dates.kind ELSE EXCLUDED.kind END`;
  }
}

/** After a complete read of a source, rows it no longer has go (events deleted in the calendar). */
async function prune(userId: string, source: DateSource, prefix: string, seen: string[]) {
  await sql`DELETE FROM important_dates WHERE user_id = ${userId} AND source = ${source} AND external_id LIKE ${`${prefix}%`} AND NOT (external_id = ANY(${seen}::text[]))`;
}

// ── Classification ──────────────────────────────────────────────────────────────────────────────────────────────

// A calendar series instance (Google/Outlook) only says "this repeats", not how often: trust it as yearly for
// birthdays and anniversaries only. .ics RRULE:FREQ=YEARLY and birthday calendars are exact.
const yearlyFor = (r: Raw, kind: DateKind) => !!r.birthday || (r.yearly && (!r.guess || kind === "birthday" || kind === "anniversary"));

/** Rules first; ambiguous personal-looking entries go to the AI in one batched call (capped). */
export async function classify(raw: Raw[], source: DateSource, aiBudget = AI_PER_SYNC, asked: Set<string> = new Set()): Promise<{ rows: Candidate[]; ai: number; askedIds: string[] }> {
  const rows: Candidate[] = [];
  const unsure: Raw[] = [];
  for (const r of raw) {
    const c = classifyTitle(r.title, { birthday: r.birthday, categories: r.categories, yearly: r.yearly });
    if (c) rows.push({ title: r.title, person: c.person, kind: c.kind, date: r.date, yearly: yearlyFor(r, c.kind), source, externalId: r.externalId });
    else if (isAmbiguous(r.title, r) && !asked.has(r.externalId)) unsure.push(r); // asked before → the answer was "none"
  }
  const ask = unsure.slice(0, Math.max(0, aiBudget));
  if (ask.length && (await aiEnabled())) {
    try {
      const text = await completeText([
        { role: "system", content: "You sort calendar entry titles for a celebrations app. For each title decide if it is a personal celebration and which kind: birthday, anniversary, wedding, holiday, graduation, baby, housewarming, other (another party or celebration), or none (work, chores, travel, reminders, anything that isn't a celebration). Titles may be in any language. Also give the celebrated person's name if the title names one, else an empty string. Reply with JSON only: {\"items\":[{\"i\":0,\"kind\":\"birthday\",\"person\":\"Anna\"}]}" },
        { role: "user", content: JSON.stringify(ask.map((r, i) => ({ i, title: r.title }))) },
      ], { json: true, temperature: 0, maxTokens: 1200 });
      const parsed = text ? JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) : null;
      for (const it of (parsed?.items ?? []) as { i: number; kind: string; person?: string }[]) {
        const r = ask[it.i];
        if (!r || !isDateKind(it.kind)) continue; // "none" and anything unknown are dropped
        const person = typeof it.person === "string" && it.person.trim() ? it.person.trim().slice(0, 60) : null;
        rows.push({ title: r.title, person, kind: it.kind, date: r.date, yearly: yearlyFor(r, it.kind), source, externalId: r.externalId });
      }
    } catch (e) {
      console.warn("important-dates ai", (e as Error).message.slice(0, 160));
    }
  }
  return { rows, ai: ask.length, askedIds: ask.map((r) => r.externalId) };
}

// ── Sources ─────────────────────────────────────────────────────────────────────────────────────────────────────

/** Find the first array of event-like objects anywhere near the top of a Composio payload. */
function findEvents(data: unknown, depth = 0): Record<string, unknown>[] {
  if (!data || typeof data !== "object" || depth > 3) return [];
  if (Array.isArray(data)) return data.filter((x) => x && typeof x === "object") as Record<string, unknown>[];
  const o = data as Record<string, unknown>;
  for (const k of ["items", "value", "events", "calendars", "data", "response_data"]) {
    if (Array.isArray(o[k])) return findEvents(o[k], depth + 1);
  }
  for (const v of Object.values(o)) { const r = findEvents(v, depth + 1); if (r.length) return r; }
  return [];
}
function findToken(data: unknown, depth = 0): string | null {
  if (!data || typeof data !== "object" || depth > 3) return null;
  const o = data as Record<string, unknown>;
  for (const k of ["nextPageToken", "next_page_token"]) if (typeof o[k] === "string" && o[k]) return o[k] as string;
  for (const v of Object.values(o)) if (v && typeof v === "object" && !Array.isArray(v)) { const t = findToken(v, depth + 1); if (t) return t; }
  return null;
}
const dayOf = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null);

/** Keep the earliest instance of each series (a yearly birthday shows up once in 12 months anyway). */
function dedupe(raw: Raw[]) {
  const m = new Map<string, Raw>();
  for (const r of raw) { const x = m.get(r.externalId); if (!x || r.date < x.date) m.set(r.externalId, r); }
  return [...m.values()].slice(0, MAX_PER_SOURCE);
}

export const GOOGLE_BIRTHDAYS = "addressbook#contacts@group.v.calendar.google.com";

/** Google Calendar (primary + the Birthdays calendar) for the next 12 months, recurring events expanded. */
async function readGoogle(userId: string): Promise<{ raw: Raw[]; complete: boolean }> {
  const raw: Raw[] = [];
  let complete = true;
  const timeMin = `${today()}T00:00:00Z`, timeMax = `${plusDays(366)}T00:00:00Z`;
  for (const calendarId of ["primary", GOOGLE_BIRTHDAYS]) {
    let pageToken: string | null = null;
    for (let page = 0; page < 4; page++) {
      let data: Record<string, unknown>;
      try {
        data = await runTool(userId, "GOOGLECALENDAR_EVENTS_LIST", { calendarId, timeMin, timeMax, singleEvents: true, orderBy: "startTime", maxResults: 250, ...(pageToken ? { pageToken } : {}) });
      } catch (e) {
        if (calendarId === "primary") throw e; // the Birthdays calendar may simply not be in the user's list
        break;
      }
      for (const ev of findEvents(data)) {
        if (ev.status === "cancelled") continue;
        const start = (ev.start ?? {}) as { date?: string; dateTime?: string };
        const date = dayOf(start.date) ?? dayOf(start.dateTime);
        const title = String(ev.summary ?? "").trim();
        if (!date || !title) continue;
        const birthday = calendarId === GOOGLE_BIRTHDAYS || ev.eventType === "birthday";
        const series = typeof ev.recurringEventId === "string" ? ev.recurringEventId : null;
        raw.push({ title: title.slice(0, 200), date, allDay: !!start.date, yearly: birthday || !!series, guess: !birthday, externalId: `${calendarId === "primary" ? "p" : "b"}:${series ?? String(ev.id ?? `${date}:${title}`)}`, birthday });
      }
      pageToken = findToken(data);
      if (!pageToken) break;
      if (page === 3) complete = false;
    }
  }
  return { raw: dedupe(raw), complete };
}

/** Outlook calendar view (default calendar + a "Birthdays" calendar if there is one) for the next 12 months. */
async function readOutlook(userId: string, tz: string): Promise<{ raw: Raw[]; complete: boolean }> {
  const raw: Raw[] = [];
  let complete = true;
  const calendars: { id: string | null; birthday: boolean }[] = [{ id: null, birthday: false }];
  try {
    const list = findEvents(await runTool(userId, "OUTLOOK_LIST_CALENDARS", {}));
    const b = list.find((c) => /birthday|дни рождения|день рождения/i.test(String(c.name ?? "")));
    if (b?.id) calendars.push({ id: String(b.id), birthday: true });
  } catch { /* the default calendar is enough */ }
  for (const cal of calendars) {
    let pageToken: string | null = null;
    for (let page = 0; page < 4; page++) {
      let data: Record<string, unknown>;
      try {
        data = await runTool(userId, "OUTLOOK_GET_CALENDAR_VIEW", { start_datetime: `${today()}T00:00:00Z`, end_datetime: `${plusDays(366)}T00:00:00Z`, top: 250, timezone: tz, ...(cal.id ? { calendar_id: cal.id } : {}), ...(pageToken ? { page_token: pageToken } : {}) });
      } catch (e) {
        if (!cal.id) throw e;
        break;
      }
      for (const ev of findEvents(data)) {
        if (ev.isCancelled === true) continue;
        const start = (ev.start ?? {}) as { dateTime?: string };
        const date = dayOf(start.dateTime);
        const title = String(ev.subject ?? "").trim();
        if (!date || !title) continue;
        const series = typeof ev.seriesMasterId === "string" && ev.seriesMasterId ? ev.seriesMasterId : null;
        const categories = Array.isArray(ev.categories) ? ev.categories.map(String) : [];
        raw.push({ title: title.slice(0, 200), date, allDay: ev.isAllDay === true, yearly: cal.birthday || !!series, guess: !cal.birthday, externalId: `${cal.id ? "b" : "d"}:${series ?? String(ev.id ?? `${date}:${title}`)}`, birthday: cal.birthday, categories });
      }
      pageToken = findToken(data);
      if (!pageToken) break;
      if (page === 3) complete = false;
    }
  }
  return { raw: dedupe(raw), complete };
}

/** .ics text → raw entries in the next 12 months (yearly ones by their next occurrence). */
export function icsToRaw(text: string, prefix: "file:" | "url:"): Raw[] {
  const t = today(), end = plusDays(366);
  const raw: Raw[] = [];
  for (const ev of parseIcs(text, t)) {
    if (!ev.summary) continue;
    const next = nextOccurrence(ev.date, ev.yearly, t);
    if (!next || next > end) continue;
    // Yearly entries keep their original date (a birth year can matter); one-offs their own date.
    raw.push({ title: ev.summary, date: ev.yearly ? ev.date : next, allDay: ev.allDay, yearly: ev.yearly, externalId: `${prefix}${ev.uid}`, categories: ev.categories });
  }
  return dedupe(raw);
}

const TZ: Record<string, string> = { IN: "Asia/Kolkata", RU: "Europe/Moscow" };

type AiBudget = { left: number; asked: Set<string> };
const newBudget = async (userId: string): Promise<AiBudget> => {
  const r = (await sql`SELECT ai_asked FROM calendar_sync WHERE user_id = ${userId}`.catch(() => [])) as { ai_asked: string[] | null }[];
  return { left: AI_PER_SYNC, asked: new Set(r[0]?.ai_asked ?? []) };
};

async function runSource(userId: string, workspaceId: string | null, source: DateSource, prefix: string, read: () => Promise<{ raw: Raw[]; complete: boolean }>, ai: AiBudget) {
  try {
    const { raw, complete } = await read();
    const { rows, ai: used, askedIds } = await classify(raw, source, ai.left, ai.asked);
    ai.left -= used;
    // Entries the AI has already seen aren't sent again (keeps the last 1000 per user).
    if (askedIds.length) await sql`UPDATE calendar_sync SET ai_asked = (array_cat(${askedIds}::text[], ai_asked))[1:1000] WHERE user_id = ${userId}`;
    await upsert(userId, workspaceId, rows);
    if (complete) await prune(userId, source, prefix, rows.map((r) => r.externalId));
    await setStatus(userId, prefix === "url:" ? "ics_url" : source, { at: new Date().toISOString(), ok: true, n: rows.length });
    return rows.length;
  } catch (e) {
    const msg = (e as Error).message.slice(0, 160);
    console.warn("important-dates sync", source, msg);
    await setStatus(userId, prefix === "url:" ? "ics_url" : source, { at: new Date().toISOString(), ok: false, n: 0, error: msg });
    return 0;
  }
}

/** Import an uploaded .ics file (additive: nothing is pruned). */
export async function importIcsFile(userId: string, workspaceId: string, text: string) {
  const raw = icsToRaw(text, "file:");
  const { rows } = await classify(raw, "ics");
  await upsert(userId, workspaceId, rows);
  await setStatus(userId, "ics_file", { at: new Date().toISOString(), ok: true, n: rows.length });
  return { found: raw.length, saved: rows.length };
}

/** Read the user's secret iCal link now. */
export async function syncIcsUrl(userId: string, workspaceId: string | null, url: string, ai?: AiBudget) {
  return runSource(userId, workspaceId, "ics", "url:", async () => ({ raw: icsToRaw(await safeFetchText(url), "url:"), complete: true }), ai ?? (await newBudget(userId)));
}

/** DB-only sources: past celebrations and contacts. Cheap; run on page views (twice a day at most) and in every sync. */
export async function syncLocal(userId: string) {
  const rows: Candidate[] = [];
  // Past celebrations in the user's personal workspaces.
  const cel = (await sql`
    SELECT w.id, w.profile->>'occasion' AS occasion, w.profile->>'date' AS date, w.profile->>'partner1' AS p1, w.profile->>'partner2' AS p2,
      NULLIF(w.profile->>'age', '') AS age, ws.id AS workspace_id
    FROM weddings w JOIN workspaces ws ON ws.id = w.workspace_id AND ws.kind = 'personal'
    JOIN members m ON m.workspace_id = w.workspace_id AND m.user_id = ${userId} AND m.role = 'owner'
    WHERE (w.profile->>'date') ~ '^\\d{4}-\\d{2}-\\d{2}$' AND (w.profile->>'date')::date < current_date
    ORDER BY w.updated_at DESC LIMIT 200`) as { id: string; occasion: string | null; date: string; p1: string | null; p2: string | null; age: string | null; workspace_id: string }[];
  const back = (date: string, years: number) => `${Number(date.slice(0, 4)) - years}${date.slice(4)}`;
  for (const c of cel) {
    if (!validDay(c.date)) continue;
    const occ = c.occasion ?? "wedding";
    const age = Number(c.age) > 0 && Number(c.age) < 120 ? Math.floor(Number(c.age)) : null;
    const names = [c.p1, c.p2].filter(Boolean).join(" & ") || null;
    if (occ === "wedding") rows.push({ title: names ? `${names} — wedding anniversary` : "Wedding anniversary", person: names, kind: "anniversary", date: c.date, yearly: true, source: "celebration", externalId: c.id });
    else if (occ === "anniversary") rows.push({ title: names ? `${names} — anniversary` : "Anniversary", person: names, kind: "anniversary", date: age ? back(c.date, age) : c.date, yearly: true, source: "celebration", externalId: c.id });
    else if (occ === "kids" || occ === "birthday") rows.push({ title: c.p1 ? `${c.p1}'s birthday` : "Birthday", person: c.p1, kind: "birthday", date: age ? back(c.date, age) : c.date, yearly: true, source: "celebration", externalId: c.id });
  }
  // contacts.birthday / anniversary — the contacts table is built separately; use it only if it's there.
  let contactsRead = false;
  try {
    const has = (await sql`SELECT to_regclass('public.contacts') IS NOT NULL AS ok`) as { ok: boolean }[];
    if (has[0]?.ok) rows.push(...(await contactDates(userId)));
    contactsRead = true;
  } catch (e) {
    console.warn("important-dates contacts", (e as Error).message.slice(0, 160));
  }
  const ws = cel[0]?.workspace_id ?? null;
  await upsert(userId, ws, rows);
  await prune(userId, "celebration", "", rows.filter((r) => r.source === "celebration").map((r) => r.externalId));
  if (contactsRead) await prune(userId, "contacts", "", rows.filter((r) => r.source === "contacts").map((r) => r.externalId));
  await sql`UPDATE calendar_sync SET local_at = now() WHERE user_id = ${userId}`;
  return rows.length;
}

/** Reads contacts with whatever columns exist (name / first_name+last_name, user_id or workspace_id, birthday, anniversary). */
async function contactDates(userId: string): Promise<Candidate[]> {
  const cols = new Set(((await sql`SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'contacts'`) as { column_name: string }[]).map((c) => c.column_name));
  const dateCols = ["birthday", "anniversary"].filter((c) => cols.has(c));
  if (!dateCols.length || !cols.has("id")) return [];
  const name = cols.has("name") ? "name" : cols.has("full_name") ? "full_name" : cols.has("first_name") ? (cols.has("last_name") ? "concat_ws(' ', first_name, last_name)" : "first_name") : cols.has("email") ? "email" : "''";
  const scope = cols.has("user_id") ? "c.user_id = $1" : cols.has("workspace_id") ? "c.workspace_id IN (SELECT workspace_id FROM members WHERE user_id = $1)" : null;
  if (!scope) return [];
  // Identifiers come from the whitelist above, never from input.
  const sel = dateCols.map((c) => `c.${c}::text AS ${c}`).join(", ");
  const list = (await sql.query(`SELECT c.id::text AS id, ${name.replace(/(first_name|last_name|full_name|name|email)/g, "c.$1")} AS name, ${sel} FROM contacts c WHERE ${scope} LIMIT 2000`, [userId])) as Record<string, string | null>[];
  const out: Candidate[] = [];
  for (const c of list) {
    const who = (c.name ?? "").trim().slice(0, 80) || null;
    for (const col of dateCols) {
      const d = (c[col] ?? "").slice(0, 10);
      if (!validDay(d)) continue;
      const kind: DateKind = col === "birthday" ? "birthday" : "anniversary";
      out.push({ title: who ? (kind === "birthday" ? `${who}'s birthday` : `${who} — anniversary`) : kind === "birthday" ? "Birthday" : "Anniversary", person: who, kind, date: d, yearly: true, source: "contacts", externalId: `${c.id}:${col}` });
    }
  }
  return out;
}

/** Everything for one user: local sources, Google/Outlook through Composio when connected, and the iCal link. */
export async function syncAll(userId: string, opts: { workspaceId?: string | null } = {}) {
  const st = await syncState(userId);
  const ws = opts.workspaceId ?? null;
  const ai = await newBudget(userId);
  const out: Record<string, number> = { local: await syncLocal(userId).catch(() => 0) };
  const conns = await connections(userId);
  if (conns.some((c) => c.toolkit === "googlecalendar")) out.google = await runSource(userId, ws, "google", "", () => readGoogle(userId), ai);
  if (conns.some((c) => c.toolkit === "outlook")) out.outlook = await runSource(userId, ws, "outlook", "", () => readOutlook(userId, TZ[st?.country ?? ""] ?? "UTC"), ai);
  if (st?.ics_url) out.ics = await syncIcsUrl(userId, ws, st.ics_url, ai);
  await sql`UPDATE calendar_sync SET synced_at = now(), connected = ${conns.some((c) => c.toolkit === "googlecalendar" || c.toolkit === "outlook")} WHERE user_id = ${userId}`;
  return out;
}

/** Daily cron: users with a calendar source, not synced for 20 h, within a time budget. */
export async function syncDue({ budgetMs = 15_000, max = 25 } = {}) {
  const started = Date.now();
  const due = (await sql`SELECT user_id, workspace_id FROM calendar_sync
    WHERE (connected OR ics_url IS NOT NULL) AND (synced_at IS NULL OR synced_at < now() - interval '20 hours')
    ORDER BY synced_at NULLS FIRST LIMIT ${max}`) as { user_id: string; workspace_id: string | null }[];
  let n = 0;
  for (const u of due) {
    if (Date.now() - started > budgetMs) break;
    await syncAll(u.user_id, { workspaceId: u.workspace_id }).catch((e) => console.warn("calendar cron", (e as Error).message.slice(0, 160)));
    n++;
  }
  return { synced: n, due: due.length };
}

// ── Reading ─────────────────────────────────────────────────────────────────────────────────────────────────────

export async function listDates(userId: string): Promise<DateRecord[]> {
  const rows = (await sql`SELECT id, title, person, kind, to_char(date, 'YYYY-MM-DD') AS date, yearly, source, dismissed, edited
    FROM important_dates WHERE user_id = ${userId} ORDER BY date LIMIT 2000`) as Omit<DateRecord, "next">[];
  const t = today();
  return rows.map((r) => ({ ...r, next: nextOccurrence(r.date, r.yearly, t) }));
}

/** What the user has made before: occasions, and the styles/cultures of the templates they chose. */
export async function loadTaste(userId: string): Promise<Taste> {
  const rows = (await sql`
    SELECT w.profile->>'occasion' AS occasion,
      (SELECT d.design->>'template' FROM documents d WHERE d.wedding_id = w.id AND d.design ? 'template' LIMIT 1) AS template
    FROM weddings w JOIN members m ON m.workspace_id = w.workspace_id AND m.user_id = ${userId}
    ORDER BY w.updated_at DESC LIMIT 60`) as { occasion: string | null; template: string | null }[];
  const taste = emptyTaste();
  for (const r of rows) {
    const o = r.occasion ?? "wedding";
    taste.occasions[o] = (taste.occasions[o] ?? 0) + 1;
    const t = r.template ? templateById(r.template) : null;
    if (t) {
      for (const s of t.styles) taste.styles[s] = (taste.styles[s] ?? 0) + 1;
      taste.cultures[t.culture] = (taste.cultures[t.culture] ?? 0) + 1;
    }
  }
  return taste;
}

/** "What's next" for a user. */
export async function whatsNext(userId: string, o: { country?: string | null; lang: "en" | "ru"; horizon?: number; limit?: number }) {
  const [dates, taste] = await Promise.all([listDates(userId), loadTaste(userId)]);
  return buildSuggestions({ dates: dates.filter((d) => !d.dismissed), taste, region: regionFor(o.country), today: today(), lang: o.lang, horizon: o.horizon ?? 75, limit: o.limit });
}

// ── Manual edits ────────────────────────────────────────────────────────────────────────────────────────────────

export async function addManual(userId: string, workspaceId: string, d: { title: string; person: string | null; kind: DateKind; date: string; yearly: boolean }) {
  const r = (await sql`INSERT INTO important_dates (workspace_id, user_id, title, person, kind, date, yearly, source, external_id, edited)
    VALUES (${workspaceId}, ${userId}, ${d.title}, ${d.person}, ${d.kind}, ${d.date}, ${d.yearly}, 'manual', ${randomUUID()}, true) RETURNING id`) as { id: string }[];
  return r[0].id;
}

export async function updateDate(userId: string, id: string, p: { title?: string; person?: string | null; kind?: DateKind; date?: string; yearly?: boolean; dismissed?: boolean }) {
  const edits = p.title !== undefined || p.person !== undefined || p.kind !== undefined || p.date !== undefined || p.yearly !== undefined;
  const r = (await sql`UPDATE important_dates SET
      title = COALESCE(${p.title ?? null}, title),
      person = CASE WHEN ${p.person !== undefined} THEN ${p.person ?? null} ELSE person END,
      kind = COALESCE(${p.kind ?? null}, kind),
      date = COALESCE(${p.date ?? null}::date, date),
      yearly = COALESCE(${p.yearly ?? null}::boolean, yearly),
      dismissed = COALESCE(${p.dismissed ?? null}::boolean, dismissed),
      edited = edited OR ${edits}, updated_at = now()
    WHERE id = ${id} AND user_id = ${userId} RETURNING id`) as { id: string }[];
  return r.length > 0;
}

export async function deleteManual(userId: string, id: string) {
  const r = (await sql`DELETE FROM important_dates WHERE id = ${id} AND user_id = ${userId} AND source = 'manual' RETURNING id`) as unknown[];
  return r.length > 0;
}
