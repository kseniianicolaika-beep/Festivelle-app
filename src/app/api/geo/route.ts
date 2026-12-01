import { cors } from "@/lib/public-api";
import { regionFor } from "@/lib/entities";
import { currencyFor } from "@/lib/pricing";

// The visitor's country (from Vercel's edge, by IP) for festivelle.love and the studio: picks the region, currency
// and payment method shown first. Nothing is stored. Visitors can always switch by hand.
export async function GET(req: Request) {
  const country = (req.headers.get("x-vercel-ip-country") ?? "").toUpperCase() || null;
  const region = regionFor(country);
  return Response.json(
    { country, region, currency: currencyFor(country) },
    { headers: { ...cors(req), "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Cache-Control": "private, no-store" } },
  );
}
