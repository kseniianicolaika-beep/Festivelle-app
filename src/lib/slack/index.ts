import { sql } from "../db";
import { secrets } from "../integrations";
import { decryptToken } from "./util";

// Festivelle for Slack — server-only plumbing: keys, the Web API, installs.
// Keys: slack_client_id, slack_client_secret, slack_signing_secret, slack_token_key — env (SLACK_CLIENT_ID, …) first,
// else settings.integrations in Neon. Without all four the feature shows "coming soon" and every route refuses.

export const SLACK_SCOPES = ["commands", "chat:write", "users:read", "users:read.email", "channels:read"] as const;

export type SlackConfig = { clientId: string; clientSecret: string; signingSecret: string; tokenKey: string };
export async function slackConfig(): Promise<SlackConfig | null> {
  const s = await secrets("slack_client_id", "slack_client_secret", "slack_signing_secret", "slack_token_key");
  if (!s.slack_client_id || !s.slack_client_secret || !s.slack_signing_secret || !s.slack_token_key) return null;
  return { clientId: s.slack_client_id, clientSecret: s.slack_client_secret, signingSecret: s.slack_signing_secret, tokenKey: s.slack_token_key };
}

export const appBase = () => (process.env.APP_URL || "https://hugs.festivelle.love").replace(/\/$/, "");
export const redirectUri = () => `${appBase()}/api/slack/oauth`;

export type Install = { id: string; workspace_id: string; team_id: string; team_name: string | null; bot_token: string; bot_user_id: string | null; channel_id: string | null; installed_by: string; created_at: string };

export async function installByTeam(teamId: string): Promise<Install | null> {
  if (!/^T[A-Z0-9]{2,}$/.test(teamId)) return null;
  return ((await sql`SELECT * FROM slack_installs WHERE team_id = ${teamId}`) as Install[])[0] ?? null;
}
export async function installByWorkspace(workspaceId: string): Promise<Install | null> {
  if (!/^[0-9a-f-]{36}$/i.test(workspaceId)) return null;
  return ((await sql`SELECT * FROM slack_installs WHERE workspace_id = ${workspaceId}`) as Install[])[0] ?? null;
}

export async function botToken(i: Install): Promise<string> {
  const c = await slackConfig();
  if (!c) throw new Error("Slack is not configured");
  return decryptToken(i.bot_token, c.tokenKey);
}

type SlackResponse = { ok: boolean; error?: string; [k: string]: unknown };

/** Call a Slack Web API method with the bot token (JSON body). Throws on `ok: false`. */
export async function slackApi<T = SlackResponse>(method: string, token: string, body: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(`https://slack.com/api/${method}`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });
  const j = (await res.json().catch(() => ({ ok: false, error: `http_${res.status}` }))) as SlackResponse;
  if (!j.ok) throw new Error(`Slack ${method}: ${j.error ?? "error"}`);
  return j as T;
}

/** GET-style methods (users.info, users.lookupByEmail, conversations.list) take form/query arguments. */
export async function slackGet<T = SlackResponse>(method: string, token: string, args: Record<string, string>): Promise<T> {
  const res = await fetch(`https://slack.com/api/${method}?${new URLSearchParams(args)}`, { headers: { authorization: `Bearer ${token}` } });
  const j = (await res.json().catch(() => ({ ok: false, error: `http_${res.status}` }))) as SlackResponse;
  if (!j.ok) throw new Error(`Slack ${method}: ${j.error ?? "error"}`);
  return j as T;
}

/** Post to a response_url (slash commands and buttons; valid 30 min, 5 uses). */
export async function respond(url: string, body: Record<string, unknown>) {
  if (!/^https:\/\/hooks\.slack\.com\//.test(url)) return;
  await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => {});
}

export type SlackUser = { id: string; name: string; email: string | null };
export async function userInfo(token: string, id: string): Promise<SlackUser> {
  const j = await slackGet<{ user: { id: string; name: string; real_name?: string; profile?: { real_name?: string; display_name?: string; email?: string } } }>("users.info", token, { user: id });
  const p = j.user.profile ?? {};
  return { id, name: (p.real_name || j.user.real_name || p.display_name || j.user.name || "Teammate").slice(0, 80), email: p.email?.toLowerCase() ?? null };
}
