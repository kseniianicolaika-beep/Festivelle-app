import { sql } from "@/lib/db";
import { verifiedBody } from "@/lib/slack/verify";

// Events API: the URL check, and app_uninstalled / tokens_revoked → the install (and its encrypted token) is deleted.
export async function POST(req: Request) {
  const raw = await verifiedBody(req);
  if (raw === null) return new Response("Invalid signature", { status: 401 });
  let b: { type?: string; challenge?: string; team_id?: string; event?: { type?: string; tokens?: { bot?: string[] } } };
  try { b = JSON.parse(raw); } catch { return new Response("Bad body", { status: 400 }); }
  if (b.type === "url_verification") return Response.json({ challenge: b.challenge });
  const t = b.event?.type;
  if (b.type === "event_callback" && b.team_id && (t === "app_uninstalled" || (t === "tokens_revoked" && (b.event?.tokens?.bot?.length ?? 0) > 0))) {
    await sql`DELETE FROM slack_installs WHERE team_id = ${b.team_id}`;
    console.log("slack", t, b.team_id);
  }
  return new Response(null, { status: 200 });
}
