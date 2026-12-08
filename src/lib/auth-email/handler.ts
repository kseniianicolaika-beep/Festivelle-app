// Neon Auth email webhook (send.otp, send.magic_link): sign-up codes, password-reset codes and
// sign-in links, delivered through Sequenzy (Resend only as a fallback when configured).
// Verifies Neon's Ed25519 signature over the raw body before reading anything, accepts only links on
// the auth origin, and never logs recipients, codes or links.
import { createHash } from "node:crypto";
import { z } from "zod";
import { NeonWebhookError, verifyNeonWebhook, webhookUrls } from "./neon-webhook";
import { brandedEmail, esc, sequenzyKey } from "@/lib/sequenzy";

const SEQUENZY_URL = "https://api.sequenzy.com/api/v1/transactional/send";
const RESEND_URL = "https://api.resend.com/emails";
/** Neon waits 5s per attempt (and retries twice); answer before it gives up. */
const PROVIDER_BUDGET_MS = 4000;

type Provider = "sequenzy" | "resend";
type Rendered = { from: string; to: string; subject: string; html: string; text: string; preview: string };

function configuredKey(name: string): string | null {
  const key = process.env[name]?.trim();
  return key && !/[\s\x00-\x1f\x7f]/.test(key) ? key : null;
}

let seqKey = "";
export async function authEmailProviders(): Promise<Provider[]> {
  seqKey = (await sequenzyKey()).replace(/[\s\x00-\x1f\x7f]/g, "");
  return [
    ...(seqKey ? ["sequenzy" as const] : []),
    ...(configuredKey("RESEND_API_KEY") ? ["resend" as const] : []),
  ];
}

function requestFor(provider: Provider, email: Rendered, idem: { eventId: string; hash: string }) {
  if (provider === "sequenzy") {
    return {
      url: SEQUENZY_URL,
      key: seqKey,
      idempotencyKey: `festivelle-auth-${idem.eventId}-${idem.hash}`,
      body: JSON.stringify({
        to: email.to, from: email.from, subject: email.subject, body: email.html, preview: email.preview,
        emailType: "transactional",
        // Codes must arrive unchanged: no redirect wrapping, no tracking pixel.
        trackingSettings: { clickTracking: false, openTracking: false },
      }),
    };
  }
  return {
    url: RESEND_URL,
    key: configuredKey("RESEND_API_KEY")!,
    idempotencyKey: `festivelle-auth/${idem.eventId}/${idem.hash}`,
    body: JSON.stringify({ from: email.from, to: email.to, subject: email.subject, html: email.html, text: email.text }),
  };
}

async function deliver(provider: Provider, email: Rendered, idem: { eventId: string; hash: string }, deadline: number) {
  const { url, key, idempotencyKey, body } = requestFor(provider, email, idem);
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const response = await Promise.race([
      fetch(url, { method: "POST", redirect: "error", signal: controller.signal, headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey }, body }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => { controller.abort(); reject(new NeonWebhookError(503, "Auth email delivery unavailable")); }, Math.max(0, deadline - Date.now()));
      }),
    ]);
    void response.body?.cancel().catch(() => {});
    if (!response.ok) throw Object.assign(new NeonWebhookError(503, "Auth email delivery unavailable"), { providerStatus: response.status });
  } finally { clearTimeout(timer); }
}

function logFailure(provider: Provider, eventId: string, error: unknown) {
  const status = (error as { providerStatus?: number })?.providerStatus;
  console.error(JSON.stringify({ event: "auth_email_failed", provider, status: status ?? "no_response", event_id: eventId }));
}

export const fromAddress = () => process.env.EMAIL_FROM?.trim() || "Festivelle <hello@festivelle.sequenzymail.com>";

