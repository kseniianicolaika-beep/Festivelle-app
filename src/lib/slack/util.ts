// Pure helpers for Festivelle for Slack: request signatures, token encryption, OAuth state, text parsing and the
// birthday / work-anniversary calendar. No database or network here, so scripts/check-slack-print.ts can test them.
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const eq = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/**
 * Slack request signing (v0): HMAC-SHA256 of `v0:<timestamp>:<raw body>` with the app's signing secret, compared
 * with the `X-Slack-Signature` header (`v0=<hex>`). Requests older/newer than 5 minutes are refused (replays).
 */
export function verifySlackSignature(opts: { secret: string; raw: string; timestamp: string | null; signature: string | null; now?: number }): boolean {
  const { secret, raw, timestamp, signature } = opts;
  if (!secret || !timestamp || !signature || !/^\d{1,12}$/.test(timestamp)) return false;
  const now = Math.floor((opts.now ?? Date.now()) / 1000);
  if (Math.abs(now - Number(timestamp)) > 60 * 5) return false;
  const exp = "v0=" + createHmac("sha256", secret).update(`v0:${timestamp}:${raw}`).digest("hex");
  return eq(exp, signature);
}

/** For tests: the header Slack would send. */
export const signSlack = (secret: string, timestamp: string, raw: string) => "v0=" + createHmac("sha256", secret).update(`v0:${timestamp}:${raw}`).digest("hex");

// ── Bot tokens are encrypted at rest: AES-256-GCM, key = SHA-256 of slack_token_key ──
const keyOf = (k: string) => createHash("sha256").update(k).digest();

export function encryptToken(plain: string, key: string): string {
  if (!key) throw new Error("slack_token_key is not set");
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", keyOf(key), iv);
  const ct = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return ["v1", iv.toString("base64url"), c.getAuthTag().toString("base64url"), ct.toString("base64url")].join(":");
}

export function decryptToken(box: string, key: string): string {
  const [v, iv, tag, ct] = box.split(":");
  if (v !== "v1" || !iv || !tag || !ct) throw new Error("Unknown token format");
  const d = createDecipheriv("aes-256-gcm", keyOf(key), Buffer.from(iv, "base64url"));
  d.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([d.update(Buffer.from(ct, "base64url")), d.final()]).toString("utf8");
}

// ── OAuth state: binds the install to the Festivelle user + workspace that started it, expires in 10 minutes ──
type State = { u: string; w: string; exp: number; n: string };
const stateMac = (body: string, key: string) => createHmac("sha256", "slack-oauth-state:" + key).update(body).digest("base64url");

export function signState(userId: string, workspaceId: string, key: string, now = Date.now()): string {
  const body = Buffer.from(JSON.stringify({ u: userId, w: workspaceId, exp: now + 10 * 60_000, n: randomBytes(8).toString("hex") } satisfies State)).toString("base64url");
  return `${body}.${stateMac(body, key)}`;
}

export function verifyState(state: string | null, key: string, now = Date.now()): { userId: string; workspaceId: string } | null {
  if (!state || !key) return null;
  const [body, mac] = state.split(".");
  if (!body || !mac || !eq(stateMac(body, key), mac)) return null;
  try {
    const s = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as State;
    if (typeof s.exp !== "number" || s.exp < now || typeof s.u !== "string" || typeof s.w !== "string") return null;
    return { userId: s.u, workspaceId: s.w };
  } catch { return null; }
}

// ── Slash command text ──
/** `card <@U123|anna> farewell` → { userId: "U123", label: "anna", occasion: "farewell" }. Plain names work too. */
export function parseCard(text: string): { userId: string | null; name: string | null; occasion: string } | null {
  const t = text.trim();
  const m = t.match(/^<@([UW][A-Z0-9]{2,})(?:\|([^>]*))?>\s*(.*)$/);
  if (m) return { userId: m[1], name: m[2] || null, occasion: m[3].trim().slice(0, 80) };
  // Unescaped "@anna birthday" (when escaping is off) or just a name.
  const p = t.match(/^@?(\S+)\s*(.*)$/);
  if (!p) return null;
  return { userId: null, name: p[1].slice(0, 80), occasion: p[2].trim().slice(0, 80) };
}

