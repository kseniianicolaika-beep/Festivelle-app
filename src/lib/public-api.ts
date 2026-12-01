import { sql } from "./db";
import { allowAll, clientIp } from "./ratelimit";

// Helpers for the JSON endpoints the marketing site (festivelle.love) posts to.
// Only the site itself, its own Vercel previews (project web-times) and local dev may call them from a browser.
const ALLOWED = [/^https:\/\/(www\.)?festivelle\.love$/, /^https:\/\/web-times(-[a-z0-9-]+)?\.vercel\.app$/, /^http:\/\/localhost:\d+$/, /^http:\/\/127\.0\.0\.1:\d+$/];

export function cors(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") ?? "";
  return ALLOWED.some((r) => r.test(origin))
    ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type", "Access-Control-Max-Age": "86400", Vary: "Origin" }
    : { Vary: "Origin" };
}

export const preflight = (req: Request) => new Response(null, { status: 204, headers: cors(req) });
export const reply = (req: Request, body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers: { ...cors(req), "Cache-Control": "no-store" } });

export const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]{1,64}@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
export const clean = (v: unknown, max = 200) => (typeof v === "string" ? v.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "").trim().slice(0, max) : "");

// Cloudflare Turnstile is optional: once a secret is configured (TURNSTILE_SECRET_KEY env, or
// settings.integrations.turnstile_secret_key in Neon) every public form must carry a valid token.
// Configure it together with PUBLIC_TURNSTILE_SITE_KEY on the marketing site, or the forms will be refused.
let tsCache: { v: string; at: number } | null = null;
async function turnstileSecret() {
  if (process.env.TURNSTILE_SECRET_KEY) return process.env.TURNSTILE_SECRET_KEY;
  if (!tsCache || Date.now() - tsCache.at > 300_000) {
    const r = (await sql`SELECT value->>'turnstile_secret_key' AS s FROM settings WHERE key = 'integrations'`.catch(() => [])) as { s: string | null }[];
    tsCache = { v: (r[0]?.s ?? "").trim(), at: Date.now() };
  }
  return tsCache.v;
}

/**
 * Abuse checks for a public form. Returns:
 *  "ok"   — go ahead
 *  "trap" — a bot filled the hidden honeypot field: answer {ok:true} but store/send nothing
 *  "slow" — rate limited (429)
 *  "bot"  — Turnstile is configured and the token is missing/invalid (400)
 */
export async function screen(req: Request, b: Record<string, unknown> | null, form: string): Promise<"ok" | "trap" | "slow" | "bot"> {
  if (b && typeof b.hp === "string" && b.hp.trim()) return "trap";
  const ip = clientIp(req);
  if (!(await allowAll([[`form:${form}:${ip}`, 5, 600], [`form:any:${ip}`, 30, 86400]]))) return "slow";
  const secret = await turnstileSecret();
  if (secret) {
    const token = typeof b?.turnstile === "string" ? b.turnstile : "";
    if (!token) return "bot";
    const body = new URLSearchParams({ secret, response: token, remoteip: ip });
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body }).then((x) => x.json()).catch(() => null);
    if (!r?.success) return "bot";
  }
  return "ok";
}

/** Standard reply for a non-"ok" screen result. */
export const screened = (req: Request, s: "trap" | "slow" | "bot") =>
  s === "trap" ? reply(req, { ok: true })
  : s === "slow" ? reply(req, { error: "Too many requests — please wait a few minutes and try again." }, 429)
  : reply(req, { error: "Please complete the security check and try again." }, 400);

/** Postgres refuses NUL characters (it answers with an error → HTTP 500). Strip them from any JSON body. */
export function stripNul<T>(v: T): T {
  if (typeof v === "string") return v.replace(/\u0000/g, "") as T;
  if (Array.isArray(v)) return v.map(stripNul) as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [stripNul(k), stripNul(x)])) as T;
  return v;
}

export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  if (Number(req.headers.get("content-length") ?? 0) > 20_000) return null;
  try { const j = await req.json(); return j && typeof j === "object" ? stripNul(j as Record<string, unknown>) : null; } catch { return null; }
}
