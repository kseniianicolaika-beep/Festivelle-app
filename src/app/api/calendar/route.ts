import { allow, tooMany } from "@/lib/ratelimit";
import { syncAll, syncState } from "@/lib/important-dates";
import { calendarUser } from "@/lib/calendar-route";

export const maxDuration = 60;

// "Sync now": past celebrations + contacts, then Google / Outlook (Composio) and the iCal link if there is one.
export async function POST(req: Request) {
  const c = await calendarUser(req);
  if ("error" in c) return c.error;
  if (!(await allow(`calsync:${c.user.id}`, 6, 3600))) return tooMany();
  const counts = await syncAll(c.user.id, { workspaceId: c.workspace.id });
  return Response.json({ ok: true, counts, state: await syncState(c.user.id) });
}
