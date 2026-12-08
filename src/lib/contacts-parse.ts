// Contact file parsing (CSV with column mapping, vCard 2.1/3.0/4.0) and cleaning. Pure: no server imports,
// so the Contacts page parses files in the browser (mapping preview) and the API re-cleans every row.

export const CONTACT_FIELDS = ["name", "first_name", "last_name", "email", "phone", "groups", "birthday", "anniversary", "notes"] as const;
export type ContactField = (typeof CONTACT_FIELDS)[number];
export const MAX_IMPORT_ROWS = 5000;

export type ContactInput = {
  name: string;
  email: string | null;
  phone: string | null;
  groups: string[];
  birthday: string | null; // yyyy-mm-dd; year 1904 = year unknown
  anniversary: string | null;
  notes: string | null;
};

/** Year stored when a birthday has no year (1904 is a leap year, so 29 February survives). */
export const NO_YEAR = 1904;

const EMAIL = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;

/** Detects "," vs ";" (Excel in many locales) vs tab from the header line, ignoring quoted text. */
export function detectDelimiter(text: string): "," | ";" | "\t" {
  const line = text.replace(/^﻿/, "").split(/\r?\n/, 1)[0] ?? "";
  const plain = line.replace(/"[^"]*"/g, "");
  const n = (c: string) => plain.split(c).length - 1;
  const counts = ([",", ";", "\t"] as const).map((c) => [c, n(c)] as const).sort((a, b) => b[1] - a[1]);
  return counts[0][1] > 0 ? counts[0][0] : ",";
}

/** RFC-4180 CSV with one delimiter; quoted fields may hold delimiters, quotes ("") and newlines. Strips a UTF-8 BOM. */
export function parseCsvRows(input: string, delimiter?: "," | ";" | "\t"): string[][] {
  const text = input.replace(/^﻿/, "");
  const d = delimiter ?? detectDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"' && cell.trim() === "") { q = true; cell = ""; }
    else if (c === d) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim())) rows.push(row);
  return rows.map((r) => r.map((x) => x.trim()));
}

// Header names people actually have in exports (Google, Outlook, Apple, Excel; English and Russian).
const ALIASES: Record<ContactField, RegExp> = {
  name: /^(name|full ?name|display ?name|contact|guest|имя и фамилия|фио|полное имя|контакт|гость)$/i,
  first_name: /^(first ?name|given ?name|имя)$/i,
  last_name: /^(last ?name|surname|family ?name|фамилия)$/i,
  email: /^(e-?mail( ?address)?( ?1)?( ?- ?value)?|primary email|почта|эл\.? ?почта|электронная почта|e-?mail адрес)$/i,
  phone: /^(phone( ?number)?( ?1)?( ?- ?value)?|mobile( ?phone)?|tel|telephone|whatsapp|телефон|мобильный|моб\.? ?телефон)$/i,
  groups: /^(groups?|group membership|labels?|tags?|category|categories|группа|группы|метки|теги)$/i,
  birthday: /^(birthday|birth ?date|date of birth|dob|день рождения|дата рождения)$/i,
  anniversary: /^(anniversary|wedding anniversary|годовщина|годовщина свадьбы)$/i,
  notes: /^(notes?|comment|comments|remarks|заметки|примечание|комментарий)$/i,
};

/** Best-guess mapping of each column index to a contact field (or null = ignore). */
export function guessMapping(header: string[]): (ContactField | null)[] {
  const used = new Set<ContactField>();
  return header.map((h) => {
    const k = h.trim().replace(/^﻿/, "").replace(/[_]+/g, " ");
    const f = CONTACT_FIELDS.find((f) => !used.has(f) && ALIASES[f].test(k)) ?? null;
    if (f) used.add(f);
    return f;
  });
}

/** True when the first row looks like a header (no e-mail address in it and at least one known column). */
export function hasHeader(rows: string[][]): boolean {
  const first = rows[0] ?? [];
  return !first.some((c) => EMAIL.test(c)) && guessMapping(first).some(Boolean);
}

const MONTHS: Record<string, number> = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };

