import type { OccasionId } from "./occasions";

// Important dates: what kind of day a calendar entry is ("Anna's birthday" → birthday, person "Anna").
// Keyword rules in English and Russian (plus common Indian terms) come first; the AI only sees entries the rules
// can't place AND that look personal (all-day or yearly, not obviously work/travel). Pure: no I/O.

export const DATE_KINDS = ["birthday", "anniversary", "wedding", "holiday", "graduation", "baby", "housewarming", "other"] as const;
export type DateKind = (typeof DATE_KINDS)[number];
export const isDateKind = (k: unknown): k is DateKind => typeof k === "string" && (DATE_KINDS as readonly string[]).includes(k);

export const DATE_SOURCES = ["google", "outlook", "ics", "manual", "contacts", "celebration"] as const;
export type DateSource = (typeof DATE_SOURCES)[number];

// \b doesn't work for Cyrillic in JS, so words are bounded by "not a letter/digit" lookarounds.
const W = (alts: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${alts})(?![\\p{L}])`, "iu");

// Order matters: "wedding anniversary" is an anniversary, "baby's first birthday" a birthday, "baby shower" a baby day.
const RULES: [DateKind, RegExp][] = [
  ["anniversary", W("anniversary|anniv|годовщин[аыуе]?|лет вместе|годовщина свадьбы")],
  ["birthday", W("birthday|bday|b-day|b'day|birth day|день рождения|дня рождения|днём рождения|днем рождения|днюха|днюшка|др|д\\.р\\.|именины|юбилей|janamdin|janmdin|cumpleaños")],
  ["baby", W("baby shower|gender reveal|christening|baptism|baptis\\w*|naming ceremony|naam?karan|godh bharai|due date|крестины|крещение|бэби[- ]?шау?эр|беби[- ]?шау?эр|гендер[- ]?пати|выписка|родины")],
  ["wedding", W("wedding|marriage|nikah|shaadi|sangeet|mehe?ndi|haldi|engagement|roka|sagai|свадьб[аыуе]|венчание|помолвк[аи]|роспись|сватовство")],
  ["graduation", W("graduation|graduate|convocation|commencement|prom|выпускной|защита диплома|последний звонок")],
  ["housewarming", W("housewarming|house warming|house-warming|griha pravesh|grihapravesh|новоселье")],
  ["holiday", W("christmas|xmas|new year'?s?(?: eve)?|nye|diwali|deepavali|eid|ramadan|easter|holi|navratri|durga puja|ganesh chaturthi|raksha bandhan|rakhi|karva chauth|onam|pongal|lohri|hanukk?ah|thanksgiving|halloween|valentine'?s?(?: day)?|mother'?s day|father'?s day|women'?s day|рождеств\\w*|новый год|нового года|новогодн\\w*|пасх[аи]|маслениц[аы]|8 марта|женский день|день матери|день отца|23 февраля|хэллоуин|день святого валентина")],
  ["other", W("party|celebration|reunion|retirement|farewell|get-together|soir[ée]e|вечеринк[аи]|праздник|банкет|корпоратив|выход на пенсию|проводы")],
];

// Clearly not celebrations: never sent to the AI.
const NOT_PERSONAL = W("meeting|call|sync|stand-?up|review|interview|1:1|one-on-one|demo|webinar|workshop|deadline|flight|train|bus|hotel|check-?in|check-?out|dentist|doctor|appointment|gym|yoga|class|lesson|payment|invoice|rent|bill|ooo|out of office|vacation|leave|holiday leave|встреча|созвон|звонок|совещание|планёрка|планерка|дедлайн|врач|рейс|поезд|отпуск|оплата|счёт|урок|тренировка");

export type Classified = { kind: DateKind; person: string | null };
export type Hints = { birthday?: boolean; categories?: string[]; yearly?: boolean };

/** Rule-based kind + person, or null if the rules can't tell. */
export function classifyTitle(title: string, hints: Hints = {}): Classified | null {
  const t = title.trim();
  const catBirthday = (hints.categories ?? []).some((c) => /birthday|день рождения/i.test(c));
  for (const [kind, re] of RULES) {
    const m = re.exec(t);
    // A wedding that repeats every year is the anniversary of it.
    if (m) return { kind: kind === "wedding" && hints.yearly ? "anniversary" : kind, person: personFrom(t, m[0]) };
  }
  if (hints.birthday || catBirthday) return { kind: "birthday", person: personFrom(t, "") };
  return null;
}

/** Worth asking the AI about: personal-looking (all-day or yearly) and not obviously work, travel or chores. */
export function isAmbiguous(title: string, o: { allDay: boolean; yearly: boolean }) {
  const t = title.trim();
  return t.length >= 2 && t.length <= 80 && (o.allDay || o.yearly) && !NOT_PERSONAL.test(t) && !classifyTitle(t);
}

const FILLER = W("happy|our|my|the|of|to|for|party|celebration|day|с|в|на|у|наш[аи]?|мой|моя|праздник|поздравить|congratulate|wish");

/** "Anna's birthday" → "Anna"; "День рождения Маши" → "Маши"; "Birthday" → null. */
export function personFrom(title: string, keyword: string): string | null {
  let s = keyword ? title.replace(keyword, " ") : title;
  s = s.replace(/[’']s\b/gi, " ").replace(/\b\d{1,3}(st|nd|rd|th)?\b/gi, " ").replace(/\d+-?(й|я|е|ый|ая|ое|летие)?/g, " ");
  s = s.replace(/[:\-–—()|,.!🎂🎉🎈🎁💍❤️♥*#/\\[\]{}"«»]+/gu, " ");
  for (let i = 0; i < 6 && FILLER.test(s); i++) s = s.replace(FILLER, " ");
  s = s.replace(/\s+/g, " ").trim();
  const words = s.split(" ").filter(Boolean);
  if (!words.length || words.length > 4 || s.length > 60) return null;
  if (!words.every((w) => /^[\p{L}][\p{L}.'’-]*$/u.test(w))) return null;
  return s;
}

/** Which Festivelle occasion fits a date (kids' birthdays → children's party, engagements → engagement…). */
export function occasionForKind(kind: DateKind, title = "", age?: number | null): OccasionId {
  const t = title.toLowerCase();
  switch (kind) {
    case "birthday": return age != null && age > 0 && age <= 12 ? "kids" : "birthday";
    case "anniversary": return "anniversary";
    case "wedding": return /engag|roka|sagai|помолв/.test(t) ? "engagement" : "wedding";
    case "holiday": return "holiday";
    case "baby": return /christen|baptis|naming|naam|крестин|крещ/.test(t) ? "baptism" : /gender|гендер/.test(t) ? "gender_reveal" : "baby_shower";
    case "housewarming": return "housewarming";
    case "graduation": return "special";
    default: return /corporate|корпоратив|office party/.test(t) ? "corporate_party" : /dinner|ужин/.test(t) ? "dinner_party" : "special";
  }
}
