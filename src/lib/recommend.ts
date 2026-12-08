import taxonomy from "./taxonomy.json";
import { CATALOG, type Culture, type TemplateDef } from "./catalog";
import type { OccasionId } from "./occasions";
import { occasionForKind, type DateKind } from "./date-classify";

// "What's next": the next 60–90 days from the user's important dates + public holidays of their country
// (taxonomy.json), scored by how close they are (sweet spot 2–6 weeks: time to design and send), how much the
// day usually matters, and what the user has celebrated before. Each comes with 3 catalog templates that match
// the occasion, lean towards the user's own styles and cultures, and are deliberately varied.
// Pure (no DB): src/lib/important-dates.ts loads the inputs; scripts/test-calendar.ts checks the scoring.

export type Region = "IN" | "RU" | "INTL";
export const regionFor = (country?: string | null): Region => (country === "IN" ? "IN" : country === "RU" ? "RU" : "INTL");

export type DateRow = { id: string; title: string; person: string | null; kind: DateKind; date: string; yearly: boolean; source: string };
/** Counts of what the user made before: occasions, styles and cultures of the templates they used. */
export type Taste = { occasions: Record<string, number>; styles: Record<string, number>; cultures: Record<string, number> };
export const emptyTaste = (): Taste => ({ occasions: {}, styles: {}, cultures: {} });

export type Upcoming = {
  key: string; // stable id for React + email idempotency
  dateId: string | null; // important_dates.id (null for public holidays)
  title: string;
  titleRu: string | null;
  person: string | null;
  kind: DateKind;
  occasion: OccasionId;
  date: string; // next occurrence, YYYY-MM-DD
  days: number;
  age: number | null; // years at this occurrence (birthdays/anniversaries) when known
  tags: string[]; // taxonomy holiday tags
  holiday: string | null; // holiday name (EN) for /start?holiday=
  origin: "date" | "holiday" | "season";
  score: number;
};

export type Suggestion = Upcoming & {
  templates: TemplateDef[];
  greeting: TemplateDef | null;
  links: { invite: string; website: string; greeting: string | null };
};

// ── Dates ────────────────────────────────────────────────────────────────────────────────────────────────────────

const leap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const pad = (n: number) => String(n).padStart(2, "0");
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

/** Next date on or after `today` (yearly dates roll forward; 29 Feb becomes 28 Feb in other years, like Postgres). */
export function nextOccurrence(iso: string, yearly: boolean, today: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  if (!yearly) return iso >= today ? iso : null;
  const [, m, d] = iso.split("-").map(Number);
  const ty = Number(today.slice(0, 4));
  for (const y of [ty, ty + 1]) {
    const day = m === 2 && d === 29 && !leap(y) ? 28 : d;
    const s = `${y}-${pad(m)}-${pad(day)}`;
    if (s >= today && y >= Number(iso.slice(0, 4))) return s;
  }
  return null;
}

// ── Holidays (taxonomy.json) ─────────────────────────────────────────────────────────────────────────────────────

type Holiday = { slug: string; name: { en: string; ru: string }; kind: string; regions: string[]; dates: string[]; tags: string[] };
const HOLIDAYS = (taxonomy as unknown as { holidays: Holiday[] }).holidays;

