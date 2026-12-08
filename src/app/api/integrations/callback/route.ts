import { currentUser } from "@/lib/auth/server";
import { appUrl } from "@/lib/guard";
import { connections, isToolkit } from "@/lib/composio";

// Composio sends the user back here after OAuth (?toolkit=…&status=success|failed). We check the connection
// really exists before saying so, then land on the Connections page with a notice.
export async function GET(req: Request) {
  const u = new URL(req.url);
  const toolkit = u.searchParams.get("toolkit");
  const back = new URL("/studio/settings/connections", appUrl(req));
  const user = await currentUser();
  if (!user) {
    back.pathname = "/auth/sign-in";
    back.searchParams.set("next", "/studio/settings/connections");
    return Response.redirect(back, 302);
  }
  if (isToolkit(toolkit)) {
    // The account can take a moment to turn ACTIVE, so an explicit success from Composio also counts; the page
    // itself always shows the live status.
    const status = u.searchParams.get("status");
    const ok = status !== "failed" && (status === "success" || (await connections(user.id)).some((c) => c.toolkit === toolkit));
    back.searchParams.set("connected", toolkit);
    back.searchParams.set("result", ok ? "success" : "failed");
  }
  return Response.redirect(back, 302);
}
