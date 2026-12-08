import "server-only";
import { Composio } from "@composio/core";
import { sql } from "./db";

// Composio — lets a Festivelle user connect THEIR OWN Gmail, Outlook, Google Calendar, Outlook Calendar and
// Google Contacts (Composio-managed OAuth), so invitations go out from their address and their calendars feed
// "what's next". Key: COMPOSIO_API_KEY env, else settings.integrations.composio_api_key in Neon (same pattern
// as ai-keys.ts / sequenzy.ts). Without a key every feature here reports "not configured" and the app falls
// back to Festivelle's own sender (Sequenzy) and .ics / CSV imports. Server-only.

export const TOOLKITS = {
  gmail: { name: "Gmail", kind: "mail" },
  outlook: { name: "Outlook", kind: "mail" }, // Outlook mail AND Outlook calendar share one Microsoft connection
  googlecalendar: { name: "Google Calendar", kind: "calendar" },
  googlecontacts: { name: "Google Contacts", kind: "contacts" },
} as const;
export type ToolkitId = keyof typeof TOOLKITS;
export const isToolkit = (t: unknown): t is ToolkitId => typeof t === "string" && t in TOOLKITS;

let cachedKey: { key: string; at: number } | null = null;
export async function composioKey(): Promise<string> {
  const env = process.env.COMPOSIO_API_KEY?.trim();
  if (env) return env;
  if (cachedKey && Date.now() - cachedKey.at < 300_000) return cachedKey.key;
  const r = (await sql`SELECT value->>'composio_api_key' AS k FROM settings WHERE key = 'integrations'`.catch(() => [])) as { k: string | null }[];
  cachedKey = { key: (r[0]?.k ?? "").trim(), at: Date.now() };
  return cachedKey.key;
}
export const composioEnabled = async () => !!(await composioKey());

async function client(): Promise<Composio | null> {
  const apiKey = await composioKey();
  return apiKey ? new Composio({ apiKey }) : null;
}

/** Composio user id for a Festivelle user (one Composio "user" per Festivelle account). */
export const composioUser = (userId: string) => `fv_${userId}`;

const authConfigCache = new Map<string, string>();
async function authConfigId(c: Composio, toolkit: ToolkitId): Promise<string> {
  const hit = authConfigCache.get(toolkit);
  if (hit) return hit;
  const list = await c.authConfigs.list({ toolkit });
  let id = list.items?.find((a) => !("status" in a) || (a as { status?: string }).status !== "DISABLED")?.id;
  if (!id) id = (await c.authConfigs.create(toolkit, { type: "use_composio_managed_auth" } as never)).id;
  authConfigCache.set(toolkit, id);
  return id;
}

/** Start an OAuth connection; returns the URL to send the user to. */
export async function connectUrl(userId: string, toolkit: ToolkitId, callbackUrl: string): Promise<string | null> {
  const c = await client();
  if (!c) return null;
  const req = await c.connectedAccounts.link(composioUser(userId), await authConfigId(c, toolkit), { callbackUrl });
  return req.redirectUrl ?? null;
}

export type Connection = { id: string; toolkit: ToolkitId; status: string };
/** The user's active connections (empty when Composio isn't configured or unreachable). */
export async function connections(userId: string): Promise<Connection[]> {
  const c = await client();
  if (!c) return [];
  try {
    const res = await c.connectedAccounts.list({ userIds: [composioUser(userId)], statuses: ["ACTIVE"], toolkitSlugs: Object.keys(TOOLKITS) });
    return (res.items ?? [])
      .map((a) => ({ id: a.id, toolkit: ((a as { toolkit?: { slug?: string } }).toolkit?.slug ?? "") as ToolkitId, status: String(a.status) }))
      .filter((a) => isToolkit(a.toolkit));
  } catch {
    return [];
  }
}

export async function disconnect(userId: string, connectionId: string): Promise<boolean> {
  const c = await client();
  if (!c) return false;
  const mine = (await connections(userId)).some((x) => x.id === connectionId);
  if (!mine) return false;
  await c.connectedAccounts.delete(connectionId);
  return true;
}

/** Run a Composio tool as this user. Throws on failure; result.data is the tool's payload. */
export async function runTool(userId: string, slug: string, args: Record<string, unknown>) {
  const c = await client();
  if (!c) throw new Error("Composio is not configured");
  const res = await c.tools.execute(slug, { userId: composioUser(userId), arguments: args, dangerouslySkipVersionCheck: true } as never);
  if (!res.successful) throw new Error(res.error || `${slug} failed`);
  return res.data as Record<string, unknown>;
}
