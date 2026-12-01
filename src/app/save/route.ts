import { currentUser } from "@/lib/auth/server";
import { sql } from "@/lib/db";
import { templateById } from "@/lib/catalog";
import { confirmPage, isCrossSite, sameOrigin } from "@/lib/cross-site";

// "Save" heart on festivelle.love template pages → My Saved Templates (/studio/saved).
export const GET = (req: Request) => handle(req, false);
export const POST = (req: Request) => (sameOrigin(req) ? handle(req, true) : new Response("Forbidden", { status: 403 }));

async function handle(req: Request, confirmed: boolean) {
  const url = new URL(req.url);
  const to = (path: string) => Response.redirect(new URL(path, url.origin), 303);
  const t = templateById(url.searchParams.get("template") ?? "");
  const user = await currentUser();
  if (!user) return to(`/auth/sign-in?next=${encodeURIComponent(`/save${url.search}`)}`);
  if (t && !confirmed && isCrossSite(req)) return confirmPage(req, `Save “${t.name}” to your templates?`, "Yes, save it");
  if (t) await sql`INSERT INTO saved_templates (user_id, template_id) VALUES (${user.id}, ${t.id}) ON CONFLICT DO NOTHING`;
  return to(`/studio/saved${t ? `?added=${t.id}` : ""}`);
}
