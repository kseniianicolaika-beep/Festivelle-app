// Checks for the calendar / "What's next" logic: .ics parser, classifier, scoring, template picks, URL safety.
// No network, no database, no keys. Run: npx jiti scripts/test-calendar.ts
import assert from "node:assert/strict";
import { parseIcs } from "../src/lib/ics";
import { classifyTitle, isAmbiguous, occasionForKind, personFrom } from "../src/lib/date-classify";
import { buildSuggestions, daysBetween, emptyTaste, greetingFor, holidaysFor, nextOccurrence, pickTemplates, scoreUpcoming, timeFactor, type DateRow, type Upcoming } from "../src/lib/recommend";
import { checkPublicUrl, isPrivateIp } from "../src/lib/safe-fetch";

let n = 0;
const test = (name: string, fn: () => void) => { fn(); n++; console.log(`✓ ${name}`); };

// ── .ics ──
const ICS = [
  "BEGIN:VCALENDAR", "VERSION:2.0",
  "BEGIN:VEVENT", "UID:bday-1@x", "DTSTART;VALUE=DATE:19900115", "RRULE:FREQ=YEARLY", "SUMMARY:Anna's birthday", "CATEGORIES:BIRTHDAY,Family",
  "BEGIN:VALARM", "TRIGGER:-P1D", "SUMMARY:alarm text", "END:VALARM", "END:VEVENT",
  "BEGIN:VEVENT", "UID:folded@x", "DTSTART;TZID=Europe/Moscow:20270308T190000", "SUMMARY:День рождения Маши\\, ужин в кафе \\; потом", " танцы", "END:VEVENT",
  "BEGIN:VEVENT", "UID:cancelled@x", "DTSTART:20270101T100000Z", "STATUS:CANCELLED", "SUMMARY:Cancelled party", "END:VEVENT",
  "BEGIN:VEVENT", "UID:bday-1@x", "RECURRENCE-ID;VALUE=DATE:20270115", "DTSTART;VALUE=DATE:20270116", "SUMMARY:Anna's birthday (moved)", "END:VEVENT",
  "BEGIN:VEVENT", "UID:ended@x", "DTSTART;VALUE=DATE:20100601", "RRULE:FREQ=YEARLY;UNTIL=20200601", "SUMMARY:Old anniversary", "END:VEVENT",
  "BEGIN:VEVENT", "UID:weekly@x", "DTSTART:20261210T090000Z", "RRULE:FREQ=WEEKLY", "SUMMARY:Team sync", "END:VEVENT",
  "BEGIN:VEVENT", "UID:bad@x", "DTSTART:garbage", "SUMMARY:No date", "END:VEVENT",
  "END:VCALENDAR",
].join("\r\n");

test("ics: parses all-day yearly events with categories and ignores VALARM", () => {
  const ev = parseIcs(ICS, "2026-12-08");
  const a = ev.find((e) => e.uid === "bday-1@x")!;
  assert.deepEqual(a, { uid: "bday-1@x", summary: "Anna's birthday", date: "1990-01-15", allDay: true, yearly: true, categories: ["BIRTHDAY", "Family"] });
});
test("ics: unfolds lines, unescapes text, TZID times keep their local date", () => {
  const ev = parseIcs(ICS, "2026-12-08").find((e) => e.uid === "folded@x")!;
  assert.equal(ev.summary, "День рождения Маши, ужин в кафе ; потомтанцы"); // folding drops exactly one space
  assert.equal(ev.date, "2027-03-08");
  assert.equal(ev.allDay, false);
});
test("ics: skips cancelled events, instance overrides and undated events; UNTIL in the past ends yearly", () => {
  const ev = parseIcs(ICS, "2026-12-08");
  assert.equal(ev.length, 4);
  assert.ok(!ev.some((e) => e.summary.includes("Cancelled") || e.summary.includes("moved") || e.summary === "No date"));
  assert.equal(ev.find((e) => e.uid === "ended@x")!.yearly, false);
  assert.equal(ev.find((e) => e.uid === "weekly@x")!.yearly, false);
});
test("ics: LF-only files and missing UID still work", () => {
  const ev = parseIcs("BEGIN:VCALENDAR\nBEGIN:VEVENT\nDTSTART:20270501\nSUMMARY:Housewarming\nEND:VEVENT\nEND:VCALENDAR\n");
  assert.equal(ev.length, 1);
  assert.equal(ev[0].uid, "2027-05-01:Housewarming");
  assert.equal(ev[0].allDay, true);
});