function ymd(y: number, m: number, d: number): string | null {
  if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31 && y >= 1000 && y <= 2200)) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCMonth() !== m - 1) return null; // 31 April etc.
  return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** Accepts 1990-03-15, 19900315, --0315 / --03-15 (no year), 15.03.1990, 15/03/1990, 15 Mar 1990, 03/15/1990 (US when day > 12). */
export function parseDate(raw: string | null | undefined): string | null {
  const s = String(raw ?? "").trim();
  if (!s) return null;
  let m: RegExpMatchArray | null;
  if ((m = s.match(/^(\d{4})-?(\d{2})-?(\d{2})(?:[T ].*)?$/))) return ymd(+m[1], +m[2], +m[3]);
  if ((m = s.match(/^--(\d{2})-?(\d{2})$/))) return ymd(NO_YEAR, +m[1], +m[2]);
  if ((m = s.match(/^(\d{1,2})[./-](\d{1,2})(?:[./-](\d{2,4}))?$/))) {
    let a = +m[1], b = +m[2];
    const y = m[3] ? (m[3].length === 2 ? 1900 + +m[3] + (+m[3] < 30 ? 100 : 0) : +m[3]) : NO_YEAR;
    if (b > 12 && a <= 12) [a, b] = [b, a]; // US month/day
    return ymd(y, b, a);
  }
  if ((m = s.match(/^(\d{1,2})\s+([a-z]{3})[a-z]*\.?,?\s*(\d{4})?$/i)) && MONTHS[m[2].toLowerCase()]) return ymd(m[3] ? +m[3] : NO_YEAR, MONTHS[m[2].toLowerCase()], +m[1]);
  if ((m = s.match(/^([a-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s*(\d{4})?$/i)) && MONTHS[m[1].toLowerCase()]) return ymd(m[3] ? +m[3] : NO_YEAR, MONTHS[m[1].toLowerCase()], +m[2]);
  return null;
}

export const splitGroups = (v: unknown): string[] =>
  (Array.isArray(v) ? v.map(String) : String(v ?? "").split(/[|,;]|:::/))
    .map((g) => g.replace(/^\*\s*/, "").trim().slice(0, 40))
    .filter((g) => g && !/^(myContacts|\* myContacts|starred)$/i.test(g))
    .filter((g, i, a) => a.findIndex((x) => x.toLowerCase() === g.toLowerCase()) === i)
    .slice(0, 20);

/** Validates one contact; null when it has neither a name nor an e-mail. */
export function cleanContact(x: Record<string, unknown>): ContactInput | null {
  const first = String(x.first_name ?? "").trim(), last = String(x.last_name ?? "").trim();
  const emailRaw = String(x.email ?? "").trim().toLowerCase().replace(/^mailto:/, "").slice(0, 200);
  const email = EMAIL.test(emailRaw) ? emailRaw : null;
  const name = (String(x.name ?? "").trim() || [first, last].filter(Boolean).join(" ") || (email ? email.split("@")[0] : "")).replace(/\s+/g, " ").slice(0, 120);
  if (!name) return null;
  const phone = String(x.phone ?? "").replace(/[^\d+]/g, "").slice(0, 20);
  return {
    name,
    email,
    phone: phone.replace(/\D/g, "").length >= 7 ? phone : null,
    groups: splitGroups(x.groups),
    birthday: parseDate(x.birthday as string),
    anniversary: parseDate(x.anniversary as string),
    notes: String(x.notes ?? "").trim().slice(0, 1000) || null,
  };
}

/** Applies a column mapping to CSV rows → contacts (invalid rows dropped). */
export function mapRows(rows: string[][], mapping: (ContactField | null)[]): ContactInput[] {
  return rows.slice(0, MAX_IMPORT_ROWS).map((r) => {
    const o: Record<string, string> = {};
    mapping.forEach((f, i) => { if (f && r[i] != null && r[i] !== "") o[f] = o[f] ? `${o[f]}, ${r[i]}` : r[i]; });
    return cleanContact(o);
  }).filter((c): c is ContactInput => !!c);
}

/** Same e-mail twice in one file → one contact (later rows fill gaps; groups merge). */
export function dedupeContacts(list: ContactInput[]): ContactInput[] {
  const byEmail = new Map<string, ContactInput>();
  const out: ContactInput[] = [];
  for (const c of list) {
    if (!c.email) { out.push(c); continue; }
    const prev = byEmail.get(c.email);
    if (!prev) { byEmail.set(c.email, c); out.push(c); continue; }
    prev.phone ??= c.phone; prev.birthday ??= c.birthday; prev.anniversary ??= c.anniversary; prev.notes ??= c.notes;
    prev.groups = splitGroups([...prev.groups, ...c.groups]);
  }
  return out;
}

// ---- vCard ----

function unescapeV(s: string) {
  return s.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1");
}

function decodeQP(s: string, charset = "utf-8") {
  const bytes: number[] = [];
  const raw = s.replace(/=\r?\n/g, "");
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === "=" && /^[0-9A-F]{2}$/i.test(raw.slice(i + 1, i + 3))) { bytes.push(parseInt(raw.slice(i + 1, i + 3), 16)); i += 2; }
    else bytes.push(raw.charCodeAt(i) & 0xff);
  }
  try { return new TextDecoder(charset).decode(new Uint8Array(bytes)); } catch { return new TextDecoder().decode(new Uint8Array(bytes)); }
}

