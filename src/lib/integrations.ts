import { sql } from "./db";

// Secrets for optional integrations (Slack, print providers). Same rule as ai-keys.ts / sequenzy.ts / payments.ts:
// the env var (upper-case name, e.g. SLACK_CLIENT_ID) wins; otherwise the value comes from the Neon row
// settings.key = 'integrations' (value.<name>, e.g. value.slack_client_id), cached 5 minutes. Server-only.
let cached: { value: Record<string, unknown>; at: number } | null = null;

async function stored(): Promise<Record<string, unknown>> {
  if (cached && Date.now() - cached.at < 300_000) return cached.value;
  const r = (await sql`SELECT value FROM settings WHERE key = 'integrations'`.catch(() => [])) as { value: Record<string, unknown> | null }[];
  cached = { value: r[0]?.value ?? {}, at: Date.now() };
  return cached.value;
}

/** One secret by its settings name (lower snake case). Empty string when unset. */
export async function secret(name: string): Promise<string> {
  const env = process.env[name.toUpperCase()]?.trim();
  if (env) return env;
  const v = (await stored())[name];
  return typeof v === "string" ? v.trim() : typeof v === "number" || typeof v === "boolean" ? String(v) : "";
}

/** Several secrets at once: { name: value }. */
export async function secrets<K extends string>(...names: K[]): Promise<Record<K, string>> {
  const out = {} as Record<K, string>;
  for (const n of names) out[n] = await secret(n);
  return out;
}
