import { after } from "next/server";
import { sql } from "../db";
import { createCelebration } from "../create";
import { appBase, botToken, installByTeam, respond, slackApi, userInfo, type Install } from "./index";
import { dueOn, parseCard, templateForOccasion, type Person } from "./util";

// What /festivelle, the buttons and the modals do. Slack wants an answer within 3 seconds, so anything slower
// (creating a celebration, user lookups, posting) runs in after() and answers through response_url / chat.postMessage.

const json = (b: unknown) => Response.json(b);
const ok = () => new Response(null, { status: 200 });
const ephemeral = (text: string) => json({ response_type: "ephemeral", text });

const HELP = [
  "*Festivelle for Slack* ✦",
  "• `/festivelle card @person [occasion]` — start a group card everyone can sign (birthday, farewell, thank you…)",
  "• `/festivelle invite` — create an event invitation with Going / Not going buttons",
  "• `/festivelle upcoming` — birthdays, work anniversaries and events in the next 30 days",
  "• `/festivelle help` — this list",
].join("\n");

// ── Cards ──
async function createCard(install: Install, recipient: string, occasion: string, slackUserId?: string | null) {
  const template = templateForOccasion(occasion);
  const id = await createCelebration({ workspaceId: install.workspace_id, ownerId: install.installed_by, template, client: `Slack · ${recipient}`.slice(0, 120), language: "en", ui: "en" });
  const from = install.team_name ? `From all of us at ${install.team_name}` : "From all of us";
  await sql`UPDATE weddings SET profile = profile || ${JSON.stringify({ partner1: recipient, tradition: occasion || "a celebration", blessing: from, ...(slackUserId ? { slackUserId } : {}) })}::jsonb WHERE id = ${id}`;
  const [doc] = (await sql`SELECT id FROM documents WHERE wedding_id = ${id} AND kind = 'greeting' ORDER BY position LIMIT 1`) as { id: string }[];
  return { weddingId: id, docId: doc?.id ?? null, url: `${appBase()}/studio/${id}?piece=greeting` };
}

const cardBlocks = (recipient: string, occasion: string, c: { weddingId: string; docId: string | null; url: string }) => [
  { type: "section", text: { type: "mrkdwn", text: `💌 A card for *${recipient}*${occasion ? ` — ${occasion}` : ""}. Add a few words; everyone's message appears on the card.` } },
  {
    type: "actions",
    elements: [
      { type: "button", style: "primary", text: { type: "plain_text", text: "Sign the card" }, action_id: "sign_card", value: `${c.weddingId}:${c.docId ?? ""}` },
      { type: "button", text: { type: "plain_text", text: "Open in Festivelle" }, url: c.url, action_id: "open_card" },
    ],
  },
];

async function cardFromCommand(install: Install, text: string, responseUrl: string) {
  const p = parseCard(text);
  if (!p) return respond(responseUrl, { response_type: "ephemeral", text: "Try `/festivelle card @person birthday`." });
  const token = await botToken(install);
  const name = p.userId ? (await userInfo(token, p.userId).catch(() => null))?.name ?? p.name ?? "a teammate" : p.name ?? "a teammate";
  const c = await createCard(install, name, p.occasion, p.userId);
  await respond(responseUrl, { response_type: "in_channel", text: `A card for ${name}`, blocks: cardBlocks(name, p.occasion, c) });
}

// ── Upcoming ──
async function upcoming(install: Install, responseUrl: string) {
  const people = (await sql`SELECT id, name, birthday_day, birthday_month, work_start::text, celebrate_birthday FROM team_people WHERE workspace_id = ${install.workspace_id}`) as Person[];
  const lines: string[] = [];
  const today = new Date();
  for (let d = 0; d <= 30; d++) {
    const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + d));
    const label = d === 0 ? "Today" : d === 1 ? "Tomorrow" : day.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
    for (const x of dueOn(people, day, 0).filter((x) => x.when === "today"))
      lines.push(`• ${label} — ${x.name}: ${x.kind === "birthday" ? "birthday 🎂" : `${x.years} year${x.years === 1 ? "" : "s"} with the team ✨`}`);
  }
  const events = (await sql`SELECT profile->>'partner1' AS name, profile->>'date' AS date FROM weddings
    WHERE workspace_id = ${install.workspace_id} AND profile->>'date' >= to_char(now(), 'YYYY-MM-DD')
    ORDER BY profile->>'date' LIMIT 5`) as { name: string | null; date: string }[];
  for (const e of events) lines.push(`• ${e.date} — event: ${e.name ?? "untitled"}`);
  await respond(responseUrl, { response_type: "ephemeral", text: lines.length ? `*Coming up*\n${lines.join("\n")}` : "Nothing in the next 30 days. Add people and dates in Festivelle → Workspace → Slack." });
}

