import { sql, type Wedding } from "./db";
import { brandedEmail, esc, sendTransactional, sequenzyEnabled } from "./sequenzy";
import { formatDate, type Profile, type WeddingEvent } from "./profile";
import { displayNames } from "./occasions";
import { siteUrl } from "./commerce";
import { unsubscribeUrl } from "./lifecycle";

// RSVP notifications: a confirmation to the guest (when they left an email) and a "new reply" note to the hosts.
// Calendar helpers are shared with /api/rsvp/ics. Times are "floating" (no time zone): the event happens at the
// local time written on the invitation, wherever the guest's calendar is.

export type RsvpRow = {
  id: string; guest_name: string; email: string | null; phone: string | null; attending: boolean; party_size: number;
  message: string | null; events: Record<string, boolean> | null; meal: string | null; dietary: string | null; plus_one_name: string | null;
};

type CalEvent = { title: string; date: string; time?: string; venue?: string };

/** Parse "18:30", "6 pm", "6:30PM" → [h, m]; null when there is no usable time. */
function parseTime(time?: string): [number, number] | null {
  const m = time?.match(/(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?/i);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (m[3]?.toLowerCase() === "pm" && h < 12) h += 12;
  if (m[3]?.toLowerCase() === "am" && h === 12) h = 0;
  return h < 24 && min < 60 ? [h, min] : null;
}
const isoDay = (d?: string) => (d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null);
const pad = (n: number) => String(n).padStart(2, "0");
const nextDay = (d: string) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10); };

/** Start/end stamps: timed events last 4 hours; without a time the event is all-day. */
function span(e: CalEvent): { allDay: boolean; start: string; end: string } {
  const t = parseTime(e.time);
  const day = e.date.replace(/-/g, "");
  if (!t) return { allDay: true, start: day, end: nextDay(e.date).replace(/-/g, "") };
  const startMin = t[0] * 60 + t[1];
  const endMin = startMin + 240;
  const endDay = endMin >= 1440 ? nextDay(e.date).replace(/-/g, "") : day;
  const em = endMin % 1440;
  return { allDay: false, start: `${day}T${pad(t[0])}${pad(t[1])}00`, end: `${endDay}T${pad(Math.floor(em / 60))}${pad(em % 60)}00` };
}

/** The celebration's dated events (or the main date), optionally only the ones a guest is invited to / attends. */
export function calendarEvents(p: Profile, only?: (name: string) => boolean): CalEvent[] {
  const names = displayNames(p);
  const evs = (p.events ?? []).filter((e): e is WeddingEvent & { date: string } => !!isoDay(e.date) && (!only || only(e.name)));
  if (evs.length) return evs.map((e) => ({ title: `${e.name} — ${names}`, date: e.date, time: e.time, venue: e.venue || p.venue || p.city }));
  const d = isoDay(p.date);
  const first = p.events?.[0];
  return d ? [{ title: names, date: d, time: first?.time, venue: p.venue || first?.venue || p.city }] : [];
}

