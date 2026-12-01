import { sql } from "./db";

// Every admin action that changes money, prices, partners or access is logged (who, what, when). Read it in Neon:
//   SELECT * FROM admin_audit ORDER BY created_at DESC LIMIT 50;
export async function audit(admin: { id: string; email?: string | null }, action: string, target?: string | null, details: Record<string, unknown> = {}) {
  await sql`INSERT INTO admin_audit (admin_id, admin_email, action, target, details)
    VALUES (${admin.id}, ${admin.email ?? null}, ${action}, ${target ?? null}, ${JSON.stringify(details)}::jsonb)`
    .catch((e) => console.error("admin audit", (e as Error).message.slice(0, 120)));
}