// ── Invite modal ──
const inviteModal = (channel: string) => ({
  type: "modal",
  callback_id: "invite",
  private_metadata: channel,
  title: { type: "plain_text", text: "New invitation" },
  submit: { type: "plain_text", text: "Create & post" },
  close: { type: "plain_text", text: "Cancel" },
  blocks: [
    { type: "input", block_id: "name", label: { type: "plain_text", text: "Event name" }, element: { type: "plain_text_input", action_id: "v", max_length: 80, placeholder: { type: "plain_text", text: "Year-end party" } } },
    { type: "input", block_id: "date", label: { type: "plain_text", text: "Date" }, element: { type: "datepicker", action_id: "v" } },
    { type: "input", block_id: "venue", optional: true, label: { type: "plain_text", text: "Venue" }, element: { type: "plain_text_input", action_id: "v", max_length: 120 } },
  ],
});

const signModal = (value: string, recipient: string) => ({
  type: "modal",
  callback_id: "sign_card",
  private_metadata: value,
  title: { type: "plain_text", text: "Sign the card" },
  submit: { type: "plain_text", text: "Sign" },
  close: { type: "plain_text", text: "Cancel" },
  blocks: [
    { type: "input", block_id: "msg", label: { type: "plain_text", text: `Your message for ${recipient}`.slice(0, 150) }, element: { type: "plain_text_input", action_id: "v", multiline: true, max_length: 500 } },
  ],
});

async function postInvite(install: Install, channel: string, name: string, date: string, venue: string) {
  const id = await createCelebration({ workspaceId: install.workspace_id, ownerId: install.installed_by, template: "onyx-gala", client: `Slack · ${name}`.slice(0, 120), language: "en", ui: "en" });
  const events = [{ name, date, ...(venue ? { venue } : {}) }];
  await sql`UPDATE weddings SET profile = profile || ${JSON.stringify({ partner1: name, date, ...(venue ? { venue } : {}), events })}::jsonb WHERE id = ${id}`;
  const token = await botToken(install);
  const when = new Date(date + "T00:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const blocks = [
    { type: "section", text: { type: "mrkdwn", text: `✦ *${name}*\n${when}${venue ? ` · ${venue}` : ""}` } },
    {
      type: "actions",
      elements: [
        { type: "button", style: "primary", text: { type: "plain_text", text: "Going" }, action_id: "rsvp_yes", value: id },
        { type: "button", text: { type: "plain_text", text: "Not going" }, action_id: "rsvp_no", value: id },
        { type: "button", text: { type: "plain_text", text: "Open in Festivelle" }, url: `${appBase()}/studio/${id}`, action_id: "open_event" },
      ],
    },
  ];
  for (const ch of [channel, install.channel_id].filter((c, i, a): c is string => !!c && a.indexOf(c) === i)) {
    try { await slackApi("chat.postMessage", token, { channel: ch, text: `Invitation: ${name}`, blocks }); return; }
    catch (e) { console.error("slack invite post", (e as Error).message); }
  }
}

/** The celebration must belong to the Festivelle workspace this Slack team is linked to. */
async function ownWedding(install: Install, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const r = (await sql`SELECT id, profile->>'partner1' AS name FROM weddings WHERE id = ${id} AND workspace_id = ${install.workspace_id}`) as { id: string; name: string | null }[];
  return r[0] ?? null;
}

async function rsvp(install: Install, weddingId: string, slackUser: string, attending: boolean, responseUrl: string) {
  const w = await ownWedding(install, weddingId);
  if (!w) return;
  const u = await userInfo(await botToken(install), slackUser).catch(() => ({ id: slackUser, name: "Teammate", email: null }));
  await sql.transaction([
    sql`DELETE FROM rsvps WHERE wedding_id = ${w.id} AND slack_user_id = ${slackUser}`,
    sql`INSERT INTO rsvps (wedding_id, guest_name, email, attending, party_size, slack_user_id) VALUES (${w.id}, ${u.name}, ${u.email}, ${attending}, 1, ${slackUser})`,
  ]);
  const [n] = (await sql`SELECT count(*) FILTER (WHERE attending)::int AS going FROM rsvps WHERE wedding_id = ${w.id}`) as { going: number }[];
  await respond(responseUrl, { response_type: "ephemeral", replace_original: false, text: attending ? `You're going to ${w.name ?? "the event"} ✓ (${n.going} going so far)` : `Thanks for letting us know — marked as not going.` });
}

