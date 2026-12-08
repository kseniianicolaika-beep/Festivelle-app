import { allow, tooMany } from "@/lib/ratelimit";
import { printConfig, printCurrency, printEnabled, quotePrint } from "@/lib/print";
import { parsePrintBody } from "@/lib/print/request";

export const maxDuration = 60;

// Live price for the print-order form (nothing is stored). The price is recomputed on /api/print/orders.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const p = await parsePrintBody(b);
  if ("error" in p) return p.error;
  if (!(await allow(`print:quote:${p.user.id}`, 40, 600))) return tooMany();
  const cfg = await printConfig();
  if (!printEnabled(cfg)) return Response.json({ error: "Printing isn't connected yet — send us a request instead." }, { status: 400 });
  try {
    const q = await quotePrint(cfg, p.product, p.recipients, printCurrency(String(b.currency ?? "")));
    return Response.json({ quote: { provider: q.provider, currency: q.currency, items: q.items, shipping: q.shipping, cost: q.cost, price: q.price, quantity: p.quantity, shipments: p.recipients.length } });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
