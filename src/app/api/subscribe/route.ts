import { sql } from "@/lib/db";
import { addSubscriber, sequenzyEnabled } from "@/lib/sequenzy";
import { EMAIL_RE, clean, preflight, readJson, reply, screen, screened } from "@/lib/public-api";
import { consented, recordConsent } from "@/lib/consent";

// Newsletter ("Stay Updated") — subscriber goes to Sequenzy, a copy is kept in Neon.
export const OPTIONS = preflight;

export async function POST(req: Request) {
  const b = await readJson(req);
  const s = await screen(req, b, "subscribe");
  if (s !== "ok") return screened(req, s);
  const email = clean(b?.email, 254).toLowerCase();
  if (!EMAIL_RE.test(email)) return reply(req, { error: "Please enter a valid email address." }, 400);
  if (!consented(b?.consent)) return reply(req, { error: "Please agree to the processing of your personal data." }, 400);
  // The newsletter is marketing, so it needs its own box too. (Older copies of the site sent one combined box,
  // "I agree to receive the newsletter and to the processing…", without a separate `marketing` field.)
  if (b?.marketing !== undefined && !consented(b.marketing)) return reply(req, { error: "Please agree to receive the newsletter." }, 400);
  const lang = clean(b?.lang, 5) === "ru" ? "ru" : "en";
  const region = ["IN", "RU", "INTL"].includes(clean(b?.region, 5)) ? clean(b?.region, 5) : "INTL";
  try {
    await sql`INSERT INTO inquiries (kind, email, payload) VALUES ('newsletter', ${email}, ${JSON.stringify({ lang, region })}::jsonb)`;
    await recordConsent({ kind: "newsletter", email, source: clean(b?.page, 200) || "festivelle.love" });
    await recordConsent({ kind: "personal_data", email, source: `newsletter:${clean(b?.page, 180) || "festivelle.love"}` });
    await recordConsent({ kind: "marketing", email, source: `newsletter:${clean(b?.page, 180) || "festivelle.love"}` });
    if (await sequenzyEnabled()) await addSubscriber({ email, tags: ["newsletter", `lang-${lang}`, `region-${region.toLowerCase()}`], attributes: { language: lang, region, source: "festivelle.love" } });
    return reply(req, { ok: true });
  } catch (e) {
    console.error("subscribe failed", (e as Error).message.slice(0, 200));
    return reply(req, { error: "We couldn't subscribe you just now — please try again in a moment." }, 502);
  }
}
