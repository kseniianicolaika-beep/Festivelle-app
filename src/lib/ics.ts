// Minimal, dependency-free iCalendar (.ics, RFC 5545) reader for "What's next": only what we need to find
// important dates — VEVENT UID, SUMMARY, DTSTART (all-day or timed), RRULE:FREQ=YEARLY and CATEGORIES.
// Pure (no I/O) so it can be checked with scripts/test-calendar.ts. Everything else in the file is ignored.

export type IcsEvent = {
  uid: string;
  summary: string;
  date: string; // YYYY-MM-DD of DTSTART (local date for floating/TZID times, UTC date for "Z" times)
  allDay: boolean;
  yearly: boolean; // RRULE FREQ=YEARLY that hasn't ended
  categories: string[];
};

export const ICS_MAX_EVENTS = 5000;

const unescapeText = (s: string) =>
  s.replace(/\\([\\;,nN])/g, (_, c: string) => (c === "n" || c === "N" ? " " : c)).replace(/\s+/g, " ").trim();

/** Split `NAME;PARAM=a;PARAM2="x:y":value` into name, params and value (colons inside quotes don't count). */
function splitLine(line: string): { name: string; params: Record<string, string>; value: string } | null {
  let quoted = false;
  let colon = -1;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') quoted = !quoted;
    else if (c === ":" && !quoted) { colon = i; break; }
  }
  if (colon < 0) return null;
  const [name, ...ps] = line.slice(0, colon).split(";");
  const params: Record<string, string> = {};
  for (const p of ps) {
    const eq = p.indexOf("=");
    if (eq > 0) params[p.slice(0, eq).toUpperCase()] = p.slice(eq + 1).replace(/^"|"$/g, "");
  }
  return { name: name.toUpperCase(), params, value: line.slice(colon + 1) };
}

const isoDay = (d: string) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
export const validDay = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return false;
  const [y, mo, d] = [+m[1], +m[2], +m[3]];
  return y >= 1800 && y <= 2200 && mo >= 1 && mo <= 12 && d >= 1 && d <= 31;
};

type Draft = { uid?: string; summary?: string; date?: string; allDay?: boolean; yearly?: boolean; categories: string[]; skip?: boolean };

/** Parse .ics text into events (cancelled events and per-instance overrides are skipped). */
export function parseIcs(text: string, today = new Date().toISOString().slice(0, 10)): IcsEvent[] {
  // Unfold continuation lines (CRLF or LF followed by a space or tab).
  const lines = text.replace(/\r\n?/g, "\n").replace(/\n[ \t]/g, "").split("\n");
  const out: IcsEvent[] = [];
  let cur: Draft | null = null;
  let depth = 0; // nesting inside the VEVENT (VALARM etc.)
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line) continue;
    const up = line.toUpperCase();
    if (up === "BEGIN:VEVENT") { cur = { categories: [] }; depth = 0; continue; }
    if (!cur) continue;
    if (up.startsWith("BEGIN:")) { depth++; continue; }
    if (up.startsWith("END:")) {
      if (depth > 0) { depth--; continue; }
      if (up === "END:VEVENT") {
        if (!cur.skip && cur.date && validDay(cur.date)) {
          const summary = (cur.summary ?? "").slice(0, 200);
          out.push({ uid: (cur.uid || `${cur.date}:${summary}`).slice(0, 300), summary, date: cur.date, allDay: !!cur.allDay, yearly: !!cur.yearly, categories: cur.categories });
          if (out.length >= ICS_MAX_EVENTS) break;
        }
        cur = null;
      }
      continue;
    }
    if (depth > 0) continue;
    const p = splitLine(line);
    if (!p) continue;
    switch (p.name) {
      case "UID": cur.uid = p.value.trim(); break;
      case "SUMMARY": cur.summary = unescapeText(p.value); break;
      case "DTSTART": {
        const m = /^(\d{8})(T\d{6}Z?)?/.exec(p.value.trim());
        if (m) { cur.date = isoDay(m[1]); cur.allDay = p.params.VALUE === "DATE" || !m[2]; }
        break;
      }
      case "RRULE": {
        const rule: Record<string, string> = {};
        for (const kv of p.value.split(";")) {
          const [k, v] = kv.split("=");
          if (k && v) rule[k.trim().toUpperCase()] = v.trim().toUpperCase();
        }
        const until = rule.UNTIL ? isoDay(rule.UNTIL) : null;
        cur.yearly = rule.FREQ === "YEARLY" && (!until || !validDay(until) || until >= today);
        break;
      }
      case "CATEGORIES": cur.categories.push(...p.value.split(",").map((c) => unescapeText(c)).filter(Boolean)); break;
      case "STATUS": if (p.value.trim().toUpperCase() === "CANCELLED") cur.skip = true; break;
      case "RECURRENCE-ID": cur.skip = true; break; // an override of one instance — the series itself is enough
    }
  }
  return out;
}