const ALIASES: [RegExp, string][] = [
  [/xmas|christmas|рождеств/i, "christmas"], [/new year|nye|новый год|нового года|новогод/i, "new-year"], [/diwali|deepavali|дивали/i, "diwali"],
  [/\beid\b|ramadan|ураза/i, "eid-al-fitr"], [/orthodox easter|православн\w* пасх/i, "orthodox-easter"], [/easter|пасх/i, "easter"],
  [/\bholi\b|холи/i, "holi"], [/maslenitsa|маслениц/i, "maslenitsa"], [/valentine|валентин/i, "valentines-day"],
  [/women'?s day|8 марта|женский день/i, "womens-day"], [/mother'?s day|день матери/i, "mothers-day"], [/father'?s day|день отца/i, "fathers-day"],
  [/halloween|хэллоуин/i, "halloween"], [/thanksgiving/i, "thanksgiving"], [/navratri/i, "navratri"], [/ganesh/i, "ganesh-chaturthi"],
];
/** Holiday tags for a calendar entry like "Christmas dinner" → ["christmas"]. */
export function holidayFor(title: string): Holiday | null {
  const slug = ALIASES.find(([re]) => re.test(title))?.[1];
  return (slug && HOLIDAYS.find((h) => h.slug === slug)) || HOLIDAYS.find((h) => title.toLowerCase().includes(h.name.en.toLowerCase())) || null;
}

/** Public holidays and seasons for the region between today and today + horizon days. */
export function holidaysFor(region: Region, today: string, horizon: number): Upcoming[] {
  const out: Upcoming[] = [];
  for (const h of HOLIDAYS) {
    if (!h.regions.includes(region)) continue;
    const date = h.dates.filter((d) => d >= today).sort()[0];
    if (!date) continue;
    const days = daysBetween(today, date);
    if (days > horizon) continue;
    const season = h.kind === "seasonal";
    out.push({ key: `h:${h.slug}:${date}`, dateId: null, title: h.name.en, titleRu: h.name.ru, person: null, kind: "holiday", occasion: "holiday", date, days, age: null, tags: h.tags, holiday: h.name.en, origin: season ? "season" : "holiday", score: 0 });
  }
  return out;
}

// ── Scoring ──────────────────────────────────────────────────────────────────────────────────────────────────────

const KIND_WEIGHT: Record<DateKind, number> = { wedding: 1, anniversary: 0.9, birthday: 0.85, baby: 0.85, graduation: 0.75, housewarming: 0.7, holiday: 0.6, other: 0.55 };

/** 0 for the past; best 14–45 days ahead (time to design, print and send); fades to 0.5 at 90 days. */
export function timeFactor(days: number) {
  if (days < 0) return 0;
  if (days < 7) return 0.55;
  if (days < 14) return 0.85;
  if (days <= 45) return 1;
  if (days <= 90) return 1 - ((days - 45) / 45) * 0.5;
  return 0.3;
}

export function scoreUpcoming(u: Upcoming, taste: Taste) {
  const base = u.origin === "season" ? 0.3 : u.origin === "holiday" ? 0.5 : KIND_WEIGHT[u.kind];
  const before = taste.occasions[u.occasion] ?? 0;
  const milestone = u.age != null && (u.age === 1 || (u.age >= 10 && u.age % 5 === 0)) ? 0.1 : 0;
  return Math.round((base * timeFactor(u.days) + Math.min(0.2, before * 0.08) + milestone) * 1000) / 1000;
}

// ── Templates ────────────────────────────────────────────────────────────────────────────────────────────────────

const FALLBACK: Partial<Record<OccasionId, OccasionId[]>> = {
  kids: ["birthday"], baby_shower: ["gender_reveal", "baptism"], gender_reveal: ["baby_shower"], baptism: ["baby_shower"],
  housewarming: ["dinner_party"], special: ["dinner_party", "birthday"], holiday: ["dinner_party"], engagement: ["wedding"],
  anniversary: ["wedding"], dinner_party: ["special"], corporate_party: ["networking"],
};
const REGION_CULTURES: Record<Region, Culture[]> = { IN: ["indian", "goan", "muslim", "fusion"], RU: ["russian"], INTL: ["western", "universal"] };

// Tiny deterministic hash so the same day always shows the same picks (no flicker), but different days differ.
const jitter = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h >>> 0) % 1000) / 10_000; };
const share = (m: Record<string, number>, k: string) => { const tot = Object.values(m).reduce((a, b) => a + b, 0); return tot ? (m[k] ?? 0) / tot : 0; };