// ── Classifier ──
test("classify: English and Russian keywords, with the person", () => {
  assert.deepEqual(classifyTitle("Anna's birthday"), { kind: "birthday", person: "Anna" });
  assert.deepEqual(classifyTitle("🎂 Birthday: Rohan Mehta"), { kind: "birthday", person: "Rohan Mehta" });
  assert.deepEqual(classifyTitle("День рождения Маши"), { kind: "birthday", person: "Маши" });
  assert.deepEqual(classifyTitle("ДР Олега"), { kind: "birthday", person: "Олега" });
  assert.equal(classifyTitle("Годовщина свадьбы")!.kind, "anniversary");
  assert.equal(classifyTitle("Our 10th wedding anniversary")!.kind, "anniversary");
  assert.equal(classifyTitle("Priya & Sam baby shower")!.kind, "baby");
  assert.equal(classifyTitle("Крестины Лёвы")!.kind, "baby");
  assert.equal(classifyTitle("Kabir's wedding")!.kind, "wedding");
  assert.equal(classifyTitle("Свадьба Ани и Марка")!.kind, "wedding");
  assert.equal(classifyTitle("Diwali")!.kind, "holiday");
  assert.equal(classifyTitle("Новый год у родителей")!.kind, "holiday");
  assert.equal(classifyTitle("Mia's graduation")!.kind, "graduation");
  assert.equal(classifyTitle("Новоселье")!.kind, "housewarming");
  assert.equal(classifyTitle("Office farewell party")!.kind, "other");
});
test("classify: a yearly wedding is its anniversary; birthday hints without keywords", () => {
  assert.equal(classifyTitle("Our wedding", { yearly: true })!.kind, "anniversary");
  assert.deepEqual(classifyTitle("Olga Petrova", { birthday: true }), { kind: "birthday", person: "Olga Petrova" });
  assert.equal(classifyTitle("Olga", { categories: ["Birthday"] })!.kind, "birthday");
});
test("classify: no false positives inside other words", () => {
  assert.equal(classifyTitle("Product review"), null);
  assert.equal(classifyTitle("Holiday leave request"), null); // "holi" must not match inside "holiday"
  assert.equal(classifyTitle("Address change"), null); // "др" must not match inside a word
  assert.equal(classifyTitle("Quarterly planning"), null);
});
test("classify: only personal-looking entries are ambiguous", () => {
  assert.equal(isAmbiguous("Babushka", { allDay: true, yearly: true }), true);
  assert.equal(isAmbiguous("Weekly team meeting", { allDay: false, yearly: true }), false);
  assert.equal(isAmbiguous("Flight to Goa", { allDay: true, yearly: false }), false);
  assert.equal(isAmbiguous("Dinner with Raj", { allDay: false, yearly: false }), false); // timed one-off
  assert.equal(isAmbiguous("Anna's birthday", { allDay: true, yearly: true }), false); // the rules already know
});
test("classify: person extraction and occasion mapping", () => {
  assert.equal(personFrom("Birthday", "Birthday"), null);
  assert.equal(personFrom("Happy 30th birthday, Natasha!", "birthday"), "Natasha");
  assert.equal(occasionForKind("birthday", "Mia", 7), "kids");
  assert.equal(occasionForKind("birthday", "Mum", 60), "birthday");
  assert.equal(occasionForKind("wedding", "Engagement party"), "engagement");
  assert.equal(occasionForKind("baby", "Christening"), "baptism");
  assert.equal(occasionForKind("graduation"), "special");
});

