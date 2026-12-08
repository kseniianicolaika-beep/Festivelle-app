import { verifiedBody } from "@/lib/slack/verify";
import { handleInteraction } from "@/lib/slack/handlers";

export const maxDuration = 30;

// Buttons and modal submissions: form-encoded `payload=<json>`.
export async function POST(req: Request) {
  const raw = await verifiedBody(req);
  if (raw === null) return new Response("Invalid signature", { status: 401 });
  let payload;
  try { payload = JSON.parse(new URLSearchParams(raw).get("payload") ?? ""); } catch { return new Response("Bad payload", { status: 400 }); }
  return handleInteraction(payload);
}