async function makeCard(install: Install, value: string, responseUrl: string) {
  const [personId, kind] = value.split(":");
  if (!/^[0-9a-f-]{36}$/i.test(personId ?? "")) return;
  const [p] = (await sql`SELECT name, slack_user_id FROM team_people WHERE id = ${personId} AND workspace_id = ${install.workspace_id}`) as { name: string; slack_user_id: string | null }[];
  if (!p) return;
  const occasion = kind === "work_anniversary" ? "work anniversary" : "birthday";
  const c = await createCard(install, p.name, occasion, p.slack_user_id);
  await respond(responseUrl, { response_type: "in_channel", replace_original: false, text: `A card for ${p.name}`, blocks: cardBlocks(p.name, occasion, c) });
}

// ── Entry points (signature already verified by the route) ──
export async function handleCommand(form: URLSearchParams): Promise<Response> {
  const install = await installByTeam(form.get("team_id") ?? "");
  if (!install) return ephemeral("Festivelle isn't connected to this Slack workspace any more. An admin can reconnect it in Festivelle → Workspace → Slack.");
  const text = (form.get("text") ?? "").trim();
  const [sub, ...rest] = text.split(/\s+/);
  const args = rest.join(" ");
  const responseUrl = form.get("response_url") ?? "";
  const channel = form.get("channel_id") ?? "";
  // The first channel the app is used in becomes its home for daily birthday posts (changeable in Festivelle).
  if (!install.channel_id && /^[CG][A-Z0-9]+$/.test(channel)) await sql`UPDATE slack_installs SET channel_id = ${channel} WHERE id = ${install.id} AND channel_id IS NULL`;
  switch ((sub ?? "").toLowerCase()) {
    case "card":
      if (!args) return ephemeral("Who is the card for? Try `/festivelle card @anna birthday`.");
      after(() => cardFromCommand(install, args, responseUrl).catch((e) => console.error("slack card", (e as Error).message)));
      return ephemeral("Making the card… ✦");
    case "upcoming":
      after(() => upcoming(install, responseUrl).catch((e) => console.error("slack upcoming", (e as Error).message)));
      return ok();
    case "invite": {
      // trigger_id expires in 3 s, so the modal opens right away.
      const trigger = form.get("trigger_id") ?? "";
      try { await slackApi("views.open", await botToken(install), { trigger_id: trigger, view: inviteModal(channel) }); return ok(); }
      catch (e) { console.error("slack invite modal", (e as Error).message); return ephemeral("Couldn't open the form — please try again."); }
    }
    default:
      return ephemeral(HELP);
  }
}

type Payload = {
  type: string;
  team?: { id: string };
  user: { id: string; name?: string; username?: string };
  trigger_id?: string;
  response_url?: string;
  actions?: { action_id: string; value?: string }[];
  view?: { callback_id: string; private_metadata?: string; state: { values: Record<string, Record<string, { value?: string | null; selected_date?: string | null }>> } };
};

