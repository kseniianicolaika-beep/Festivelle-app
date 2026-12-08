import { createHash, timingSafeEqual } from "node:crypto";
import { sql } from "@/lib/db";
import { printConfig, refreshPrintOrder } from "@/lib/print";

const digest = (s: string) => createHash("sha256").update(s).digest();

// Status callbacks from Gelato (order_status_updated, set up in the Gelato dashboard) and Prodigi (callbackUrl per
// order). Neither signs its webhooks, so the URL carries ?token=<print_webhook_secret> and the order is always
// re-read from the provider's API — the body only tells us which order to look at.
export async function POST(req: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  if (provider !== "gelato" && provider !== "prodigi") return new Response("Not found", { status: 404 });
  const cfg = await printConfig();
  const token = new URL(req.url).searchParams.get("token") ?? "";
  if (!cfg.webhookSecret || !timingSafeEqual(digest(token), digest(cfg.webhookSecret))) return new Response("Unauthorized", { status: 401 });
  const p = cfg.providers[provider];
  if (!p) return new Response("Not configured", { status: 503 });
  const body = await req.json().catch(() => null);
  const { providerOrderId, reference } = p.parseWebhook(body);
  // Our reference is "<print order id>-<shipment #>"; fall back to looking the provider id up.
  let id = reference?.match(/^([0-9a-f-]{36})-\d+$/i)?.[1] ?? null;
  if (!id && providerOrderId) {
    const [r] = (await sql`SELECT id FROM print_orders WHERE provider = ${provider} AND ${providerOrderId} = ANY(string_to_array(provider_order_id, ','))`) as { id: string }[];
    id = r?.id ?? null;
  }
  if (!id) return new Response(null, { status: 200 });
  const [own] = (await sql`SELECT id FROM print_orders WHERE id = ${id} AND provider = ${provider}`) as { id: string }[];
  if (own) await refreshPrintOrder(own.id).catch((e) => console.error("print webhook", provider, (e as Error).message.slice(0, 200)));
  return new Response(null, { status: 200 });
}
