import { createHash, timingSafeEqual } from "node:crypto";
import { sql } from "@/lib/db";
import { runLifecycle } from "@/lib/lifecycle";

export const maxDuration = 60;

const digest = (s: string) => createHash("sha256").update(s).digest();

// Vercel Cron (vercel.json) calls this once a day with `Authorization: Bearer $CRON_SECRET` (a sensitive env
// var in the Vercel project). Nothing else is accepted — without CRON_SECRET the job simply doesn't run.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const given = req.headers.get("authorization") ?? "";
  if (!secret || !timingSafeEqual(digest(given), digest(`Bearer ${secret}`))) return new Response("Unauthorized", { status: 401 });
  const dry = new URL(req.url).searchParams.get("dry") === "1";
  if (!dry) await housekeeping().catch((e) => console.error("cron housekeeping", (e as Error).message.slice(0, 200)));
  const out = await runLifecycle({ dry });
  console.log("cron daily", dry ? "dry" : "run", JSON.stringify(out).slice(0, 500));
  return Response.json(out);
}

// Old rate-limit windows go; promo uses reserved by checkouts that were never paid (1 day+) are released.
async function housekeeping() {
  await sql`DELETE FROM rate_limits WHERE window_start < now() - interval '2 days'`;
  await sql`WITH stale AS (
      UPDATE orders SET promo_claimed = false
      WHERE promo_claimed AND status IN ('pending','failed') AND created_at < now() - interval '1 day'
      RETURNING promo_code)
    UPDATE promos p SET uses = GREATEST(p.uses - s.n, 0)
    FROM (SELECT promo_code, count(*)::int AS n FROM stale GROUP BY promo_code) s WHERE p.code = s.promo_code`;
}
