// The mass-invitation e-mail: invitation card image (links to the guest's personal page), the host's message with
// {first_name} merged in, a big RSVP button and an unsubscribe line. Pure (no server imports): the composer
// renders the live preview with the same function the queue uses to send.

export type InviteEmailTheme = { bg: string; surface: string; ink: string; muted: string; accent: string; gold: string };

export type InviteEmailInput = {
  theme: InviteEmailTheme;
  names: string; // "Anna & Mark"
  subject: string;
  body: string; // plain text written by the host / AI; blank lines = paragraphs; {first_name}, {name} merge fields
  button: string;
  guestName: string;
  link: string; // personal RSVP link (?g=token)
  cardUrl: string; // invitation card image
  unsubscribeUrl: string;
  lang: string;
};

export const MERGE_HELP = "{first_name}";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** {first_name} / {name} → the guest's names (plain text; escaping happens when rendering). */
export function merge(text: string, guestName: string) {
  const full = guestName.trim();
  const first = full.split(/\s+/)[0] || full;
  return text.replace(/\{\s*first[_ ]?name\s*\}/gi, first).replace(/\{\s*name\s*\}/gi, full);
}

const FOOT: Record<string, [string, string]> = {
  en: ["You received this because the hosts invited you.", "Don’t want e-mails from these hosts?"],
  ru: ["Вы получили это письмо, потому что хозяева праздника пригласили вас.", "Не хотите получать письма от этих хозяев?"],
};
const UNSUB: Record<string, string> = { en: "Unsubscribe", ru: "Отписаться" };

export function renderInviteEmail(i: InviteEmailInput) {
  const th = i.theme;
  const lang = i.lang === "ru" ? "ru" : "en";
  const paras = merge(i.body, i.guestName).trim().split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
    .map((p) => `<p style="margin:0 0 16px;font-size:17px;line-height:1.65;color:${th.ink}">${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
  const subject = merge(i.subject, i.guestName);
  const html = `<!doctype html><html lang="${esc(i.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:${th.bg};font-family:Georgia,'Times New Roman',serif;color:${th.ink}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${th.bg}"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${th.surface};border:1px solid ${th.gold};border-radius:6px">
<tr><td align="center" style="padding:28px 28px 8px">
<a href="${esc(i.link)}" style="text-decoration:none"><img src="${esc(i.cardUrl)}" width="480" alt="${esc(i.names)}" style="display:block;width:100%;max-width:480px;height:auto;border:0;border-radius:4px"></a>
</td></tr>
<tr><td style="padding:24px 36px 8px">${paras}</td></tr>
<tr><td align="center" style="padding:8px 36px 36px">
<a href="${esc(i.link)}" style="display:inline-block;padding:18px 44px;background:${th.accent};color:#ffffff;text-decoration:none;font-family:Helvetica,Arial,sans-serif;font-size:15px;letter-spacing:2px;text-transform:uppercase;border-radius:999px">${esc(i.button)}</a>
<p style="margin:16px 0 0;font-family:Helvetica,Arial,sans-serif;font-size:12px;color:${th.muted}"><a href="${esc(i.link)}" style="color:${th.muted}">${esc(i.link.replace(/^https?:\/\//, ""))}</a></p>
</td></tr></table>
<p style="max-width:520px;margin:18px auto 0;font-family:Helvetica,Arial,sans-serif;font-size:11px;line-height:1.5;color:${th.muted}">${FOOT[lang][0]} ${FOOT[lang][1]} <a href="${esc(i.unsubscribeUrl)}" style="color:${th.muted}">${UNSUB[lang]}</a></p>
</td></tr></table></body></html>`;
  return { subject, html };
}
