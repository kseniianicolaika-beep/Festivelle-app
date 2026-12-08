"use client";
import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth/client";
import { useUiLang } from "@/components/UiLang";

const COOLDOWN = 60; // seconds between resends

/**
 * Email verification with a 6-digit code (Neon Auth email OTP, delivered by /api/email/auth-webhook).
 * `sent`: a code is already on its way (sign-up sends one automatically); otherwise the first one is sent on mount.
 * `onVerified` runs after Neon Auth confirms the code (sign the user in / reload).
 */
export function VerifyEmail({ email, sent = false, onVerified, onBack }: { email: string; sent?: boolean; onVerified: (hasSession: boolean) => Promise<void> | void; onBack?: () => void }) {
  const { t } = useUiLang();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [wait, setWait] = useState(sent ? COOLDOWN : 0);
  const input = useRef<HTMLInputElement>(null);
  const first = useRef(true);

  useEffect(() => { if (wait <= 0) return; const id = setTimeout(() => setWait((w) => w - 1), 1000); return () => clearTimeout(id); }, [wait]);

  async function resend() {
    if (wait > 0) return;
    setError(null); setNote(null);
    setWait(COOLDOWN);
    const res = await authClient.emailOtp.sendVerificationOtp({ email, type: "email-verification" });
    if (res.error) {
      setWait(0);
      setError(res.error.status === 429 ? t("Too many codes requested — please wait a few minutes.", "Слишком много запросов — подождите несколько минут.") : t("We couldn't send the code — try again in a moment.", "Не получилось отправить код — попробуйте чуть позже."));
      return;
    }
    setNote(t("A new code is on its way.", "Новый код уже в пути."));
    input.current?.focus();
  }

  useEffect(() => {
    if (first.current && !sent) void resend();
    first.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    const otp = code.replace(/\D/g, "");
    if (otp.length !== 6) return setError(t("Enter the 6 digits from the email.", "Введите 6 цифр из письма."));
    setPending(true); setError(null); setNote(null);
    const res = await authClient.emailOtp.verifyEmail({ email, otp });
    if (res.error) {
      setPending(false);
      const c = `${res.error.code ?? ""} ${res.error.message ?? ""}`;
      setError(/expire/i.test(c) ? t("This code has expired — tap “Send a new code”.", "Срок действия кода истёк — нажмите «Отправить новый код».")
        : /attempt|too many/i.test(c) || res.error.status === 429 ? t("Too many tries — request a new code.", "Слишком много попыток — запросите новый код.")
        : t("That code didn't match — check the latest email and try again.", "Код не подошёл — проверьте последнее письмо и попробуйте ещё раз."));
      return;
    }
    const data = res.data as { session?: unknown; token?: string | null } | null;
    try { await onVerified(!!(data?.session || data?.token)); } finally { setPending(false); }
  }

  return (
    <form onSubmit={verify} className="mt-9 space-y-3" noValidate>
      <p className="text-center text-sm text-muted">{t("We sent a 6-digit code to", "Мы отправили 6-значный код на")} <span className="break-all text-ink">{email}</span>. {t("It's valid for 15 minutes.", "Он действует 15 минут.")}</p>
      <label className="sr-only" htmlFor="fv-otp">{t("Verification code", "Код подтверждения")}</label>
      <input id="fv-otp" ref={input} autoFocus value={code} onChange={(e) => setCode(e.target.value.replace(/[^\d]/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" aria-invalid={!!error} aria-describedby={error ? "fv-otp-err" : undefined} className="field text-center text-2xl tracking-[0.5em]" />
      {error && <p id="fv-otp-err" role="alert" className="text-sm text-rose">{error}</p>}
      {note && <p role="status" className="text-sm text-muted">{note}</p>}
      <button disabled={pending || code.length !== 6} className="btn btn-dark w-full disabled:opacity-60">{pending ? t("Checking…", "Проверяю…") : t("Verify email", "Подтвердить email")}</button>
      <div className="flex items-center justify-between pt-2 text-xs text-muted">
        <button type="button" onClick={resend} disabled={wait > 0} className="underline disabled:no-underline disabled:opacity-60">{wait > 0 ? t(`Send a new code in ${wait}s`, `Новый код через ${wait} с`) : t("Send a new code", "Отправить новый код")}</button>
        {onBack && <button type="button" onClick={onBack} className="underline">{t("Use a different email", "Другой email")}</button>}
      </div>
      <p className="text-center text-[11px] text-muted">{t("No email? Check spam or promotions.", "Нет письма? Проверьте «Спам» и «Промоакции».")}</p>
    </form>
  );
}
