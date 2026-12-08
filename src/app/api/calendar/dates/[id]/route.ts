import { deleteManual, updateDate } from "@/lib/important-dates";
import { calendarUser } from "@/lib/calendar-route";
import { readDateInput } from "@/lib/date-input";

const isId = (s: string) => /^[0-9a-f-]{36}$/i.test(s);

// Edit a date (title, person, kind, date, yearly) or dismiss / restore it. Synced rows keep the edits on re-sync.
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const c = await calendarUser(req);
  if ("error" in c) return c.error;
  const { id } = await params;
  if (!isId(id)) return Response.json({ error: "Not found" }, { status: 404 });
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const d = readDateInput(body, false);
  if ("error" in d) return Response.json({ error: d.error }, { status: 400 });
  const ok = await updateDate(c.user.id, id, { ...d, ...(typeof body.dismissed === "boolean" ? { dismissed: body.dismissed } : {}) });
  return ok ? Response.json({ ok: true }) : Response.json({ error: "Not found" }, { status: 404 });
}

// Only dates added by hand can be deleted; synced ones are dismissed instead (so the next sync doesn't bring them back).
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const c = await calendarUser(req);
  if ("error" in c) return c.error;
  const { id } = await params;
  if (!isId(id)) return Response.json({ error: "Not found" }, { status: 404 });
  return (await deleteManual(c.user.id, id)) ? Response.json({ ok: true }) : Response.json({ error: "Only dates you added yourself can be deleted." }, { status: 400 });
}
