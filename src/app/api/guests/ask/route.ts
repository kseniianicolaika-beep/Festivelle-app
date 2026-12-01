import { getWeddingBySlug, sql } from "@/lib/db";
import { guestAllowance, isExpired } from "@/lib/commerce";
import { allowAll, clientIp, tooMany } from "@/lib/ratelimit";
import { stripNul } from "@/lib/public-api";
import { answerGuest } from "@/lib/guest-ai";
import type { Design } from "@/lib/templates";

export const maxDuration = 45;

// Guest concierge: answers from the hosts' details only. Guests are anonymous, so this never touches the
// hosts' purchased AI credits: each celebration has its own daily guest allowance, plus per-visitor limits.
export async function POST(req: Request) {
  const b = stripNul(await req.json().catch(() => ({})));
  const question = String(b.question ?? "").trim().slice(0, 500);
  if (!question) return Response.json({ error: "Ask anything about the celebration." }, { status: 400 });
  const w = await getWeddingBySlug(String(b.slug ?? ""));
  if (!w?.published || isExpired(w)) return Response.json({ error: "Not available." }, { status: 404 });
  if (!(await allowAll([[`ask:ip:${clientIp(req)}`, 20, 3600], [`ask:ipw:${clientIp(req)}:${w.id}`, 60, 86400]]))) return tooMany();
  if (!(await guestAllowance(w.id).catch(() => false))) return Response.json({ answer: null, fallback: true });
  const [site] = (await sql`SELECT design FROM documents WHERE wedding_id = ${w.id} AND kind = 'website' ORDER BY position LIMIT 1`) as { design: Design }[];
  const guest = typeof b.g === "string" && b.g ? ((await sql`SELECT name FROM guests WHERE wedding_id = ${w.id} AND token = ${b.g}`) as { name: string }[])[0]?.name : null;
  const answer = await answerGuest(w.profile, question, site?.design.texts?.body, guest);
  return Response.json({ answer, fallback: !answer });
}