/** Which greeting template fits an occasion word. */
export function templateForOccasion(occasion: string): string {
  const o = occasion.toLowerCase();
  if (/birth|bday|день рожд/.test(o)) return "many-happy-returns";
  if (/baby|born|newborn|малыш/.test(o)) return "welcome-little-one";
  if (/diwali/.test(o)) return "festival-of-lights";
  if (/christmas|xmas|holiday/.test(o)) return "merry-christmas";
  if (/new year|новый год/.test(o)) return "s-novym-godom";
  if (/eid/.test(o)) return "eid-mubarak";
  if (/wedding|engag|anniversary|love/.test(o)) return "love-letter";
  // Farewells, thank-yous, promotions, work anniversaries, get-well-soon…
  return "with-gratitude";
}

// ── People & dates ──
/**
 * Birthday as day + month only (the year is never stored). Accepts "31/12", "31.12", "31-12" (day first),
 * ISO "--12-31" or "1990-12-31" (year dropped). Returns null if empty or invalid.
 */
export function parseBirthday(v: string | null | undefined): { day: number; month: number } | null {
  const s = (v ?? "").trim();
  if (!s) return null;
  let d: number, m: number;
  let x = s.match(/^(?:\d{4}|-)-(\d{1,2})-(\d{1,2})$/);
  if (x) { m = +x[1]; d = +x[2]; }
  else if ((x = s.match(/^(\d{1,2})[./-](\d{1,2})(?:[./-]\d{2,4})?$/))) { d = +x[1]; m = +x[2]; }
  else return null;
  const days = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return m >= 1 && m <= 12 && d >= 1 && d <= days[m - 1] ? { day: d, month: m } : null;
}

/** Work start date as YYYY-MM-DD (also "31/12/2019" / "31.12.2019"). */
export function parseStartDate(v: string | null | undefined): string | null {
  const s = (v ?? "").trim();
  let x = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  let iso = x ? `${x[1]}-${x[2]}-${x[3]}` : null;
  if (!iso && (x = s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/))) iso = `${x[3]}-${x[2].padStart(2, "0")}-${x[1].padStart(2, "0")}`;
  if (!iso) return null;
  const d = new Date(iso + "T00:00:00Z");
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso ? null : iso;
}

const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
/** Does (day, month) fall on this UTC date? 29 February is celebrated on 28 February in other years. */
export function sameDay(day: number, month: number, date: Date): boolean {
  const d = date.getUTCDate(), m = date.getUTCMonth() + 1;
  if (day === 29 && month === 2 && !isLeap(date.getUTCFullYear())) return m === 2 && d === 28;
  return d === day && m === month;
}

export type Person = { id: string; name: string; birthday_day: number | null; birthday_month: number | null; work_start: string | null; celebrate_birthday: boolean };
export type Due = { personId: string; name: string; kind: "birthday" | "work_anniversary"; when: "today" | "soon"; years?: number };

/** What to post today: on-the-day messages and a heads-up `aheadDays` before. Work anniversaries from year 1. */
export function dueOn(people: Person[], today: Date, aheadDays = 3): Due[] {
  const soon = new Date(today.getTime() + aheadDays * 86_400_000);
  const out: Due[] = [];
  for (const p of people) {
    if (p.celebrate_birthday && p.birthday_day && p.birthday_month) {
      if (sameDay(p.birthday_day, p.birthday_month, today)) out.push({ personId: p.id, name: p.name, kind: "birthday", when: "today" });
      else if (sameDay(p.birthday_day, p.birthday_month, soon)) out.push({ personId: p.id, name: p.name, kind: "birthday", when: "soon" });
    }
    if (p.work_start) {
      const s = new Date(String(p.work_start).slice(0, 10) + "T00:00:00Z");
      if (Number.isNaN(s.getTime())) continue;
      for (const [when, d] of [["today", today], ["soon", soon]] as const) {
        const years = d.getUTCFullYear() - s.getUTCFullYear();
        if (years >= 1 && sameDay(s.getUTCDate(), s.getUTCMonth() + 1, d)) { out.push({ personId: p.id, name: p.name, kind: "work_anniversary", when, years }); break; }
      }
    }
  }
  return out;
}

/** Minimal CSV (quotes, commas, CRLF). First row = headers, lower-cased. */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === "," || c === ";") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim())) rows.push(row);
  const [head, ...body] = rows;
  if (!head) return [];
  const keys = head.map((h) => h.trim().toLowerCase().replace(/^﻿/, "").replace(/[\s-]+/g, "_"));
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
}
