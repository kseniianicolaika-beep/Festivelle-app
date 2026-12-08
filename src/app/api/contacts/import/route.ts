import { allowAll, tooMany } from "@/lib/ratelimit";
import { composioEnabled, connections } from "@/lib/composio";
import { fetchProviderContacts, requireWorkspace, upsertContacts } from "@/lib/contacts";

export const maxDuration = 60;

// { ws, provider: 'google' | 'outlook' } — reads the user's own address book through their Composio connection
// (read-only tools) and merges it into the workspace's contacts by e-mail.
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as { ws?: string; provider?: string };
  const g = await requireWorkspace(b.ws ?? null);
  if ("error" in g) return g.error;
  const provider = b.provider === "google" || b.provider === "outlook" ? b.provider : null;
  if (!provider) return Response.json({ error: "Unknown source" }, { status: 400 });
  if (!(await allowAll([[`contacts:import:${g.user.id}`, 6, 3600]]))) return tooMany();
  if (!(await composioEnabled())) return Response.json({ error: "Connections aren’t available yet." }, { status: 501 });
  const toolkit = provider === "google" ? "googlecontacts" : "outlook";
  if (!(await connections(g.user.id)).some((c) => c.toolkit === toolkit)) {
    return Response.json({ error: provider === "google" ? "Connect Google Contacts first." : "Connect Outlook first.", needs: "connection" }, { status: 409 });
  }
  try {
    const list = await fetchProviderContacts(g.user.id, provider);
    if (!list.length) return Response.json({ added: 0, updated: 0, total: 0, message: "No contacts with a name or e-mail were found." });
    const r = await upsertContacts(g.workspaceId, g.user.id, list, provider);
    return Response.json(r);
  } catch (e) {
    console.error("contacts import", provider, (e as Error).message.slice(0, 200));
    return Response.json({ error: "We couldn’t read your contacts. Try reconnecting the account." }, { status: 502 });
  }
}
