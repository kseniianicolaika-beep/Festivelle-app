import { createHash } from "node:crypto";
import { sql } from "./db";

// Fixed-window rate limits kept in Postgres (rate_limits table), so they hold across every serverless instance.
// Buckets are hashed — no raw IP addresses are stored. If the database is unreachable we fail OPEN: a
// limiter outage must never take the product down; the other checks (auth, signatures, caps) still apply.
export async function allow(bucket: string, max: number, windowSec: number): Promise<boolean> {
  const key = createHash("sha256").update(bucket).digest("base64url").slice(0, 32);
  try {
    const r = (await sql`
      INSERT INTO rate_limits (bucket, window_start, n)
      VALUES (${key}, to_timestamp(floor(extract(epoch FROM now()) / ${windowSec}) * ${windowSec}), 1)
      ON CONFLICT (bucket, window_start) DO UPDATE SET n = rate_limits.n + 1
      RETURNING n`) as { n: number }[];
    return r[0].n <= max;
  } catch (e) {
    console.error("ratelimit unavailable", (e as Error).message.slice(0, 120));
    return true;
  }
}

/** Every rule must pass: `[[bucket, max, windowSec], …]`. */
export async function allowAll(rules: [string, number, number][]) {
  const res = await Promise.all(rules.map(([b, m, w]) => allow(b, m, w)));
  return res.every(Boolean);
}

// Vercel sets x-real-ip / x-forwarded-for from the TCP connection; clients can't spoof the first hop there.
export function clientIp(req: Request) {
  return (req.headers.get("x-real-ip") || (req.headers.get("x-forwarded-for") ?? "").split(",")[0] || "unknown").trim();
}

export const tooMany = (headers: Record<string, string> = {}) =>
  Response.json({ error: "Too many requests — please wait a few minutes and try again." }, { status: 429, headers: { ...headers, "Retry-After": "600" } });
