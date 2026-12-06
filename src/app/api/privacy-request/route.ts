import { sql } from "@/lib/db";
import { allowAll, clientIp } from "@/lib/ratelimit";
import { EMAIL_RE, clean, preflight, readJson, reply } from "@/lib/public-api";
import { consented, recordConsent } from "@/lib/consent";
import { emailEnabled, sendEmail } from "@/lib/email";
import { brandedEmail, esc, OWNER_INBOX } from "@/lib/sequenzy";

// Guest / user personal-data requests (delete, access, correct) from /privacy-request.
// Stored in `inquiries` as kind 'contact' with payload.topic = 'privacy_request' (inquiries.kind has a CHECK
// constraint, so no new kind without a migration). The team is emailed in production only.
export const OPTIONS = preflight;

const TYPES = ["delete", "access", "correct"] as const;
type ReqType = (typeof TYPES)[number];

export async function POST(req: Request) {
  const b = await readJson(req);
  // Honeypot: bots fill the hidden field. Answer OK, store and send nothing.
  if (b && typeof b.hp === "string" && b.hp.trim()) return reply(req, { ok: true });
  const ip = clientIp(req);
  if (!(await allowAll([[`form:privacy:${ip}`, 5, 600], [`form:any:${ip}`, 30, 86400]])))
    return reply(req, { error: "Too many requests — please wait a few minutes and try again." }, 429);

  const lang = clean(b?.lang, 5) === "ru" ? "ru" : "en";
  const ru = lang === "ru";
  const name = clean(b?.name, 120), email = clean(b?.email, 254).toLowerCase();
  const link = clean(b?.link, 300), details = clean(b?.details, 2000);
  const type = (TYPES as readonly string[]).includes(clean(b?.type, 10)) ? (clean(b?.type, 10) as ReqType) : null;
  if (!name || !EMAIL_RE.test(email) || !type)
    return reply(req, { error: ru ? "Укажите имя, корректный email и тип запроса." : "Please add your name, a valid email and the type of request." }, 400);
  if (!consented(b?.consent))
    return reply(req, { error: ru ? "Пожалуйста, дайте согласие на обработку персональных данных, чтобы мы могли ответить." : "Please agree to the processing of your personal data so we can answer you." }, 400);

  try {
    await sql`INSERT INTO inquiries (kind, email, name, payload)
      VALUES ('contact', ${email}, ${name}, ${JSON.stringify({ topic: "privacy_request", type, link: link || null, details: details || null, lang, status: "new" })}::jsonb)`;
    await recordConsent({ kind: "personal_data", email, source: `privacy-request:${type}` });
    // Only the production deployment emails the team, so local runs and previews never send anything.
    if (process.env.VERCEL_ENV === "production" && (await emailEnabled())) {
      const label = { delete: "Delete my data", access: "Access (copy of my data)", correct: "Correct my data" }[type];
      await sendEmail(
        OWNER_INBOX(),
        `[Privacy request] ${label}: ${name}`,
        brandedEmail(`Privacy request: ${label}`, `<p style="font-family:Helvetica,Arial,sans-serif;font-size:13px;color:#9a7f78">${esc(name)} · ${esc(email)} · ${lang.toUpperCase()}</p>
<p style="font-size:15px;line-height:1.6">Celebration: ${link ? esc(link) : "not given"}</p>
${details ? `<p style="font-size:15px;line-height:1.6;white-space:pre-wrap">${esc(details)}</p>` : ""}
<p style="font-size:13px;color:#9a7f78">Answer within the legal deadline (152-FZ: 10 working days; DPDP: without undue delay). The request is listed in Admin → Privacy.</p>`),
      ).catch((e) => console.error("privacy request email", (e as Error).message.slice(0, 120)));
    }
    return reply(req, { ok: true });
  } catch (e) {
    console.error("privacy request failed", (e as Error).message.slice(0, 200));
    return reply(req, { error: ru ? "Что-то пошло не так — попробуйте ещё раз или напишите на kseniia@festivelle.love." : "Something went wrong — please try again, or write to kseniia@festivelle.love." }, 502);
  }
}
