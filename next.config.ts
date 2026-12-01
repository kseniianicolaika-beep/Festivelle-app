import type { NextConfig } from "next";

// festivelle.love is the public marketing site; the app (hugs.festivelle.love) has no public pages of its
// own. Old app URLs (landing-era templates, pricing, occasion pages) forward there so links keep working.
const SITE = (process.env.SITE_URL || "https://festivelle.love").replace(/\/$/, "");
const SEO: Record<string, string> = {
  "wedding-invitations": "/celebrate/weddings-engagements/wedding",
  "indian-wedding-invitations": "/celebrate/weddings-engagements/wedding",
  "russian-wedding-invitations": "/celebrate/weddings-engagements/wedding",
  "goa-wedding-invitations": "/celebrate/weddings-engagements/wedding",
  "muslim-wedding-invitations": "/celebrate/weddings-engagements/wedding",
  "engagement-invitations": "/celebrate/weddings-engagements/engagement-party",
  "anniversary-invitations": "/celebrate/weddings-engagements/wedding-anniversary",
  "birthday-invitations": "/celebrate/birthdays/adult-birthdays",
  "kids-party-invitations": "/celebrate/birthdays/kids-birthdays",
  "baby-shower-invitations": "/celebrate/baby-kids/baby-shower",
  "digital-greeting-cards": "/celebrate/holidays-seasonal",
};

// Security headers on every response (security review 2026-12-01). No page is meant to be framed by another
// site (clickjacking), the browser must not guess content types, and powerful browser features stay off.
const SECURITY_HEADERS = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), usb=(), serial=(), hid=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Content-Security-Policy", value: `base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self' https:${process.env.VERCEL ? "; upgrade-insecure-requests" : ""}` },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  async redirects() {
    return [
      { source: "/templates", destination: `${SITE}/templates`, permanent: false },
      { source: "/templates/:id", destination: `${SITE}/template/:id`, permanent: false },
      { source: "/pricing", destination: `${SITE}/pricing`, permanent: false },
      { source: "/partners", destination: "/studio/vendors", permanent: false },
      ...Object.entries(SEO).map(([slug, to]) => ({ source: `/invitations/${slug}`, destination: `${SITE}${to}`, permanent: false })),
      { source: "/invitations/:slug", destination: `${SITE}/celebrate`, permanent: false },
    ];
  },
  /* config options here */
  cacheComponents: false,
  partialPrefetching: false,
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