// ── Dates & scoring ──
test("nextOccurrence: yearly roll-over and 29 February", () => {
  assert.equal(nextOccurrence("1990-01-15", true, "2026-12-08"), "2027-01-15");
  assert.equal(nextOccurrence("1990-12-08", true, "2026-12-08"), "2026-12-08");
  assert.equal(nextOccurrence("2000-02-29", true, "2026-12-08"), "2027-02-28");
  assert.equal(nextOccurrence("2000-02-29", true, "2027-12-08"), "2028-02-29");
  assert.equal(nextOccurrence("2026-12-01", false, "2026-12-08"), null);
  assert.equal(nextOccurrence("2027-06-01", false, "2026-12-08"), "2027-06-01");
  assert.equal(nextOccurrence("2030-03-01", true, "2026-12-08"), null, "a yearly date can't occur before it starts");
  assert.equal(daysBetween("2026-12-08", "2027-01-15"), 38);
});
test("timeFactor: sweet spot 2–6 weeks, nothing in the past", () => {
  assert.equal(timeFactor(-1), 0);
  assert.ok(timeFactor(3) < timeFactor(10) && timeFactor(10) < timeFactor(21));
  assert.equal(timeFactor(21), 1);
  assert.ok(timeFactor(80) < timeFactor(50) && timeFactor(90) === 0.5);
});
const up = (o: Partial<Upcoming>): Upcoming => ({ key: "k", dateId: null, title: "x", titleRu: null, person: null, kind: "birthday", occasion: "birthday", date: "2027-01-01", days: 21, age: null, tags: [], holiday: null, origin: "date", score: 0, ...o });
test("score: personal days beat public holidays; past occasions and milestones add a little", () => {
  const taste = emptyTaste();
  assert.ok(scoreUpcoming(up({ kind: "anniversary", occasion: "anniversary" }), taste) > scoreUpcoming(up({ kind: "holiday", occasion: "holiday", origin: "holiday" }), taste));
  assert.ok(scoreUpcoming(up({ origin: "holiday", kind: "holiday" }), taste) > scoreUpcoming(up({ origin: "season", kind: "holiday" }), taste));
  const fan = { ...emptyTaste(), occasions: { birthday: 3 } };
  assert.ok(scoreUpcoming(up({}), fan) > scoreUpcoming(up({}), taste));
  assert.ok(scoreUpcoming(up({ age: 40 }), taste) > scoreUpcoming(up({ age: 41 }), taste));
});
test("templates: 3 distinct, on-occasion, diversified, steered by taste and region", () => {
  const picks = pickTemplates(up({ occasion: "wedding", kind: "wedding" }), emptyTaste(), "INTL");
  assert.equal(picks.length, 3);
  assert.equal(new Set(picks.map((p) => p.id)).size, 3);
  assert.ok(picks.every((p) => p.occasion === "wedding"));
  assert.ok(new Set(picks.map((p) => p.culture)).size >= 2, "different cultures where possible");
  const ru = pickTemplates(up({ occasion: "wedding", kind: "wedding" }), { occasions: {}, styles: { folk: 3 }, cultures: { russian: 4 } }, "RU");
  assert.equal(ru[0].culture, "russian");
  const first = pickTemplates(up({ occasion: "kids", age: 1 }), emptyTaste(), "INTL");
  assert.equal(first[0].id, "sleepy-moon", "first birthday template first for a 1-year-old");
});
test("templates: holidays match by tag; greetings fit the day", () => {
  const diwali = holidaysFor("IN", "2027-10-01", 60).find((h) => h.title === "Diwali")!;
  assert.ok(diwali, "Diwali within 60 days of 1 Oct 2027 in India");
  assert.equal(pickTemplates(diwali, emptyTaste(), "IN")[0].id, "deepotsav");
  assert.equal(greetingFor(diwali, emptyTaste(), "IN")!.id, "festival-of-lights");
  assert.equal(greetingFor(up({ kind: "birthday" }), emptyTaste(), "INTL")!.id, "many-happy-returns");
  assert.ok(!holidaysFor("INTL", "2027-10-01", 60).some((h) => h.title === "Navratri"), "regional holidays stay regional");
  const xmas = pickTemplates(up({ kind: "holiday", occasion: "holiday", tags: ["christmas"], origin: "holiday" }), emptyTaste(), "INTL");
  assert.equal(xmas[0].id, "midnight-fir");
  assert.ok(!xmas.some((t) => ["gulaal", "eid-dawat", "deepotsav"].includes(t.id)), "no other festivals for Christmas");
  const third = pickTemplates(up({ kind: "anniversary", occasion: "anniversary", age: 3 }), emptyTaste(), "IN");
  assert.notEqual(third[0].id, "golden-jubilee", "a 3rd anniversary doesn't lead with the 50th");
});
test("suggestions: sorted by score, holidays not doubled, links into /start", () => {
  const dates: DateRow[] = [
    { id: "a", title: "Anna's birthday", person: "Anna", kind: "birthday", date: "1990-12-29", yearly: true, source: "google" },
    { id: "b", title: "Christmas at home", person: null, kind: "holiday", date: "2026-12-25", yearly: true, source: "ics" },
    { id: "c", title: "Old thing", person: null, kind: "other", date: "2026-01-01", yearly: false, source: "manual" },
    { id: "d", title: "Mia's birthday", person: "Mia", kind: "birthday", date: "2020-01-20", yearly: true, source: "celebration" },
  ];
  const s = buildSuggestions({ dates, taste: emptyTaste(), region: "INTL", today: "2026-12-08", lang: "ru", horizon: 75, limit: 10 });
  assert.ok(!s.some((x) => x.dateId === "c"), "past one-offs are gone");
  assert.equal(s.filter((x) => x.tags.includes("christmas")).length, 1, "Christmas once (the user's own)");
  for (let i = 1; i < s.length; i++) assert.ok(s[i - 1].score >= s[i].score);
  const mia = s.find((x) => x.dateId === "d")!;
  assert.equal(mia.age, 7);
  assert.equal(mia.occasion, "kids");
  assert.equal(s.find((x) => x.dateId === "a")!.age, null, "no age from calendar years");
  assert.match(mia.links.invite, /^\/start\?template=[a-z0-9-]+&product=invite&lang=ru/);
  assert.match(mia.links.website, /product=website/);
  assert.match(mia.links.greeting!, /holiday=Birthday/);
  assert.ok(s.every((x) => x.templates.length === 3));
});

