import { currentUser } from "@/lib/auth/server";
import { appUrl } from "@/lib/guard";
import { allowAll, tooMany } from "@/lib/ratelimit";
import { composioEnabled, connections, connectUrl, disconnect, isToolkit } from "@/lib/composio";

// The signed-in user's own Gmail / Outlook / Google Calendar / Google Contacts connections (Composio OAuth).
// GET status · POST { toolkit } → { url } to start OAuth · DELETE ?id= to disconnect.

export async function GET() {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await allowAll([[`integ:get:${user.id}`, 120, 600]]))) return tooMany();
  const enabled = await composioEnabled();
  return Response.json({ enabled, connections: enabled ? await connections(user.id) : [] });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await allowAll([[`integ:connect:${user.id}`, 20, 3600]]))) return tooMany();
  const { toolkit } = (await req.json().catch(() => ({}))) as { toolkit?: unknown };
  if (!isToolkit(toolkit)) return Response.json({ error: "Unknown service" }, { status: 400 });
  if (!(await composioEnabled())) return Response.json({ error: "Connections aren’t available yet." }, { status: 501 });
  try {
    const url = await connectUrl(user.id, toolkit, `${appUrl(req)}/api/integrations/callback?toolkit=${toolkit}`);
    if (!url) throw new Error("no redirect url");
    return Response.json({ url });
  } catch (e) {
    console.error("composio connect", toolkit, (e as Error).message.slice(0, 200));
    return Response.json({ error: "We couldn’t start the connection. Please try again in a minute." }, { status: 502 });
  }
}

export async function DELETE(req: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await allowAll([[`integ:disconnect:${user.id}`, 30, 3600]]))) return tooMany();
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^[\w-]{3,80}$/.test(id)) return Response.json({ error: "Unknown connection" }, { status: 400 });
  try {
    if (!(await disconnect(user.id, id))) return Response.json({ error: "Unknown connection" }, { status: 404 });
    return Response.json({ ok: true });
  } catch (e) {
    console.error("composio disconnect", (e as Error).message.slice(0, 200));
    return Response.json({ error: "We couldn’t disconnect it. Please try again." }, { status: 502 });
  }
}
