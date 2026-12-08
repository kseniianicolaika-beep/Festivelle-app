import { sql } from "@/lib/db";
import { currentUser } from "@/lib/auth/server";
import { canManage, roleIn } from "@/lib/workspace";
import { redirectUri, SLACK_SCOPES, slackConfig } from "@/lib/slack";
import { encryptToken, signState, verifyState } from "@/lib/slack/util";
import { allow, tooMany } from "@/lib/ratelimit";

const back = (req: Request, q: string) => Response.redirect(new URL(`/studio/settings/slack?${q}`, req.url), 303);

// "Add to Slack" (OAuth v2).
//  • GET ?workspace=<id>  → signed, 10-minute state bound to this Festivelle user + workspace → Slack's consent page.
//  • GET ?code=&state=    → Slack's redirect: check the state belongs to the signed-in user, exchange the code,
//    store the bot token encrypted (AES-GCM). Only owners/admins of business workspaces can install.
export async function GET(req: Request) {
  const u = new URL(req.url);
  const cfg = await slackConfig();
  if (!cfg) return back(req, "error=not_configured");
  const user = await currentUser();
  if (!user) return Response.redirect(new URL(`/auth/sign-in?next=/studio/settings/slack`, req.url), 303);
  if (!(await allow(`slack-oauth:${user.id}`, 20, 3600))) return tooMany();

  const allowed = async (workspaceId: string) => {
    if (!canManage(await roleIn(user, workspaceId))) return false;
    const [w] = (await sql`SELECT kind FROM workspaces WHERE id = ${workspaceId}`) as { kind: string }[];
    return w?.kind === "agency";
  };

  if (u.searchParams.get("error")) return back(req, "error=cancelled");
  const code = u.searchParams.get("code");
  if (!code) {
    const ws = u.searchParams.get("workspace") ?? "";
    if (!(await allowed(ws))) return back(req, "error=not_allowed");
    const q = new URLSearchParams({ client_id: cfg.clientId, scope: SLACK_SCOPES.join(","), redirect_uri: redirectUri(), state: signState(user.id, ws, cfg.tokenKey) });
    return Response.redirect(`https://slack.com/oauth/v2/authorize?${q}`, 302);
  }

  const st = verifyState(u.searchParams.get("state"), cfg.tokenKey);
  if (!st || st.userId !== user.id || !(await allowed(st.workspaceId))) return back(req, "error=state");
  const res = await fetch("https://slack.com/api/oauth.v2.access", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: cfg.clientId, client_secret: cfg.clientSecret, code, redirect_uri: redirectUri() }),
  });
  const j = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; access_token?: string; bot_user_id?: string; team?: { id: string; name?: string } };
  if (!j.ok || !j.access_token || !j.team?.id) {
    console.error("slack oauth", j.error);
    return back(req, "error=exchange");
  }
  // One Slack team ↔ one Festivelle workspace.
  const [other] = (await sql`SELECT workspace_id FROM slack_installs WHERE team_id = ${j.team.id}`) as { workspace_id: string }[];
  if (other && other.workspace_id !== st.workspaceId) return back(req, "error=team_taken");
  const token = encryptToken(j.access_token, cfg.tokenKey);
  await sql`DELETE FROM slack_installs WHERE workspace_id = ${st.workspaceId} AND team_id <> ${j.team.id}`;
  await sql`INSERT INTO slack_installs (workspace_id, team_id, team_name, bot_token, bot_user_id, installed_by)
    VALUES (${st.workspaceId}, ${j.team.id}, ${j.team.name ?? null}, ${token}, ${j.bot_user_id ?? null}, ${user.id})
    ON CONFLICT (team_id) DO UPDATE SET bot_token = EXCLUDED.bot_token, team_name = EXCLUDED.team_name, bot_user_id = EXCLUDED.bot_user_id, installed_by = EXCLUDED.installed_by`;
  return back(req, "installed=1");
}
