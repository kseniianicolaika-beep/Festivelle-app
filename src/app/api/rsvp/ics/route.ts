import { sql, type Wedding } from "@/lib/db";
import { allow, clientIp, tooMany } from "@/lib/ratelimit";
import { calendarEvents, icsFor } from "@/lib/rsvp-mail";
import { siteUrl } from "@/lib/commerce";
import { appUrl } from "@/lib/guard";

// "Add to calendar" file for a published celebration (linked from the RSVP confirmation email).
// ?g=<guest token> narrows it to the events that guest is invited to. Only what the public page already shows.
export async function GET(req: Request) {
  const u = new URL(req.url);
  const slug = u.searchParams.get("slug") ?? "";
  const g = u.searchParams.get("g");
  if (!/^[a-z0-9-]{3,64}$/.test(slug)) return new Response("Missing slug", { status: 400 });
  if (!(await allow(`ics:ip:${clientIp(req)}`, 60, 3600))) return tooMany();
  const [w] = (await sql`SELECT id, slug, subdomain, custom_domain, profile FROM weddings
    WHERE slug = ${slug} AND published AND (expires_at IS NULL OR expires_at > now())`) as Pick<Wedding, "id" | "slug" | "subdomain" | "custom_domain" | "profile">[];
  if (!w) return new Response("Not found", { status: 404 });
  const guest = g && /^[a-z0-9]{8,20}$/.test(g)
    ? ((await sql`SELECT events FROM guests WHERE wedding_id = ${w.id} AND token = ${g}`) as { events: string[] | null }[])[0]
    : undefined;
  const only = guest?.events?.length ? (n: string) => guest.events!.includes(n) : undefined;
  const events = calendarEvents(w.profile, only);
  if (!events.length) return new Response("No dated events yet", { status: 404 });
  const body = icsFor(w.slug, w.profile, events, siteUrl(w, appUrl(req)));
  return new Response(body, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename="${w.slug}.ics"`,
      "cache-control": "private, max-age=300",
    },
  });
}
