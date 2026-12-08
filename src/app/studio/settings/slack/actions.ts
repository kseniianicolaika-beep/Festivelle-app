"use server";
import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { currentUser } from "@/lib/auth/server";
import { activeWorkspace, canManage } from "@/lib/workspace";
import { botToken, installByWorkspace, slackApi, slackGet } from "@/lib/slack";
import { parseBirthday, parseCsv, parseStartDate } from "@/lib/slack/util";

const PATH = "/studio/settings/slack";

/** Owners/admins of the active business workspace only. */
async function manager() {
  const user = await currentUser();
  if (!user) throw new Error("Please sign in.");
  const { current } = await activeWorkspace(user);
  if (current.kind !== "agency" || !canManage(current.role)) throw new Error("Not allowed");
  return { user, ws: current };
}

export async function disconnectSlack() {
  const { ws } = await manager();
  const i = await installByWorkspace(ws.id);
  if (i) {
    await slackApi("auth.revoke", await botToken(i)).catch(() => {});
    await sql`DELETE FROM slack_installs WHERE id = ${i.id}`;
  }
  revalidatePath(PATH);
}

export async function setChannel(form: FormData) {
  const { ws } = await manager();
  const ch = String(form.get("channel") ?? "");
  if (!/^[CG][A-Z0-9]+$/.test(ch)) return;
  await sql`UPDATE slack_installs SET channel_id = ${ch} WHERE workspace_id = ${ws.id}`;
  revalidatePath(PATH);
}

/** CSV: name, email, slack_id, birthday (DD/MM — year ignored), start_date (YYYY-MM-DD). Upserts by email. */
export async function importPeople(form: FormData) {
  const { ws } = await manager();
  const file = form.get("csv");
  if (!(file instanceof File) || file.size === 0 || file.size > 1_000_000) return;
  const rows = parseCsv(await file.text()).slice(0, 5000);
  for (const r of rows) {
    const name = (r.name || r.full_name || "").slice(0, 120);
    if (!name) continue;
    const email = (r.email || r.slack_email || "").toLowerCase().slice(0, 200);
    const slackId = /^[UW][A-Z0-9]+$/.test(r.slack_id ?? "") ? r.slack_id : null;
    const b = parseBirthday(r.birthday);
    const start = parseStartDate(r.start_date || r.work_start || r.work_start_date);
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
    if (validEmail) {
      await sql`INSERT INTO team_people (workspace_id, name, email, slack_user_id, birthday_day, birthday_month, work_start)
        VALUES (${ws.id}, ${name}, ${validEmail}, ${slackId}, ${b?.day ?? null}, ${b?.month ?? null}, ${start})
        ON CONFLICT (workspace_id, lower(email)) WHERE email IS NOT NULL DO UPDATE SET name = EXCLUDED.name,
          slack_user_id = COALESCE(EXCLUDED.slack_user_id, team_people.slack_user_id),
          birthday_day = EXCLUDED.birthday_day, birthday_month = EXCLUDED.birthday_month, work_start = EXCLUDED.work_start`;
    } else {
      await sql`INSERT INTO team_people (workspace_id, name, slack_user_id, birthday_day, birthday_month, work_start)
        VALUES (${ws.id}, ${name}, ${slackId}, ${b?.day ?? null}, ${b?.month ?? null}, ${start})`;
    }
  }
  revalidatePath(PATH);
}

/** Fill in Slack ids by matching each person's email with their Slack profile email (users:read.email). */
export async function matchSlackEmails() {
  const { ws } = await manager();
  const i = await installByWorkspace(ws.id);
  if (!i) return;
  const token = await botToken(i);
  const people = (await sql`SELECT id, email FROM team_people WHERE workspace_id = ${ws.id} AND slack_user_id IS NULL AND email IS NOT NULL LIMIT 200`) as { id: string; email: string }[];
  for (const p of people) {
    const r = await slackGet<{ user: { id: string } }>("users.lookupByEmail", token, { email: p.email }).catch(() => null);
    if (r?.user?.id) await sql`UPDATE team_people SET slack_user_id = ${r.user.id} WHERE id = ${p.id}`;
  }
  revalidatePath(PATH);
}

export async function toggleBirthday(form: FormData) {
  const { ws } = await manager();
  const id = String(form.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await sql`UPDATE team_people SET celebrate_birthday = NOT celebrate_birthday WHERE id = ${id} AND workspace_id = ${ws.id}`;
  revalidatePath(PATH);
}

export async function removePerson(form: FormData) {
  const { ws } = await manager();
  const id = String(form.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await sql`DELETE FROM team_people WHERE id = ${id} AND workspace_id = ${ws.id}`;
  revalidatePath(PATH);
}