// ── URL safety (no network) ──
test("ssrf: private and reserved addresses are blocked", () => {
  for (const ip of ["127.0.0.1", "10.1.2.3", "172.20.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "::1", "fd00::1", "fe80::1", "::ffff:127.0.0.1", "::ffff:7f00:1", "64:ff9b::a00:1", "224.0.0.1"])
    assert.equal(isPrivateIp(ip), true, ip);
  for (const ip of ["8.8.8.8", "1.1.1.1", "2606:4700:4700::1111", "142.250.74.110"]) assert.equal(isPrivateIp(ip), false, ip);
});
test("ssrf: only public https URLs pass", () => {
  assert.equal(checkPublicUrl("webcal://p01-caldav.icloud.com/published/2/abc").protocol, "https:");
  assert.equal(checkPublicUrl("https://calendar.google.com/calendar/ical/x/private-y/basic.ics").hostname, "calendar.google.com");
  for (const bad of ["http://example.com/a.ics", "https://localhost/a.ics", "https://127.0.0.1/a.ics", "https://[::1]/a.ics", "https://user:pw@example.com/a.ics", "https://example.com:8443/a.ics", "file:///etc/passwd", "https://intranet/a.ics", "https://169.254.169.254/latest/meta-data", "https://printer.local/x.ics", "not a url"])
    assert.throws(() => checkPublicUrl(bad), bad);
});

console.log(`\n${n} checks passed`);
