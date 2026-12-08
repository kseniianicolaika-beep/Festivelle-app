// Offline checks for Festivelle for Slack + printed cards (no database, no network, no keys).
// Run: node scripts/check-slack-print.mjs   (Node 22.18+/24 strips the TypeScript types of the imported modules)
import assert from "node:assert/strict";
import {
  verifySlackSignature, signSlack, encryptToken, decryptToken, signState, verifyState,
  parseCard, parseBirthday, parseStartDate, dueOn, parseCsv, templateForOccasion,
} from "../src/lib/slack/util.ts";
import { routeFor, withMarkup, totalQuote, skusFor, printPixels, cleanProduct, cleanAddress } from "../src/lib/print/core.ts";

let n = 0;
const test = (name, fn) => { fn(); n++; console.log("✓", name); };

// ── Slack request signatures ──
const secret = "8f742231b10e8888abcd99yyyzzz85a5";
const raw = "token=xyz&team_id=T123&command=%2Ffestivelle&text=help";
const now = 1_700_000_000_000;
const ts = String(now / 1000);
test("valid signature accepted", () => assert.equal(verifySlackSignature({ secret, raw, timestamp: ts, signature: signSlack(secret, ts, raw), now }), true));
test("Slack's documented example signature", () => {
  // From https://api.slack.com/authentication/verifying-requests-from-slack
  const body = "token=xyzz0WbapA4vBCDEFasx0q6G&team_id=T1DC2JH3J&team_domain=testteamnow&channel_id=G8PSS9T3V&channel_name=foobar&user_id=U2CERLKJA&user_name=roadrunner&command=%2Fwebhook-collect&text=&response_url=https%3A%2F%2Fhooks.slack.com%2Fcommands%2FT1DC2JH3J%2F397700885554%2F96rGlfmibIGlgcZRskXaIFfN&trigger_id=398738663015.47445629121.803a0bc887a14d10d2c447fce8b6703c";
  assert.equal(verifySlackSignature({ secret, raw: body, timestamp: "1531420618", signature: "v0=a2114d57b48eac39b9ad189dd8316235a7b4a8d21a10bd27519666489c69b503", now: 1531420618_000 }), true);
});
test("tampered body refused", () => assert.equal(verifySlackSignature({ secret, raw: raw + "x", timestamp: ts, signature: signSlack(secret, ts, raw), now }), false));
test("wrong secret refused", () => assert.equal(verifySlackSignature({ secret: "other", raw, timestamp: ts, signature: signSlack(secret, ts, raw), now }), false));
test("older than 5 minutes refused (replay)", () => assert.equal(verifySlackSignature({ secret, raw, timestamp: ts, signature: signSlack(secret, ts, raw), now: now + 301_000 }), false));
test("4m59s old accepted", () => assert.equal(verifySlackSignature({ secret, raw, timestamp: ts, signature: signSlack(secret, ts, raw), now: now + 299_000 }), true));
test("missing headers refused", () => {
  assert.equal(verifySlackSignature({ secret, raw, timestamp: null, signature: "v0=00", now }), false);
  assert.equal(verifySlackSignature({ secret, raw, timestamp: ts, signature: null, now }), false);
  assert.equal(verifySlackSignature({ secret: "", raw, timestamp: ts, signature: signSlack("", ts, raw), now }), false);
});

// ── Token encryption ──
test("AES-GCM round trip", () => {
  const box = encryptToken("xoxb-123-456-abc", "k1");
  assert.match(box, /^v1:/);
  assert.notEqual(box, encryptToken("xoxb-123-456-abc", "k1"), "random IV");
  assert.equal(decryptToken(box, "k1"), "xoxb-123-456-abc");
});
test("wrong key / tampering fails", () => {
  const box = encryptToken("xoxb-secret", "k1");
  assert.throws(() => decryptToken(box, "k2"));
  const parts = box.split(":");
  parts[3] = Buffer.from("xoxb-secreT").toString("base64url");
  assert.throws(() => decryptToken(parts.join(":"), "k1"));
});
test("no key refuses to encrypt", () => assert.throws(() => encryptToken("x", "")));

// ── OAuth state ──
test("state round trip and binding", () => {
  const s = signState("user-1", "ws-1", "k", now);
  assert.deepEqual(verifyState(s, "k", now + 1000), { userId: "user-1", workspaceId: "ws-1" });
  assert.equal(verifyState(s, "k", now + 11 * 60_000), null, "expired");
  assert.equal(verifyState(s, "other", now), null, "other key");
  const [body, mac] = s.split(".");
  const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(body, "base64url").toString()), w: "ws-2" })).toString("base64url");
  assert.equal(verifyState(`${forged}.${mac}`, "k", now), null, "tampered workspace");
});