export async function handleAuthEmail(request: Request): Promise<Response> {
  const respond = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (request.method !== "GET" && request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "GET, POST" } });
  try {
    const urls = webhookUrls();
    const providers = await authEmailProviders();
    const from = fromAddress();
    const sender = from.match(/^[^<>]*<([^<>]+)>$/)?.[1] ?? from;
    if (!providers.length || /[\x00-\x1f\x7f]/.test(from) || !z.email().safeParse(sender).success) throw new NeonWebhookError(503, "Auth email configuration unavailable");
    if (request.method === "GET") return respond({ ok: true, provider: providers[0], fallback: providers[1] ?? null });

    const event = await verifyNeonWebhook(request, urls);
    const isOtp = event.event_type === "send.otp";
    const kind = isOtp ? event.event_data.otp_type : event.event_data.link_type;
    // Neon doesn't tell us the person's language, so every auth email is bilingual: English first, then Russian.
    const T = {
      "email-verification": { en: "Your Festivelle verification code", ru: "Ваш код подтверждения Festivelle", leadEn: "Enter this code to verify your email and finish creating your account:", leadRu: "Введите этот код, чтобы подтвердить email и завершить регистрацию:" },
      "forget-password": { en: "Reset your Festivelle password", ru: "Сброс пароля Festivelle", leadEn: "Enter this code to choose a new password:", leadRu: "Введите этот код, чтобы задать новый пароль:" },
      "sign-in": { en: "Sign in to Festivelle", ru: "Вход в Festivelle", leadEn: "Enter this code to sign in:", leadRu: "Введите этот код, чтобы войти:" },
    }[kind];
    const title = T.en;
    const expiry = new Date(event.event_data.expires_at).toISOString().replace("T", " ").slice(0, 16);
    const name = event.user.name || "";
    const P = (x: string, extra = "") => `<p style="margin:0 0 14px;font-size:16px;line-height:1.6${extra}">${x}</p>`;
    const codeBox = isOtp ? `<p style="margin:6px 0 24px;padding:18px;border:1px solid #e8cdb9;border-radius:14px;background:#fff8f1;font-family:Georgia,serif;font-size:34px;letter-spacing:10px;text-align:center;color:#7a1f35">${esc(event.event_data.otp_code)}</p>` : "";
    const linkBtn = !isOtp ? `<p style="margin:0 0 24px"><a href="${esc(event.event_data.link_url)}" style="display:inline-block;padding:14px 30px;background:#7a1f35;color:#fff;text-decoration:none;border-radius:999px;font-family:Helvetica,Arial,sans-serif;font-size:14px">${esc(title)}</a></p>` : "";
    const small = (x: string) => `<p style="margin:0 0 10px;font-size:13px;color:#8a6f68">${x}</p>`;
    const html = brandedEmail(title,
      P(esc(name ? `Hello ${name},` : "Hello,")) + P(esc(isOtp ? T.leadEn : "Tap the button to continue:")) + codeBox + linkBtn +
      small(`Valid until ${esc(expiry)} UTC (15 minutes). Never share this ${isOtp ? "code" : "link"} — Festivelle will never ask for it. If you didn't request it, you can ignore this email.`) +
      `<div lang="ru" style="margin-top:22px;padding-top:18px;border-top:1px solid #f0e0d4">` +
      P(`<b style="font-weight:400;color:#7a1f35">${esc(T.ru)}</b>`) + P(esc(name ? `Здравствуйте, ${name}!` : "Здравствуйте!")) +
      P(esc(isOtp ? `${T.leadRu} ${event.event_data.otp_code}` : "Нажмите кнопку выше, чтобы продолжить.")) +
      small(`Действует до ${esc(expiry)} UTC (15 минут). Никому не сообщайте ${isOtp ? "этот код" : "эту ссылку"}. Если вы ничего не запрашивали, просто проигнорируйте письмо.`) + `</div>`);
    const email: Rendered = {
      from, to: event.user.email, subject: isOtp ? `${T.en} · ${T.ru}` : title,
      html,
      text: `${T.en}\n\n${name ? `Hello ${name},` : "Hello,"}\n${isOtp ? `${T.leadEn} ${event.event_data.otp_code}` : `Continue: ${event.event_data.link_url}`}\n\nValid until ${expiry} UTC. Never share this ${isOtp ? "code" : "link"}.\n\n${T.ru}\n${isOtp ? `${T.leadRu} ${event.event_data.otp_code}` : `Продолжить: ${event.event_data.link_url}`}\n\nFestivelle`,
      preview: isOtp ? `${T.en} · ${T.ru}` : title,
    };
    const idem = { eventId: event.event_id, hash: createHash("sha256").update(JSON.stringify(email)).digest("hex") };
    const deadline = Date.now() + PROVIDER_BUDGET_MS;
    let lastError: unknown;
    for (const [i, provider] of providers.entries()) {
      try {
        await deliver(provider, email, idem, i < providers.length - 1 ? Math.min(deadline, Date.now() + 2500) : deadline);
        return respond({ ok: true });
      } catch (error) {
        lastError = error;
        logFailure(provider, event.event_id, error);
        if (Date.now() >= deadline) break;
      }
    }
    throw lastError instanceof NeonWebhookError ? lastError : new NeonWebhookError(503, "Auth email unavailable");
  } catch (error) {
    return respond({ error: error instanceof NeonWebhookError ? error.message : "Auth email unavailable" }, error instanceof NeonWebhookError ? error.status : 503);
  }
}