export async function handleInteraction(p: Payload): Promise<Response> {
  const install = await installByTeam(p.team?.id ?? "");
  if (!install) return ok();
  if (p.type === "block_actions") {
    const a = p.actions?.[0];
    if (!a) return ok();
    const responseUrl = p.response_url ?? "";
    if (a.action_id === "sign_card") {
      const [weddingId] = (a.value ?? "").split(":");
      const w = await ownWedding(install, weddingId);
      if (!w) return ok();
      try { await slackApi("views.open", await botToken(install), { trigger_id: p.trigger_id, view: signModal(a.value ?? "", w.name ?? "them") }); }
      catch (e) { console.error("slack sign modal", (e as Error).message); }
      return ok();
    }
    if (a.action_id === "rsvp_yes" || a.action_id === "rsvp_no") {
      after(() => rsvp(install, a.value ?? "", p.user.id, a.action_id === "rsvp_yes", responseUrl).catch((e) => console.error("slack rsvp", (e as Error).message)));
      return ok();
    }
    if (a.action_id === "make_card") {
      after(() => makeCard(install, a.value ?? "", responseUrl).catch((e) => console.error("slack make card", (e as Error).message)));
      return ok();
    }
    return ok(); // link buttons
  }
  if (p.type === "view_submission" && p.view) {
    const v = p.view.state.values;
    if (p.view.callback_id === "sign_card") {
      const [weddingId, docId] = (p.view.private_metadata ?? "").split(":");
      const w = await ownWedding(install, weddingId);
      const message = (v.msg?.v?.value ?? "").trim().slice(0, 500);
      if (!w || !message) return json({ response_action: "errors", errors: { msg: "Please write a few words." } });
      const name = (p.user.name || p.user.username || "Teammate").slice(0, 80);
      const doc = /^[0-9a-f-]{36}$/i.test(docId ?? "") ? docId : null;
      const [sig] = (await sql`INSERT INTO card_signatures (wedding_id, doc_id, author_name, message, slack_user_id)
        VALUES (${w.id}, ${doc}, ${name}, ${message}, ${p.user.id})
        ON CONFLICT (wedding_id, slack_user_id) WHERE slack_user_id IS NOT NULL DO UPDATE SET message = EXCLUDED.message, created_at = now()
        RETURNING id`) as { id: string }[];
      // The real name (not the @handle) is looked up afterwards.
      after(async () => {
        const u = await userInfo(await botToken(install), p.user.id).catch(() => null);
        if (u) await sql`UPDATE card_signatures SET author_name = ${u.name} WHERE id = ${sig.id}`;
      });
      return ok();
    }
    if (p.view.callback_id === "invite") {
      const name = (v.name?.v?.value ?? "").trim().slice(0, 80);
      const date = v.date?.v?.selected_date ?? "";
      const venue = (v.venue?.v?.value ?? "").trim().slice(0, 120);
      if (!name) return json({ response_action: "errors", errors: { name: "Please name the event." } });
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ response_action: "errors", errors: { date: "Please pick a date." } });
      const channel = /^[CG][A-Z0-9]+$/.test(p.view.private_metadata ?? "") ? p.view.private_metadata! : "";
      after(() => postInvite(install, channel, name, date, venue).catch((e) => console.error("slack invite", (e as Error).message)));
      return ok();
    }
  }
  return ok();
}

// ── Daily cron: birthdays and work anniversaries on the day, and a heads-up 3 days before ──
export async function runSlackDaily(today = new Date()) {
  const installs = (await sql`SELECT * FROM slack_installs WHERE channel_id IS NOT NULL`.catch(() => [])) as Install[];
  const day = today.toISOString().slice(0, 10);
  let posted = 0;
  for (const install of installs) {
    const people = (await sql`SELECT id, name, birthday_day, birthday_month, work_start::text, celebrate_birthday FROM team_people WHERE workspace_id = ${install.workspace_id}`) as Person[];
    const due = dueOn(people, today, 3);
    if (!due.length) continue;
    let token: string;
    try { token = await botToken(install); } catch { continue; }
    for (const d of due) {
      const kind = `${d.kind}:${d.when}`;
      const claimed = (await sql`INSERT INTO slack_posts (person_id, kind, day) VALUES (${d.personId}, ${kind}, ${day}) ON CONFLICT DO NOTHING RETURNING person_id`) as unknown[];
      if (!claimed.length) continue;
      const what = d.kind === "birthday" ? "birthday 🎂" : `${d.years}-year work anniversary ✨`;
      const text = d.when === "today" ? `Today is *${d.name}*'s ${what}` : `Heads-up: *${d.name}*'s ${what} is in 3 days — start a card everyone can sign?`;
      try {
        await slackApi("chat.postMessage", token, {
          channel: install.channel_id, text: text.replace(/\*/g, ""),
          blocks: [
            { type: "section", text: { type: "mrkdwn", text } },
            { type: "actions", elements: [{ type: "button", style: "primary", text: { type: "plain_text", text: "Make a card" }, action_id: "make_card", value: `${d.personId}:${d.kind}` }] },
          ],
        });
        posted++;
      } catch (e) {
        console.error("slack daily", (e as Error).message);
        await sql`DELETE FROM slack_posts WHERE person_id = ${d.personId} AND kind = ${kind} AND day = ${day}`;
      }
    }
  }
  return { installs: installs.length, posted };
}