/** Parses one or many vCards (.vcf from iPhone, Android, Google, Outlook): FN/N, EMAIL, TEL, BDAY, ANNIVERSARY, CATEGORIES, NOTE. */
export function parseVcards(input: string): ContactInput[] {
  // Unfold: RFC 6350 continuation lines start with a space/tab; vCard 2.1 quoted-printable soft breaks end with "=".
  const text = input.replace(/^﻿/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/=\n(?=[^\n])/g, "=\u0000").replace(/\n[ \t]/g, "").replace(/=\u0000/g, "=\n");
  const out: ContactInput[] = [];
  let cur: Record<string, unknown> | null = null;
  for (const line of text.split("\n")) {
    const idx = line.indexOf(":");
    if (idx < 0) continue;
    const left = line.slice(0, idx), value = line.slice(idx + 1);
    const parts = left.split(";");
    const prop = parts[0].replace(/^item\d+\./i, "").toUpperCase();
    const params = parts.slice(1).join(";").toUpperCase();
    if (prop === "BEGIN" && value.trim().toUpperCase() === "VCARD") { cur = {}; continue; }
    if (prop === "END" && value.trim().toUpperCase() === "VCARD") {
      if (cur) { const c = cleanContact(cur); if (c) out.push(c); }
      cur = null;
      if (out.length >= MAX_IMPORT_ROWS) break;
      continue;
    }
    if (!cur) continue;
    const charset = /CHARSET=([\w-]+)/.exec(params)?.[1]?.toLowerCase() ?? "utf-8";
    const v = /QUOTED-PRINTABLE/.test(params) ? decodeQP(value, charset) : value;
    switch (prop) {
      case "FN": cur.name ||= unescapeV(v).trim(); break;
      case "N": {
        const [last = "", first = "", middle = ""] = v.split(";").map(unescapeV);
        cur.first_name ||= [first, middle].filter(Boolean).join(" ").trim();
        cur.last_name ||= last.trim();
        break;
      }
      case "EMAIL": if (!cur.email || /PREF/.test(params)) cur.email = v.trim(); break;
      case "TEL": if (!cur.phone || /CELL|PREF/.test(params)) cur.phone = v.trim().replace(/^tel:/i, ""); break;
      case "BDAY": cur.birthday = v.trim(); break;
      case "ANNIVERSARY": case "X-ANNIVERSARY": case "X-MS-ANNIVERSARY": cur.anniversary ||= v.trim(); break;
      case "CATEGORIES": cur.groups = [...((cur.groups as string[]) ?? []), ...v.split(/(?<!\\),/).map(unescapeV)]; break;
      case "NOTE": cur.notes = unescapeV(v).trim(); break;
    }
  }
  return out;
}

/** "Anna Maria Ivanova" → "Anna". */
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? "";