// ── Text parsing ──
test("card command parsing", () => {
  assert.deepEqual(parseCard("<@U024BE7LH|anna> birthday"), { userId: "U024BE7LH", name: "anna", occasion: "birthday" });
  assert.deepEqual(parseCard("<@U024BE7LH> farewell party"), { userId: "U024BE7LH", name: null, occasion: "farewell party" });
  assert.deepEqual(parseCard("@anna"), { userId: null, name: "anna", occasion: "" });
  assert.equal(templateForOccasion("Birthday"), "many-happy-returns");
  assert.equal(templateForOccasion("farewell"), "with-gratitude");
});
test("birthdays: day + month only", () => {
  assert.deepEqual(parseBirthday("31/12"), { day: 31, month: 12 });
  assert.deepEqual(parseBirthday("05.03.1990"), { day: 5, month: 3 });
  assert.deepEqual(parseBirthday("1990-03-05"), { day: 5, month: 3 });
  assert.deepEqual(parseBirthday("--03-05"), { day: 5, month: 3 });
  assert.deepEqual(parseBirthday("29/02"), { day: 29, month: 2 });
  assert.equal(parseBirthday("31/02"), null);
  assert.equal(parseBirthday(""), null);
  assert.equal(parseStartDate("2020-02-30"), null);
  assert.equal(parseStartDate("01.09.2019"), "2019-09-01");
});
test("daily due list", () => {
  const people = [
    { id: "a", name: "Anna", birthday_day: 10, birthday_month: 12, work_start: null, celebrate_birthday: true },
    { id: "b", name: "Ben", birthday_day: 13, birthday_month: 12, work_start: "2021-12-10", celebrate_birthday: true },
    { id: "c", name: "Cara", birthday_day: 10, birthday_month: 12, work_start: "2026-12-10", celebrate_birthday: false },
    { id: "d", name: "Dev", birthday_day: 29, birthday_month: 2, work_start: null, celebrate_birthday: true },
  ];
  const due = dueOn(people, new Date("2026-12-10T03:30:00Z"));
  assert.deepEqual(due.map((d) => `${d.name}:${d.kind}:${d.when}${d.years ? ":" + d.years : ""}`).sort(), ["Anna:birthday:today", "Ben:birthday:soon", "Ben:work_anniversary:today:5"]);
  assert.deepEqual(dueOn(people, new Date("2027-02-28T03:30:00Z")).map((d) => d.name), ["Dev"], "29 Feb on 28 Feb in a non-leap year");
});
test("CSV parsing", () => {
  const rows = parseCsv('﻿Name,Email,Slack ID,Birthday,Start date\r\n"Ana, Jr.",ana@x.io,U1,31/12,2020-01-02\r\nBen,,,,\n');
  assert.equal(rows.length, 2);
  assert.equal(rows[0].name, "Ana, Jr.");
  assert.equal(rows[0].slack_id, "U1");
  assert.equal(rows[0].start_date, "2020-01-02");
});

// ── Printing: routing, markup, SKUs, pixels ──
test("routing", () => {
  assert.deepEqual(routeFor("IN"), ["gelato", "prodigi"]);
  for (const c of ["GB", "US", "CA", "AU", "DE", "fr"]) assert.deepEqual(routeFor(c), ["prodigi", "gelato"], c);
  for (const c of ["AE", "SG", "RU", "BR"]) assert.deepEqual(routeFor(c), ["gelato", "prodigi"], c);
});
test("markup math", () => {
  assert.equal(withMarkup(10, 30), 13);
  assert.equal(withMarkup(10.01, 30), 14, "rounds up to a whole unit");
  assert.equal(withMarkup(100, 0), 100);
  assert.equal(withMarkup(7.5, -5), 8, "negative markup treated as 0");
  const q = totalQuote([{ provider: "prodigi", currency: "USD", items: 2.5, shipping: 4.99 }, { provider: "prodigi", currency: "USD", items: 2.5, shipping: 4.99 }], 30);
  assert.deepEqual([q.items, q.shipping, q.cost, q.price], [5, 9.98, 14.98, 20]);
  assert.throws(() => totalQuote([{ provider: "gelato", currency: "USD", items: 1, shipping: 1 }, { provider: "gelato", currency: "INR", items: 1, shipping: 1 }], 10));
});
test("SKUs and fallbacks", () => {
  const folded = { format: "folded", size: "5x7", paper: "standard", envelopes: true, orientation: "portrait" };
  assert.deepEqual(skusFor("prodigi", folded), { card: "GLOBAL-GRE-GLOS-7X5-BLA" });
  assert.equal(skusFor("gelato", folded), null, "Gelato has no envelope without an override");
  assert.deepEqual(skusFor("gelato", folded, { "gelato:envelope:5x7": "env-uid" })?.envelope, "env-uid");
  const flatA5 = { format: "flat", size: "a5", paper: "standard", envelopes: false, orientation: "portrait" };
  assert.equal(skusFor("prodigi", flatA5), null, "→ falls back to Gelato");
  assert.equal(skusFor("gelato", flatA5)?.card, "cards_pf_a5_pt_350-gsm-coated-silk_cl_4-4_ver");
  assert.equal(skusFor("prodigi", flatA5, { "prodigi:flat:a5:standard:portrait": "X" })?.card, "X");
});
test("print pixels ≥ 300 dpi with bleed", () => {
  assert.deepEqual(printPixels({ size: "a5", orientation: "portrait" }), { width: 1819, height: 2551 });
  assert.deepEqual(printPixels({ size: "5x7", orientation: "landscape" }), { width: 2173, height: 1571 });
});
test("input cleaning", () => {
  assert.equal(cleanProduct({ format: "folded", size: "a4", paper: "standard" }), null);
  assert.equal(cleanProduct({ format: "flat", size: "toString", paper: "standard" }), null);
  assert.equal(cleanAddress({ name: "A", line1: "1 St", city: "Goa", postcode: "403001", country: "india" }), null);
  assert.equal(cleanAddress({ name: "A", line1: "1 St", city: "Goa", postcode: "403001", country: "in" })?.country, "IN");
});

console.log(`\n${n} checks passed`);
