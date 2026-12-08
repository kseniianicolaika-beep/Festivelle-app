import { cookies } from "next/headers";
import { sql } from "./db";
import { currentUser } from "./auth/server";
import { activeWorkspace } from "./workspace";
import { sameOrigin } from "./cross-site";
import { syncLocal, syncState, touchSync, whatsNext } from "./important-dates";
import { uiLang } from "./ui-lang";

/** Shared by the /api/calendar routes: signed-in user, same-origin request, calendar_sync row up to date. */
export async function calendarUser(req: Request) {
  if (req.method !== "GET" && !sameOrigin(req)) return { error: Response.json({ error: "Forbidden" }, { status: 403 }) } as const;
  const user = await currentUser();
  if (!user) return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) } as const;
  const { current } = await activeWorkspace(user);
  await touchSync({ userId: user.id, workspaceId: current.id, email: user.email, country: (await cookies()).get("fv-country")?.value ?? null, lang: await uiLang() });
  return { user, workspace: current } as const;
}

/** Everything the studio home panel and /studio/calendar need. Never throws (the studio must load without it). */
export async function whatsNextFor(user: { id: string; email: string }, workspaceId: string, opts: { limit?: number; horizon?: number } = {}) {
  try {
    const lang = await uiLang();
    const country = (await cookies()).get("fv-country")?.value ?? null;
    await touchSync({ userId: user.id, workspaceId, email: user.email, country, lang });
    const st = await syncState(user.id);
    // Past celebrations and contacts come from our own DB: refresh them at most twice a day on page views.
    if (!st?.local_at || Date.now() - new Date(st.local_at).getTime() > 12 * 3600_000) await syncLocal(user.id).catch((e) => console.warn("syncLocal", (e as Error).message.slice(0, 120)));
    const items = await whatsNext(user.id, { country: country ?? st?.country, lang, limit: opts.limit, horizon: opts.horizon });
    const own = (await sql`SELECT count(*)::int AS n FROM important_dates WHERE user_id = ${user.id} AND source <> 'celebration'`) as { n: number }[];
    return { items, hasOwnDates: (own[0]?.n ?? 0) > 0, state: st, lang };
  } catch (e) {
    console.warn("whatsNext", (e as Error).message.slice(0, 160));
    return null;
  }
}
