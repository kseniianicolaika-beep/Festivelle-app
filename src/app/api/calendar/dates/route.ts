import { addManual } from "@/lib/important-dates";
import { calendarUser } from "@/lib/calendar-route";
import { allow, tooMany } from "@/lib/ratelimit";
import { readDateInput } from "@/lib/date-input";

// Add an important date by hand.
export async function POST(req: Request) {
  const c = await calendarUser(req);
  if ("error" in c) return c.error;
  if (!(await allow(`caldate:${c.user.id}`, 120, 3600))) return tooMany();
  const d = readDateInput(await req.json().catch(() => ({})), true);
  if ("error" in d) return Response.json({ error: d.error }, { status: 400 });
  const id = await addManual(c.user.id, c.workspace.id, { title: d.title!, person: d.person ?? null, kind: d.kind ?? "other", date: d.date!, yearly: d.yearly ?? false });
  return Response.json({ ok: true, id });
}
