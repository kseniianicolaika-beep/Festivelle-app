import { slackConfig } from "./index";
import { verifySlackSignature } from "./util";

/** Read the raw body and check Slack's v0 signature (5-minute window). Returns the raw body, or null if forged. */
export async function verifiedBody(req: Request): Promise<string | null> {
  const cfg = await slackConfig();
  if (!cfg) return null;
  const raw = await req.text();
  const ok = verifySlackSignature({ secret: cfg.signingSecret, raw, timestamp: req.headers.get("x-slack-request-timestamp"), signature: req.headers.get("x-slack-signature") });
  return ok ? raw : null;
}