export function googleCalendarUrl(e: CalEvent, details?: string) {
  const s = span(e);
  const q = new URLSearchParams({ action: "TEMPLATE", text: e.title, dates: `${s.start}/${s.end}` });
  if (e.venue) q.set("location", e.venue);
  if (details) q.set("details", details);
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

const icsEsc = (s: string) => s.replace(/[\\;,]/g, (c) => "\\" + c).replace(/\r?\n/g, "\\n");
/** Fold lines longer than 75 octets (RFC 5545). */
const fold = (line: string) => {
  const out: string[] = [];
  let cur = "";
  for (const ch of line) {
    if (Buffer.byteLength(cur + ch) > 73) { out.push(cur); cur = " " + ch; } else cur += ch;
  }
  return [...out, cur].join("\r\n");
};

export function icsFor(slug: string, p: Profile, events: CalEvent[], url?: string) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Festivelle//RSVP//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${icsEsc(displayNames(p))}`];
  events.forEach((e, i) => {
    const s = span(e);
    lines.push("BEGIN:VEVENT", `UID:${slug}-${i}-${e.date}@festivelle.love`, `DTSTAMP:${stamp}`,
      s.allDay ? `DTSTART;VALUE=DATE:${s.start}` : `DTSTART:${s.start}`, s.allDay ? `DTEND;VALUE=DATE:${s.end}` : `DTEND:${s.end}`,
      `SUMMARY:${icsEsc(e.title)}`, ...(e.venue ? [`LOCATION:${icsEsc(e.venue)}`] : []), ...(url ? [`URL:${url}`, `DESCRIPTION:${icsEsc(url)}`] : []), "END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

const COPY = {
  en: {
    subjectYes: (n: string) => `You're coming to ${n} — reply received`,
    subjectNo: (n: string) => `Your reply to ${n} is saved`,
    hi: (g: string) => `Dear ${g},`,
    yes: "Thank you — you're on the list! Here is what you told the hosts:",
    no: "Thank you for letting the hosts know. We're sorry you can't make it. Here is your reply:",
    attending: "Attending", yesV: "Yes", noV: "No, can't come", party: "Party size", events: "Events", meal: "Meal", dietary: "Dietary needs", plusOne: "Guest", phone: "Phone", message: "Message",
    when: "When", where: "Where", add: "Add to Google Calendar", ics: "Download calendar file (.ics)", change: "Change my reply", site: "Open the celebration page",
    note: "Plans changed? You can update your reply at any time from the celebration page.",
    hostSubject: (g: string, n: string, yes: boolean) => `${yes ? "✓" : "✗"} ${g} replied to ${n}`,
    hostLead: (g: string, yes: boolean) => yes ? `<b>${g}</b> is coming.` : `<b>${g}</b> can't come.`,
    hostOpen: "See all replies", hostUnsub: "Don't want these emails?", hostUnsubLink: "Unsubscribe",
    email: "Email",
  },
  ru: {
    subjectYes: (n: string) => `Вы придёте: ${n} — ответ получен`,
    subjectNo: (n: string) => `Ваш ответ сохранён: ${n}`,
    hi: (g: string) => `${g}, здравствуйте!`,
    yes: "Спасибо — вы в списке гостей! Вот что вы передали хозяевам праздника:",
    no: "Спасибо, что сообщили. Жаль, что не получится прийти. Ваш ответ:",
    attending: "Придёте", yesV: "Да", noV: "Нет, не смогу", party: "Сколько гостей", events: "События", meal: "Еда", dietary: "Ограничения в питании", plusOne: "Спутник", phone: "Телефон", message: "Сообщение",
    when: "Когда", where: "Где", add: "Добавить в Google Календарь", ics: "Скачать файл календаря (.ics)", change: "Изменить ответ", site: "Открыть страницу праздника",
    note: "Планы изменились? Ответ можно поменять в любой момент на странице праздника.",
    hostSubject: (g: string, n: string, yes: boolean) => `${yes ? "✓" : "✗"} ${g} ответил(а): ${n}`,
    hostLead: (g: string, yes: boolean) => yes ? `<b>${g}</b> придёт.` : `<b>${g}</b> не сможет прийти.`,
    hostOpen: "Все ответы", hostUnsub: "Не хотите получать такие письма?", hostUnsubLink: "Отписаться",
    email: "Email",
  },
};

const P = (s: string) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.55">${s}</p>`;
const btn = (href: string, label: string, dark = true) =>
  `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 10px 0;${dark ? "background:#7a1f35;color:#fff7f0" : "background:#fff;color:#7a1f35;border:1px solid #d9bfb2"};text-decoration:none;border-radius:999px;padding:11px 20px;font-family:Helvetica,Arial,sans-serif;font-size:14px">${esc(label)}</a>`;
function table(rows: [string, string | null | undefined][]) {
  const r = rows.filter(([, v]) => v != null && String(v).trim() !== "");
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:6px 0 20px;border-collapse:collapse;font-family:Helvetica,Arial,sans-serif;font-size:14px">${r
    .map(([k, v]) => `<tr><td style="padding:7px 12px 7px 0;color:#9a7f78;vertical-align:top;white-space:nowrap;border-bottom:1px solid #f0e0d4">${esc(k)}</td><td style="padding:7px 0;border-bottom:1px solid #f0e0d4">${esc(String(v))}</td></tr>`)
    .join("")}</table>`;
}

function answerRows(L: (typeof COPY)["en"], r: RsvpRow, withContact: boolean): [string, string | null | undefined][] {
  const evs = r.events ? Object.entries(r.events).filter(([, v]) => v).map(([k]) => k).join(", ") : null;
  return [
    [L.attending, r.attending ? L.yesV : L.noV],
    ...(withContact ? ([[L.email, r.email], [L.phone, r.phone]] as [string, string | null][]) : ([[L.phone, r.phone]] as [string, string | null][])),
    [L.party, r.attending ? String(r.party_size) : null],
    [L.events, r.attending ? evs : null],
    [L.plusOne, r.plus_one_name],
    [L.meal, r.meal],
    [L.dietary, r.dietary],
    [L.message, r.message],
  ];
}

type W = Pick<Wedding, "id" | "slug" | "subdomain" | "custom_domain" | "workspace_id" | "owner_id" | "profile">;

/** Sends both emails. Never throws: an email problem must not fail the RSVP. */
export async function sendRsvpEmails(w: W, r: RsvpRow, opts: { origin: string; guestToken?: string | null; appOrigin: string }) {
  try {
    if (!(await sequenzyEnabled())) return;
  } catch (e) { console.error("rsvp email: config", e); return; }
  const p = w.profile;
  const lang: "en" | "ru" = p.language === "ru" ? "ru" : "en";
  const L = COPY[lang];
  const names = displayNames(p);
  const site = siteUrl(w, opts.origin);
  const back = opts.guestToken ? `${site}${site.includes("?") ? "&" : "?"}g=${opts.guestToken}` : site;
  const icsUrl = `${opts.appOrigin}/api/rsvp/ics?slug=${encodeURIComponent(w.slug)}${opts.guestToken ? `&g=${opts.guestToken}` : ""}`;

  // 1) Guest confirmation.
  if (r.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)) {
    try {
      const picked = r.events && Object.values(r.events).some(Boolean) ? (n: string) => r.events![n] === true || !(n in r.events!) : undefined;
      const evs = calendarEvents(p, r.attending ? picked : undefined);
      const whenRows: [string, string][] = evs.length
        ? evs.map((e) => [e.title.split(" — ")[0] === names ? L.when : e.title.split(" — ")[0], [formatDate(e.date, p.language), e.time, e.venue].filter(Boolean).join(" · ")])
        : [[L.when, [formatDate(p.date, p.language), p.venue || p.city].filter(Boolean).join(" · ")]];
      const cal = r.attending && evs.length
        ? `<p style="margin:4px 0 6px">${evs.slice(0, 4).map((e) => btn(googleCalendarUrl(e, site), evs.length > 1 ? `${L.add}: ${e.title.split(" — ")[0]}` : L.add, false)).join("")}${btn(icsUrl, L.ics, false)}</p>`
        : "";
      const html = brandedEmail(names,
        P(esc(L.hi(r.guest_name))) + P(r.attending ? L.yes : L.no) + table(answerRows(L, r, false)) + table(whenRows) + cal +
        `<p style="margin:18px 0 6px">${btn(back, L.change)}</p>` +
        `<p style="margin:10px 0 0;font-family:Helvetica,Arial,sans-serif;font-size:12px;color:#9a7f78">${esc(L.note)}</p>`, lang);
      await sendTransactional({ to: r.email, subject: r.attending ? L.subjectYes(names) : L.subjectNo(names), html, idempotencyKey: `rsvp-guest-${r.id}` });
    } catch (e) { console.error("rsvp email: guest confirmation failed", e); }
  }

  // 2) Hosts: the celebration owner + owners/admins/designers of its workspace with an email, minus unsubscribed.
  try {
    const hosts = (await sql`
      SELECT DISTINCT lower(m.email) AS email FROM members m
      LEFT JOIN email_prefs ep ON ep.email = lower(m.email)
      WHERE m.workspace_id = ${w.workspace_id} AND m.email IS NOT NULL AND m.email <> ''
        AND (m.user_id = ${w.owner_id} OR m.role IN ('owner', 'admin', 'designer'))
        AND COALESCE(ep.unsubscribed, false) = false
      LIMIT 10`) as { email: string }[];
    for (const h of hosts) {
      try {
        const unsub = await unsubscribeUrl(h.email);
        const html = brandedEmail(L.hostSubject(r.guest_name, names, r.attending),
          P(L.hostLead(esc(r.guest_name), r.attending)) + table(answerRows(L, r, true)) +
          `<p style="margin:18px 0 6px">${btn(`${opts.appOrigin}/studio/${w.id}/guests`, L.hostOpen)}</p>` +
          `<p style="margin:18px 0 0;font-family:Helvetica,Arial,sans-serif;font-size:12px;color:#9a7f78">${esc(L.hostUnsub)} <a href="${esc(unsub)}" style="color:#7a1f35">${esc(L.hostUnsubLink)}</a></p>`, lang);
        await sendTransactional({ to: h.email, subject: L.hostSubject(r.guest_name, names, r.attending), html, idempotencyKey: `rsvp-host-${r.id}-${h.email}`, ...(r.email ? { replyTo: r.email } : {}) });
      } catch (e) { console.error("rsvp email: host notification failed", e); }
    }
  } catch (e) { console.error("rsvp email: host lookup failed", e); }
}
