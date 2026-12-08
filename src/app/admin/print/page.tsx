import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { requireAdminAction, requireAdminPage } from "@/lib/admin-guard";
import { audit } from "@/lib/audit";
import { printConfig, refreshPrintOrder, submitPrintOrder } from "@/lib/print";
import { slackConfig } from "@/lib/slack";
import { AdminNav } from "../AdminNav";

type Row = { id: string; wedding_id: string; doc_id: string | null; provider: string | null; product: { format: string; size: string; paper: string; envelopes: boolean }; quantity: number; price: string | null; currency: string | null; status: string; provider_order_id: string | null; tracking: { url?: string; number?: string }[] | null; notes: string | null; ship_to: { name?: string; city?: string; country?: string } | null; recipients: unknown[] | null; owner: string | null; created_at: string };

async function retry(form: FormData) {
  "use server";
  const admin = await requireAdminAction();
  const id = String(form.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  // Only paid orders whose submission failed go back to the printer (never unpaid ones).
  const r = (await sql`UPDATE print_orders SET status = 'paid', notes = NULL WHERE id = ${id} AND status = 'failed' AND order_id IS NOT NULL
    AND EXISTS (SELECT 1 FROM orders o WHERE o.id = print_orders.order_id AND o.status = 'paid') RETURNING id`) as unknown[];
  if (r.length) await submitPrintOrder(id);
  await audit(admin, "print.retry", id, {}).catch(() => {});
  revalidatePath("/admin/print");
}

async function refresh(form: FormData) {
  "use server";
  await requireAdminAction();
  const id = String(form.get("id") ?? "");
  if (/^[0-9a-f-]{36}$/i.test(id)) await refreshPrintOrder(id).catch((e) => console.error("print refresh", (e as Error).message));
  revalidatePath("/admin/print");
}

// Print orders (Gelato / Prodigi) and requests made while no provider was connected.
export default async function AdminPrint() {
  const user = await requireAdminPage("/admin/print");
  const cfg = await printConfig();
  const slack = await slackConfig();
  const rows = (await sql`SELECT p.*, p.price::text, (SELECT email FROM neon_auth."user" u WHERE u.id::text = p.user_id) AS owner
    FROM print_orders p WHERE p.status <> 'quoted' ORDER BY p.created_at DESC LIMIT 300`.catch(() => [])) as Row[];
  const chip = (on: boolean, label: string) => <span className={`rounded-full px-3 py-1 ${on ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{label}: {on ? "configured" : "no keys"}</span>;
  return (
    <main className="grain relative min-h-dvh">
      <AdminNav active="print" email={user.email} />
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-8">
        <h1 className="display text-5xl">Printed <em className="text-rose">cards</em></h1>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          {chip(!!cfg.providers.gelato, "Gelato")}
          {chip(!!cfg.providers.prodigi, "Prodigi")}
          {chip(!!cfg.webhookSecret, "Print webhooks")}
          <span className="rounded-full bg-white/70 px-3 py-1">Markup {cfg.markup}%</span>
          {chip(!!slack, "Slack app")}
        </div>
        <p className="mt-3 max-w-3xl text-sm text-muted">Keys live in env or Neon <code>settings.integrations</code>: <code>gelato_api_key</code>, <code>prodigi_api_key</code>, <code>prodigi_sandbox</code>, <code>print_markup_percent</code>, <code>print_webhook_secret</code>, <code>print_sku_overrides</code>; Slack: <code>slack_client_id</code>, <code>slack_client_secret</code>, <code>slack_signing_secret</code>, <code>slack_token_key</code>. Requests (no provider) need a reply by email with a price.</p>
        <div className="glass mt-8 overflow-x-auto rounded-[28px]">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="text-muted"><tr className="border-b border-line">{["Created", "Customer", "Product", "Qty", "Ship to", "Price", "Provider", "Status", ""].map((h) => <th key={h} className="eyebrow px-4 py-3 font-normal">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-line/60 align-top">
                  <td className="px-4 py-3 text-muted">{new Date(r.created_at).toLocaleString("en-GB", { timeZone: "Asia/Kolkata" })}</td>
                  <td className="px-4 py-3">{r.owner ?? "—"}<br /><a className="text-xs underline" href={`/studio/${r.wedding_id}`}>studio</a></td>
                  <td className="px-4 py-3">{r.product.format} {r.product.size} · {r.product.paper}{r.product.envelopes ? " · env." : ""}</td>
                  <td className="px-4 py-3">{r.quantity}</td>
                  <td className="px-4 py-3">{r.recipients && r.recipients.length > 1 ? `${r.recipients.length} guests` : [r.ship_to?.name, r.ship_to?.city, r.ship_to?.country].filter(Boolean).join(", ")}</td>
                  <td className="px-4 py-3">{r.price ? `${r.price} ${r.currency}` : "—"}</td>
                  <td className="px-4 py-3">{r.provider ?? "—"}<br /><span className="text-xs text-muted">{r.provider_order_id}</span></td>
                  <td className="px-4 py-3">{r.status}{r.notes && <p className="mt-1 max-w-[220px] whitespace-pre-wrap text-xs text-muted">{r.notes}</p>}{(r.tracking ?? []).filter((x) => x.url).map((x, i) => <a key={i} className="block text-xs underline" href={x.url} target="_blank" rel="noopener noreferrer">{x.number ?? "track"}</a>)}</td>
                  <td className="space-y-1 px-4 py-3">
                    {r.status === "failed" && <form action={retry}><input type="hidden" name="id" value={r.id} /><button className="text-xs text-rose underline">Retry submit</button></form>}
                    {r.provider_order_id && <form action={refresh}><input type="hidden" name="id" value={r.id} /><button className="text-xs underline">Refresh status</button></form>}
                  </td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={9} className="py-10 text-center font-display text-2xl italic text-muted">No print orders yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
