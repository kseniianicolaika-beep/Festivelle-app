import { sql } from "@/lib/db";
import { isAdmin } from "@/lib/admin";
import { requireOwner } from "@/lib/guard";
import { addDomain, vercelEnabled } from "@/lib/vercel";
import { allow, tooMany } from "@/lib/ratelimit";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const g = await requireOwner(id);
  if ("error" in g) return g.error;
  const { domain } = await req.json();
  if (typeof domain !== "string" || !/^(?!-)[a-z0-9-]{1,63}(\.[a-z0-9-]{1,63})+$/.test(domain)) return Response.json({ error: "That doesn't look like a domain." }, { status: 400 });
  if (g.wedding.tier !== "luxury" && !isAdmin(g.user)) return Response.json({ error: "Your own domain is part of the top package." }, { status: 402 });
  if (!vercelEnabled()) return Response.json({ error: "Custom domains aren't enabled on this deployment yet." }, { status: 501 });
  if (!(await allow(`domain:${g.user.id}`, 10, 3600))) return tooMany();
  // One domain = one celebration. Another couple's domain can never be taken over.
  const taken = (await sql`SELECT 1 FROM weddings WHERE custom_domain = ${domain} AND id <> ${id}`) as unknown[];
  if (taken.length) return Response.json({ error: "That domain is already connected to another celebration." }, { status: 409 });
  try {
    const r = await addDomain(domain);
    await sql`UPDATE weddings SET custom_domain = ${domain} WHERE id = ${id}`;
    const dns = r.verified ? "" : "\nAdd these DNS records at your registrar:\n" + (r.verification ?? []).map((v) => `${v.type} ${v.domain} → ${v.value}`).join("\n");
    return Response.json({ message: `Connected ${domain}. Point an A record to 76.76.21.21 (or CNAME to cname.vercel-dns.com).${dns}` });
  } catch (e) {
    console.error("custom domain", domain, (e as Error).message.slice(0, 200));
    return Response.json({ error: "We couldn't connect that domain. Please check the spelling, or write to us and we'll help." }, { status: 400 });
  }
}
