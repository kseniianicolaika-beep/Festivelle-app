import { cookies } from "next/headers";
import { sql, getWeddingForUser } from "@/lib/db";
import { currentUser } from "@/lib/auth/server";
import { isAdmin } from "@/lib/admin";
import { quote } from "@/lib/commerce";
import { CURRENCIES, type Currency } from "@/lib/pricing";
import { cleanPhone, createPayment, needsPhone, providersFor, PROVIDERS, type ProviderId } from "@/lib/payments";
import { appUrl } from "@/lib/guard";
import { allow, tooMany } from "@/lib/ratelimit";
import { sellerFor, TERMS_VERSION } from "@/lib/entities";
import { recordConsent } from "@/lib/consent";

async function context(req: Request, b: Record<string, unknown>) {
  const user = await currentUser();
  if (!user) return { error: Response.json({ error: "Please sign in first." }, { status: 401 }) } as const;
  const currency = (CURRENCIES.includes(b.currency as Currency) ? b.currency : "USD") as Currency;
  const wedding = typeof b.weddingId === "string" && b.weddingId ? await getWeddingForUser(b.weddingId, user) : null;
  if (b.weddingId && !wedding) return { error: Response.json({ error: "Not found" }, { status: 404 }) } as const;
  const ref = (await cookies()).get("fv_ref")?.value ?? null;
  const q = await quote(String(b.product ?? ""), currency, wedding, typeof b.promo === "string" && b.promo ? b.promo : null, ref, user.id);
  const admin = isAdmin(user);
  return { user, wedding, currency, q, admin } as const;
}

// Preview a price (with promo) and the payment methods available for that currency.
export async function GET(req: Request) {
  const b = Object.fromEntries(new URL(req.url).searchParams);
  const c = await context(req, b);
  if ("error" in c) return c.error;
  // Price/promo previews: generous for people, useless for guessing promo codes.
  if (!(await allow(`checkout:get:${c.user.id}`, 60, 600))) return tooMany();
  if ("error" in c.q) return Response.json({ error: c.q.error }, { status: 400 });
  const providers = (await providersFor(c.currency, c.admin)).map((id) => ({ id, ...PROVIDERS[id], enabled: undefined, currencies: undefined }));
  return Response.json({ quote: c.q, providers });
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const c = await context(req, b);
  if ("error" in c) return c.error;
  if (!(await allow(`checkout:post:${c.user.id}`, 15, 600))) return tooMany();
  if ("error" in c.q) return Response.json({ error: c.q.error }, { status: 400 });
  // Paying = accepting the seller's offer / terms (recorded on the order with the version shown).
  if (b.accept !== true) return Response.json({ error: "Please accept the terms first." }, { status: 400 });
  const provider = b.provider as ProviderId;
  if (!(await providersFor(c.currency, c.admin)).includes(provider)) return Response.json({ error: "That payment method isn’t available for this currency." }, { status: 400 });
  const phone = cleanPhone(b.phone);
  if (needsPhone(provider, c.currency) && !phone) return Response.json({ error: "Please add your mobile number with country code — card payments in USD need it.", needPhone: true }, { status: 400 });
  const q = c.q;
  const amountMinor = Math.round(q.amount * 100);
  const commission = Math.round((amountMinor * q.commissionPct) / 100);
  // Limited codes: reserve one use atomically now, so simultaneous checkouts can't exceed max_uses.
  // (Released again if the payment fails, or by the daily cron if the order is never paid.)
  let claimed = false;
  if (q.promo) {
    const r = (await sql`UPDATE promos SET uses = uses + 1 WHERE code = ${q.promo} AND max_uses IS NOT NULL AND uses < max_uses RETURNING code`) as unknown[];
    const [limited] = (await sql`SELECT max_uses FROM promos WHERE code = ${q.promo}`) as { max_uses: number | null }[];
    if (limited?.max_uses != null && !r.length) return Response.json({ error: "That code has just been used up." }, { status: 400 });
    claimed = r.length > 0;
  }
  const [order] = (await sql`
    INSERT INTO orders (user_id, email, wedding_id, product, description, currency, amount_minor, list_minor, promo_code, partner_id, commission_minor, provider, promo_claimed, seller, terms_version, terms_accepted_at)
    VALUES (${c.user.id}, ${c.user.email}, ${c.wedding?.id ?? null}, ${q.product}, ${q.description}, ${q.currency}, ${amountMinor}, ${Math.round(q.list * 100)}, ${q.promo ?? null}, ${q.partnerId ?? null}, ${commission}, ${provider}, ${claimed}, ${sellerFor(q.currency)}, ${TERMS_VERSION}, now())
    RETURNING id`) as { id: string }[];

  await recordConsent({ kind: "checkout", userId: c.user.id, email: c.user.email, weddingId: c.wedding?.id ?? null, source: `order:${order.id}` });
  // 100% promo codes: nothing to charge.
  if (amountMinor === 0) return Response.json({ url: `/api/payments/return?order=${order.id}&free=1` });
  try {
    const p = await createPayment(provider, { id: order.id, currency: q.currency, amount_minor: amountMinor, description: q.description, email: c.user.email, name: c.user.name || c.user.email?.split("@")[0] || null, phone }, appUrl(req));
    await sql`UPDATE orders SET provider_ref = ${p.ref} WHERE id = ${order.id}`;
    return Response.json({ url: p.url });
  } catch (e) {
    const [f] = (await sql`UPDATE orders SET status = 'failed', promo_claimed = false WHERE id = ${order.id} AND promo_claimed RETURNING promo_code`) as { promo_code: string }[];
    if (f) await sql`UPDATE promos SET uses = GREATEST(uses - 1, 0) WHERE code = ${f.promo_code}`;
    else await sql`UPDATE orders SET status = 'failed' WHERE id = ${order.id}`;
    console.error("checkout", e);
    return Response.json({ error: "The payment provider didn’t respond. Please try again or choose another method." }, { status: 502 });
  }
}
