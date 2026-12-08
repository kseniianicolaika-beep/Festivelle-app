import { verifiedBody } from "@/lib/slack/verify";
import { handleCommand } from "@/lib/slack/handlers";

export const maxDuration = 30;

// /festivelle slash command (application/x-www-form-urlencoded). Answers within 3 s; slow work runs in after().
export async function POST(req: Request) {
  const raw = await verifiedBody(req);
  if (raw === null) return new Response("Invalid signature", { status: 401 });
  return handleCommand(new URLSearchParams(raw));
}