function templateScore(t: TemplateDef, u: Upcoming, taste: Taste, region: Region, fallback: boolean) {
  let s = fallback ? -2 : 0;
  const tagged = u.tags.length > 0 && !!t.tags?.some((x) => u.tags.includes(x));
  if (tagged) s += 3;
  // A Holi party is no answer to Christmas: other holidays rank below the fallbacks (a dinner party).
  else if (u.tags.length && !fallback && t.occasion === "holiday") s -= 5;
  if (u.age === 1 && t.tags?.includes("first-birthday")) s += 3;
  if (u.age != null && u.age >= 30 && u.age % 10 === 0 && t.tags?.includes("milestone")) s += 1.5;
  // Sample ages hint at the template's mood (a 50th vs a 5th anniversary): closer is better.
  if (u.age != null && t.sample.age) s += 2 * (1 - Math.min(1, Math.abs(t.sample.age - u.age) / 20));
  s += t.styles.reduce((a, st) => a + share(taste.styles, st), 0) * 2;
  s += share(taste.cultures, t.culture) * 1.5;
  if (REGION_CULTURES[region].includes(t.culture)) s += 0.8;
  if (t.culture === "universal") s += 0.3;
  return s + jitter(`${u.key}|${t.id}`);
}

/** Greedy pick with a diversity penalty: different cultures, styles and themes where possible. */
function diversify(scored: { t: TemplateDef; s: number }[], n: number) {
  const picked: TemplateDef[] = [];
  const pool = [...scored];
  while (picked.length < n && pool.length) {
    let best = 0, bestVal = -Infinity;
    pool.forEach(({ t, s }, i) => {
      const pen = picked.reduce((a, p) => a + (p.culture === t.culture ? 0.8 : 0) + t.styles.filter((x) => p.styles.includes(x)).length * 0.4 + (p.theme === t.theme ? 0.5 : 0), 0);
      if (s - pen > bestVal) { bestVal = s - pen; best = i; }
    });
    picked.push(pool.splice(best, 1)[0].t);
  }
  return picked;
}

export function pickTemplates(u: Upcoming, taste: Taste, region: Region, n = 3, catalog: TemplateDef[] = CATALOG): TemplateDef[] {
  const own = catalog.filter((t) => t.occasion === u.occasion);
  const fits = u.tags.length && u.occasion === "holiday" ? own.filter((t) => t.tags?.some((x) => u.tags.includes(x))) : own;
  const extra = fits.length < n + 1 ? catalog.filter((t) => (FALLBACK[u.occasion] ?? []).includes(t.occasion)) : [];
  // Holidays: a greeting with the right tag (Diwali card, Christmas card) also counts as a match for the party.
  const scored = [...own.map((t) => ({ t, s: templateScore(t, u, taste, region, false) })), ...extra.map((t) => ({ t, s: templateScore(t, u, taste, region, true) }))].sort((a, b) => b.s - a.s);
  return diversify(scored, n);
}

const GREETING_FOR: Partial<Record<DateKind, string[]>> = {
  birthday: ["many-happy-returns", "love-letter"], anniversary: ["love-letter", "memory-portrait"], wedding: ["love-letter", "with-gratitude"],
  baby: ["welcome-little-one"], graduation: ["with-gratitude", "many-happy-returns"], housewarming: ["with-gratitude"], other: ["with-gratitude", "love-letter"],
};

/** The greeting card that fits: tag match for holidays (Diwali, Eid, Christmas…), else by kind. */
export function greetingFor(u: Upcoming, taste: Taste, region: Region, catalog: TemplateDef[] = CATALOG): TemplateDef | null {
  const cards = catalog.filter((t) => t.occasion === "greeting");
  const byTag = u.tags.length ? cards.filter((t) => t.tags?.some((x) => u.tags.includes(x))) : [];
  if (byTag.length) return byTag.sort((a, b) => templateScore(b, u, taste, region, false) - templateScore(a, u, taste, region, false))[0];
  for (const id of GREETING_FOR[u.kind] ?? []) { const t = cards.find((c) => c.id === id); if (t) return t; }
  return cards.find((c) => c.id === "with-gratitude") ?? cards[0] ?? null;
}

