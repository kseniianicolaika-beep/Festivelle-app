import { NextResponse, type NextRequest } from "next/server";

// The app's own hosts pass through. Everything else is a celebration site:
//  • <subdomain>.ROOT_DOMAIN — personal links, e.g. anna-mark.<ROOT_DOMAIN> (not configured in production yet)
//  • a host's custom domain (connected through the Vercel Domains API)
const APP_HOST = /(^localhost(:\d+)?$)|(\.vercel\.app$)/;

export function proxy(req: NextRequest) {
  const host = (req.headers.get("host") ?? "").toLowerCase();
  const root = (process.env.ROOT_DOMAIN ?? "").toLowerCase();
  const own = (process.env.APP_HOSTS ?? "").split(",").map((h) => h.trim()).filter(Boolean);
  if (root) own.push(root, `www.${root}`, `app.${root}`);
  if (!host || APP_HOST.test(host) || own.includes(host)) {
    // ?lang= also reaches this request's server components (lib/ui-lang.ts reads x-fv-lang).
    const lang = req.nextUrl.searchParams.get("lang");
    const h = new Headers(req.headers);
    h.delete("x-fv-lang");
    if (lang === "ru" || lang === "en") h.set("x-fv-lang", lang);
    return withCountry(req, NextResponse.next({ request: { headers: h } }));
  }
  if (req.nextUrl.pathname === "/") return NextResponse.rewrite(new URL(`/d/${encodeURIComponent(host)}${req.nextUrl.search}`, req.url));
  return NextResponse.next();
}

// The studio reads fv-country (Vercel's IP country) to open checkout in the right currency and payment method:
// Russia → roubles / YooKassa, India → rupees / Razorpay, elsewhere → dollars. Not personal data: a country code.
function withCountry(req: NextRequest, res: NextResponse) {
  // ?lang=ru|en on links from festivelle.love fixes the studio language (see lib/ui-lang.ts).
  const lang = req.nextUrl.searchParams.get("lang");
  if ((lang === "ru" || lang === "en") && req.cookies.get("fv-lang")?.value !== lang)
    res.cookies.set("fv-lang", lang, { path: "/", maxAge: 31_536_000, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  const country = req.headers.get("x-vercel-ip-country");
  if (country && req.cookies.get("fv-country")?.value !== country)
    res.cookies.set("fv-country", country, { path: "/", maxAge: 86_400, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  return res;
}

export const config = { matcher: ["/", "/studio/:path*", "/start", "/auth/:path*"] };
