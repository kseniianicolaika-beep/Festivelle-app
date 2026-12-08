"use client";
import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { useUiLang } from "@/components/UiLang";
import { VerifyEmail } from "@/components/VerifyEmail";

// The optional marketing choice travels to the first studio visit in a short-lived cookie (lib/workspace.ts records it).
const rememberMarketing = (on: boolean) => {
  document.cookie = `fv-mkt=${on ? 1 : 0}; path=/; max-age=3600; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
};

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  // Sign-up needs explicit, unticked-by-default consent (152-FZ / DPDP): the terms and, separately, personal-data
  // processing. Marketing emails are a third, optional box. All are recorded with the account (lib/consent).
  const { t: tr, ru } = useUiLang();
  const [terms, setTerms] = useState(mode === "sign-in");
  const [dataOk, setDataOk] = useState(mode === "sign-in");
  const [marketing, setMarketing] = useState(false);
  const agree = terms && dataOk;
  const blocked = pending || !agree;
  const legal = (path: string) => `https://festivelle.love${ru ? "/ru" : ""}${path}`;
  // Email verification (Neon Auth "Verify at sign-up" with codes): after sign-up — or a sign-in of a not-yet-verified
  // account — the form turns into a 6-digit code step. The password stays in memory only to sign in afterwards.
  const [verify, setVerify] = useState<null | { email: string; password: string; sent: boolean }>(null);
  const goNext = () => {
    const next = new URLSearchParams(window.location.search).get("next");
    window.location.href = next?.startsWith("/") ? next : "/studio";
  };
  const notVerified = (e: { code?: string; status?: number; message?: string }) => e.code === "EMAIL_NOT_VERIFIED" || /not verified/i.test(e.message ?? "");

  async function onSubmit(form: FormData) {
    setPending(true);
    setError(null);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    if (mode === "sign-up") rememberMarketing(marketing);
    const res =
      mode === "sign-up"
        ? await authClient.signUp.email({ email, password, name: String(form.get("name") || email.split("@")[0]) })
        : await authClient.signIn.email({ email, password });
    if (res.error) {
      setPending(false);
      // Signing in before verifying: send a fresh code and show the code step.
      if (mode === "sign-in" && notVerified(res.error)) return setVerify({ email, password, sent: false });
      setError(res.error.message ?? tr("Something went wrong", "Что-то пошло не так"));
      return;
    }
    // Sign-up with verification required: no session yet; Neon Auth has emailed a code.
    const user = (res.data as { user?: { emailVerified?: boolean } } | null)?.user;
    if (mode === "sign-up" && user && !user.emailVerified) { setPending(false); return setVerify({ email, password, sent: true }); }
    goNext();
  }

  async function afterVerified(hasSession: boolean) {
    if (!hasSession && verify) {
      const r = await authClient.signIn.email({ email: verify.email, password: verify.password });
      if (r.error) { setVerify(null); setError(tr("Your email is verified — please sign in.", "Email подтверждён — войдите, пожалуйста.")); return; }
    }
    goNext();
  }

  // Switching between sign-in and sign-up keeps ?next= (e.g. a template chosen on festivelle.love).
  const keepNext = (e: React.MouseEvent<HTMLAnchorElement>) => { e.preventDefault(); window.location.assign(e.currentTarget.pathname + window.location.search); };

  async function google() {
    setPending(true);
    if (mode === "sign-up") rememberMarketing(marketing);
    const next = new URLSearchParams(window.location.search).get("next");
    const res = await authClient.signIn.social({ provider: "google", callbackURL: next?.startsWith("/") ? next : "/studio" });
    if (res?.error) { setError(res.error.message ?? tr("Google sign-in failed", "Не удалось войти через Google")); setPending(false); }
  }

  if (verify)
    return (
      <div>
        <p className="mt-6 text-center font-display text-2xl">{tr("Check your inbox", "Проверьте почту")}</p>
        <VerifyEmail email={verify.email} sent={verify.sent} onVerified={afterVerified} onBack={() => { setVerify(null); setError(null); }} />
      </div>
    );

  return (
    <form action={onSubmit} className="mt-9 space-y-3">
      {mode === "sign-up" && (
        <div className="space-y-2 rounded-2xl bg-white/60 px-4 py-3 text-xs leading-relaxed text-muted">
          <label className="flex items-start gap-2.5">
            <input type="checkbox" required checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-0.5" />
            <span>
              {tr("I accept the ", "Я принимаю ")}
              <a className="underline" href={legal(ru ? "/offer/" : "/terms/")} target="_blank" rel="noopener noreferrer">{tr("Terms of Service", "публичную оферту")}</a>.
            </span>
          </label>
          <label className="flex items-start gap-2.5">
            <input type="checkbox" required checked={dataOk} onChange={(e) => setDataOk(e.target.checked)} className="mt-0.5" />
            <span>
              {tr("I consent to the ", "Я даю ")}
              <a className="underline" href={legal("/consent/")} target="_blank" rel="noopener noreferrer">{tr("processing of my personal data", "согласие на обработку моих персональных данных")}</a>
              {tr(" under the ", " в соответствии с ")}
              <a className="underline" href={legal("/privacy/")} target="_blank" rel="noopener noreferrer">{tr("Privacy Policy", "Политикой конфиденциальности")}</a>. {tr("(Required)", "(Обязательно)")}
            </span>
          </label>
          <label className="flex items-start gap-2.5">
            <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="mt-0.5" />
            <span>{tr("Send me tips, offers and reminders by email. Optional: you can turn this off any time in Settings.", "Присылайте мне советы, предложения и напоминания по email. Необязательно: можно отключить в любой момент в настройках.")}</span>
          </label>
        </div>
      )}
      <button type="button" onClick={google} disabled={blocked} className="btn btn-ghost w-full !py-3.5 disabled:opacity-60">
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.3 12 2.3 6.7 2.3 2.4 6.6 2.4 12s4.3 9.7 9.6 9.7c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12Z" /></svg>
        {tr("Continue with Google", "Продолжить с Google")}
      </button>
      <div className="flex items-center gap-3 py-2 text-[11px] uppercase tracking-[0.25em] text-muted"><span className="h-px flex-1 bg-line" />{tr("or", "или")}<span className="h-px flex-1 bg-line" /></div>
      {mode === "sign-up" && <input name="name" placeholder={tr("Your name", "Ваше имя")} className="field" autoComplete="name" />}
      <input name="email" type="email" required placeholder={tr("Email", "Эл. почта")} className="field" autoComplete="email" />
      <input name="password" type="password" required minLength={8} placeholder={tr("Password (8+ characters)", "Пароль (не менее 8 символов)")} className="field" autoComplete={mode === "sign-up" ? "new-password" : "current-password"} />
      {mode === "sign-in" && <p className="text-right text-xs"><Link className="text-muted underline hover:text-ink" href="/auth/forgot-password">{tr("Forgot password?", "Забыли пароль?")}</Link></p>}
      {error && <p role="alert" className="text-sm text-rose">{error}</p>}
      {mode === "sign-in" && <p className="text-center text-[11px] text-muted">{tr("New accounts created with Google accept the ", "Создавая аккаунт через Google, вы принимаете ")}<a className="underline" href={legal(ru ? "/offer/" : "/terms/")} target="_blank" rel="noopener noreferrer">{tr("Terms", "оферту")}</a>{tr(" and consent to the ", " и даёте ")}<a className="underline" href={legal("/consent/")} target="_blank" rel="noopener noreferrer">{tr("processing of personal data", "согласие на обработку персональных данных")}</a> (<a className="underline" href={legal("/privacy/")} target="_blank" rel="noopener noreferrer">{tr("Privacy Policy", "Политика конфиденциальности")}</a>).</p>}
      <button disabled={blocked} className="btn btn-dark w-full disabled:opacity-60">{pending ? tr("One moment…", "Минутку…") : mode === "sign-up" ? tr("Create account", "Создать аккаунт") : tr("Sign in", "Войти")}</button>
      <p className="pt-4 text-center text-sm text-muted">
        {mode === "sign-up" ? <>{tr("Already have an account?", "Уже есть аккаунт?")} <Link className="text-ink underline" href="/auth/sign-in" onClick={keepNext}>{tr("Sign in", "Войти")}</Link></> : <>{tr("New here?", "Впервые у нас?")} <Link className="text-ink underline" href="/auth/sign-up" onClick={keepNext}>{tr("Create an account", "Создать аккаунт")}</Link></>}
      </p>
    </form>
  );
}
