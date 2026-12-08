import { requireWedding } from "@/lib/guard";
import { aiEnabled, completeText } from "@/lib/ai";
import { meter } from "@/lib/commerce";
import { allowAll, tooMany } from "@/lib/ratelimit";
import { displayNames, occasionInvite, occasionOf } from "@/lib/occasions";
import { formatDate } from "@/lib/profile";
import { defaultButton } from "@/lib/mass-mail";

export const maxDuration = 60;

const TONES = { elegant: "elegant and graceful", warm: "warm and heartfelt", fun: "playful and fun", formal: "formal and traditional" } as const;
const LENGTHS = { short: "2 short sentences", medium: "2 short paragraphs", long: "3 paragraphs" } as const;
const LANGS: Record<string, string> = { en: "English", ru: "Russian", hi: "Hindi", es: "Spanish", fr: "French", de: "German", it: "Italian", pt: "Portuguese", ar: "Arabic", uk: "Ukrainian", kk: "Kazakh", tr: "Turkish" };

// "Write it for me": an invitation e-mail (subject, body with {first_name}, button label) in the chosen tone,
// language and length, from the celebration's names, date, venue and story. Metered like every AI text
// (free daily allowance, then credits). Without AI it returns a ready-made draft so the host can still send.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const g = await requireWedding(id);
  if ("error" in g) return g.error;
  if (!(await allowAll([[`compose:${g.user.id}`, 30, 3600]]))) return tooMany();
  const b = (await req.json().catch(() => ({}))) as { tone?: string; lang?: string; length?: string; notes?: string };
  const tone = TONES[b.tone as keyof typeof TONES] ?? TONES.warm;
  const length = LENGTHS[b.length as keyof typeof LENGTHS] ?? LENGTHS.medium;
  const lang = LANGS[b.lang ?? ""] ? (b.lang as string) : "en";
  const p = g.wedding.profile;
  const names = displayNames(p);
  const fallback = draft(lang, names, formatDate(p.date, lang === "ru" ? "ru" : "en"), p.venue || p.city || "", occasionInvite({ ...p, language: lang === "ru" ? "ru" : "en" }));
  if (!(await aiEnabled())) return Response.json({ ...fallback, ai: false });
  if (!(await meter(g.user.id, "text"))) return Response.json({ error: "You’ve used today’s free AI. Add credits under Billing to keep writing.", needs: "credits" }, { status: 402 });
  const events = (p.events ?? []).slice(0, 6).map((e) => [e.name, e.date, e.time, e.venue].filter(Boolean).join(", ")).join("; ");
  const facts = [
    `Occasion: ${occasionOf(p)}`, `Hosts / honourees: ${names}`, p.date && `Date: ${p.date}`, (p.venue || p.city) && `Place: ${[p.venue, p.city].filter(Boolean).join(", ")}`,
    events && `Events: ${events}`, p.tradition && `Tradition: ${p.tradition}`, p.story && `Their story: ${p.story.slice(0, 800)}`, p.inviteLine && `Invitation line on the card: ${p.inviteLine}`,
    b.notes && `Extra wishes from the hosts: ${String(b.notes).slice(0, 400)}`,
  ].filter(Boolean).join("\n");
  try {
    const text = await completeText([
      { role: "system", content: `You write personal invitation e-mails for Festivelle hosts. Write in ${LANGS[lang]}, ${tone}, ${length}. The e-mail is sent from the hosts to each guest. Start the body with a greeting that uses the literal placeholder {first_name} (never invent a guest name). Mention the names, the date and the place naturally; weave in one detail from their story if given. The e-mail already shows the invitation card and a button to the event website with the guest's personal RSVP — invite the guest to open it and reply, but never write links or URLs. No emojis unless the tone is fun (at most two). Sign off with the hosts' names. Reply as JSON: {"subject": "...", "body": "plain text, paragraphs separated by a blank line", "button": "2-4 word button label"}.` },
      { role: "user", content: facts },
    ], { json: true, temperature: 0.8, maxTokens: 900 });
    const j = text ? JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) : null;
    const subject = String(j?.subject ?? "").trim().slice(0, 200), body = String(j?.body ?? "").trim().slice(0, 5000), button = String(j?.button ?? "").trim().slice(0, 40);
    if (!subject || !body) return Response.json({ ...fallback, ai: false });
    return Response.json({ subject, body, button: button || fallback.button, ai: true });
  } catch (e) {
    console.warn("compose", (e as Error).message.slice(0, 200));
    return Response.json({ ...fallback, ai: false });
  }
}

function draft(lang: string, names: string, date: string, place: string, line: string) {
  if (lang === "ru") {
    return {
      subject: `${names} — приглашение`,
      body: `Дорогой(ая) {first_name},\n\n${line}${date ? ` — ${date}` : ""}${place ? `, ${place}` : ""}.\n\nВсе подробности — в приглашении. Пожалуйста, откройте его и ответьте, сможете ли вы прийти.\n\nС любовью,\n${names}`,
      button: defaultButton("ru"),
    };
  }
  return {
    subject: `${names} — you’re invited`,
    body: `Dear {first_name},\n\n${line}${date ? ` on ${date}` : ""}${place ? ` at ${place}` : ""}.\n\nEverything you need is in the invitation — please open it and let us know if you can join us.\n\nWith love,\n${names}`,
    button: defaultButton("en"),
  };
}