const GREETING_LABEL: Record<DateKind, string> = { birthday: "Birthday", anniversary: "Anniversary", wedding: "Congratulations", holiday: "Holiday", graduation: "Congratulations", baby: "New baby", housewarming: "New home", other: "Congratulations" };

/** Deep links into the existing creation flow (/start creates the celebration with the template and opens the editor). */
export function startLink(tpl: TemplateDef, opts: { product?: "invite" | "website" | null; lang: "en" | "ru"; holiday?: string | null }) {
  const q = new URLSearchParams({ template: tpl.id });
  if (opts.product) q.set("product", opts.product);
  q.set("lang", opts.lang);
  if (opts.holiday) q.set("holiday", opts.holiday.slice(0, 60));
  return `/start?${q}`;
}

// ── Putting it together ─────────────────────────────────────────────────────────────────────────────────────────

/** Upcoming items from the user's dates (next occurrence within the horizon). */
export function upcomingFromDates(rows: DateRow[], today: string, horizon: number): Upcoming[] {
  const out: Upcoming[] = [];
  for (const r of rows) {
    const date = nextOccurrence(r.date, r.yearly, today);
    if (!date) continue;
    const days = daysBetween(today, date);
    if (days > horizon) continue;
    // Years at this occurrence — only where the stored year is meaningful (celebrations, contacts, manual entries).
    const y0 = Number(r.date.slice(0, 4)), y1 = Number(date.slice(0, 4));
    const age = r.yearly && ["celebration", "contacts", "manual"].includes(r.source) && y0 > 1900 && y1 - y0 >= 1 && y1 - y0 <= 110 && (r.kind === "birthday" || r.kind === "anniversary") ? y1 - y0 : null;
    const h = r.kind === "holiday" ? holidayFor(r.title) : null;
    out.push({ key: `d:${r.id}:${date}`, dateId: r.id, title: r.title, titleRu: null, person: r.person, kind: r.kind, occasion: occasionForKind(r.kind, r.title, age), date, days, age, tags: h?.tags ?? [], holiday: r.kind === "holiday" ? h?.name.en ?? r.title : null, origin: "date", score: 0 });
  }
  return out;
}

export function buildSuggestions(o: { dates: DateRow[]; taste: Taste; region: Region; today: string; lang: "en" | "ru"; horizon?: number; limit?: number; holidays?: boolean }): Suggestion[] {
  const horizon = o.horizon ?? 75;
  const mine = upcomingFromDates(o.dates, o.today, horizon);
  // A holiday already in the user's own calendar isn't listed twice.
  const theirs = new Set(mine.filter((m) => m.kind === "holiday").map((m) => m.tags.join(",")));
  const pub = o.holidays === false ? [] : holidaysFor(o.region, o.today, horizon).filter((h) => !theirs.has(h.tags.join(",")));
  return [...mine, ...pub]
    .map((u) => ({ ...u, score: scoreUpcoming(u, o.taste) }))
    .filter((u) => u.score > 0)
    .sort((a, b) => b.score - a.score || a.days - b.days)
    .slice(0, o.limit ?? 8)
    .map((u) => {
      const templates = pickTemplates(u, o.taste, o.region);
      const greeting = greetingFor(u, o.taste, o.region);
      const holiday = u.holiday ?? null;
      const top = templates[0];
      return {
        ...u,
        templates,
        greeting,
        links: {
          invite: top ? startLink(top, { product: "invite", lang: o.lang, holiday }) : `/start?product=invite&o=${u.occasion}`,
          website: top ? startLink(top, { product: "website", lang: o.lang, holiday }) : `/start?product=website&o=${u.occasion}`,
          greeting: greeting ? startLink(greeting, { lang: o.lang, holiday: holiday ?? GREETING_LABEL[u.kind] }) : null,
        },
      };
    });
}
