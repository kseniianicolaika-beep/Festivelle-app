// Checks for contact import parsing (CSV with mapping, vCard). Run: node scripts/check-contacts-parse.mjs
// (Node 22.6+ strips the TypeScript types of the imported module.)
import assert from "node:assert/strict";
import { parseCsvRows, detectDelimiter, guessMapping, hasHeader, mapRows, dedupeContacts, parseVcards, parseDate } from "../src/lib/contacts-parse.ts";

// CSV: BOM, semicolons, quotes, embedded newline + delimiter, Russian headers, blank row
const csv1 = "﻿Имя;Эл. почта;Телефон;Группы;День рождения\r\n\"Ольга; Иванова\";OLGA@Example.ru;+7 916 123-45-67;Семья|Друзья;15.03.1990\r\n\"Пётр \"\"Петя\"\"\nСидоров\";petr@example.ru;;;--0704\r\n;;;;\r\n";
assert.equal(detectDelimiter(csv1), ";");
const rows = parseCsvRows(csv1);
assert.equal(rows.length, 3);
assert.equal(rows[1][0], "Ольга; Иванова");
assert.equal(rows[2][0], 'Пётр "Петя"\nСидоров');
assert.ok(hasHeader(rows));
const map = guessMapping(rows[0]);
assert.deepEqual(map, ["first_name", "email", "phone", "groups", "birthday"]);
const cs = mapRows(rows.slice(1), map);
assert.equal(cs.length, 2);
assert.equal(cs[0].email, "olga@example.ru");
assert.equal(cs[0].phone, "+79161234567");
assert.deepEqual(cs[0].groups, ["Семья", "Друзья"]);
assert.equal(cs[0].birthday, "1990-03-15");
assert.equal(cs[1].birthday, "1904-07-04");
assert.equal(cs[1].name, 'Пётр "Петя" Сидоров');

// Google Contacts CSV export, commas; invalid rows dropped; duplicates merged
const g = "Name,Given Name,Family Name,E-mail 1 - Value,Phone 1 - Value,Group Membership,Birthday\nAnna Smith,Anna,Smith,anna@x.com,555-123-4567,* myContacts ::: Family,1988-11-02\nNo Email,,,,,,\n,,,bad-email,,,\nAnna S,,,ANNA@x.com,,Friends,\n";
const gr = parseCsvRows(g);
assert.equal(detectDelimiter(g), ",");
assert.deepEqual(guessMapping(gr[0]), ["name", "first_name", "last_name", "email", "phone", "groups", "birthday"]);
const gc = mapRows(gr.slice(1), guessMapping(gr[0]));
assert.equal(gc.length, 3);
assert.deepEqual(gc[0].groups, ["Family"]);
const dd = dedupeContacts(gc);
assert.equal(dd.length, 2);
assert.deepEqual(dd[0].groups, ["Family", "Friends"]);
assert.equal(hasHeader([["Anna", "anna@x.com"]]), false);
// Tab-separated
assert.deepEqual(parseCsvRows("name\temail\nA\ta@x.com"), [["name", "email"], ["A", "a@x.com"]]);
// Row cap
assert.equal(mapRows(Array.from({ length: 6000 }, (_, i) => [`P${i}`]), ["name"]).length, 5000);

// Dates
assert.equal(parseDate("31.04.1990"), null);
assert.equal(parseDate("03/25/1990"), "1990-03-25");
assert.equal(parseDate("19900315"), "1990-03-15");
assert.equal(parseDate("15 March 1990"), "1990-03-15");
assert.equal(parseDate("Mar 15, 1990"), "1990-03-15");
assert.equal(parseDate("--02-29"), "1904-02-29");
assert.equal(parseDate("1990-03-15T00:00:00Z"), "1990-03-15");
assert.equal(parseDate("someday"), null);

// vCard 3.0 + 2.1 quoted-printable + 4.0 + folded lines + CATEGORIES + ANNIVERSARY + empty card
const v = "BEGIN:VCARD\r\nVERSION:3.0\r\nN:Ivanova;Olga;;;\r\nFN:Olga Ivanova\r\nEMAIL;TYPE=INTERNET;TYPE=HOME:olga@example.ru\r\nTEL;TYPE=CELL:+7 916 000 11 22\r\nBDAY:1990-03-15\r\nCATEGORIES:Family,Wedding\\, close\r\nNOTE:Line one\\nline two that is\r\n  folded\r\nEND:VCARD\r\n"
  + "BEGIN:VCARD\r\nVERSION:2.1\r\nN;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=D0=9F=D0=B5=D1=82=D1=80=D0=BE=D0=B2;=D0=9F=D1=91=D1=82=D1=80;;;\r\nTEL;CELL:89160001122\r\nBDAY:--0704\r\nEND:VCARD\r\n"
  + "BEGIN:VCARD\r\nVERSION:4.0\r\nFN:Mark\r\nitem1.EMAIL;type=pref:mark@x.com\r\nANNIVERSARY:20150620\r\nEND:VCARD\r\n"
  + "BEGIN:VCARD\r\nVERSION:3.0\r\nEND:VCARD\r\n";
const vc = parseVcards(v);
assert.equal(vc.length, 3);
assert.equal(vc[0].name, "Olga Ivanova");
assert.equal(vc[0].email, "olga@example.ru");
assert.equal(vc[0].phone, "+79160001122");
assert.equal(vc[0].birthday, "1990-03-15");
assert.deepEqual(vc[0].groups, ["Family", "Wedding, close"]);
assert.equal(vc[0].notes, "Line one\nline two that is folded");
assert.equal(vc[1].name, "Пётр Петров");
assert.equal(vc[1].birthday, "1904-07-04");
assert.equal(vc[2].email, "mark@x.com");
assert.equal(vc[2].anniversary, "2015-06-20");
assert.equal(parseVcards(Array.from({ length: 6000 }, (_, i) => `BEGIN:VCARD\nFN:P${i}\nEND:VCARD`).join("\n")).length, 5000);

console.log("✓ contact parsing checks passed");
