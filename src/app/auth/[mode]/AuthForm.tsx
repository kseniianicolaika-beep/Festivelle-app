"use client";
import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  // Sign-up needs explicit, unticked-by-default consent (152-FZ / DPDP). It's recorded with the account (lib/consent).
  const [agree, setAgree] = useState(mode === "sign-in");
  const blocked = pending || !agree;

  async function onSubmit(form: FormData) {
    setPending(true);
    setError(null);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    const res =
      mode === "sign-up"
        ? await authClient.signUp.email({ email, password, name: String(form.get("name") || email.split("@")[0]) })
        : await authClient.signIn.email({ email, password });
    if (res.error) {
      setError(res.error.message ?? "Something went wrong");
      setPending(false);
      return;
    }
    const next = new URLSearchParams(window.location.search).get("next");
    window.location.href = next?.startsWith("/") ? next : "/studio";
  }

  // Switching between sign-in and sign-up keeps ?next= (e.g. a template chosen on festivelle.love).
  const keepNext = (e: React.MouseEvent<HTMLAnchorElement>) => { e.preventDefault(); window.location.assign(e.currentTarget.pathname + window.location.search); };

  async function google() {
    setPending(true);
    const next = new URLSearchParams(window.location.search).get("next");
    const res = await authClient.signIn.social({ provider: "google", callbackURL: next?.startsWith("/") ? next : "/studio" });
    if (res?.error) { setError(res.error.message ?? "Google sign-in failed"); setPending(false); }
  }

  return (
    <form action={onSubmit} className="mt-9 space-y-3">
      {mode === "sign-up" && (
        <label className="flex items-start gap-2.5 rounded-2xl bg-white/60 px-4 py-3 text-xs leading-relaxed text-muted">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5" />
          <span>
            I accept the <a className="underline" href="https://www.festivelle.love/terms/" target="_blank" rel="noopener noreferrer">Terms of Service</a> and agree to the processing of my personal data under the{" "}
            <a className="underline" href="https://www.festivelle.love/personal-data/" target="_blank" rel="noopener noreferrer">Personal Data Policy</a> (<a className="underline" href="https://www.festivelle.love/consent/" target="_blank" rel="noopener noreferrer">consent</a>).{" "}
            <span lang="ru">По-русски: <a className="underline" href="https://www.festivelle.love/ru/offer/" target="_blank" rel="noopener noreferrer">оферта</a>, <a className="underline" href="https://www.festivelle.love/ru/personal-data/" target="_blank" rel="noopener noreferrer">политика</a>, <a className="underline" href="https://www.festivelle.love/ru/consent/" target="_blank" rel="noopener noreferrer">согласие</a>.</span>
          </span>
        </label>
      )}
      <button type="button" onClick={google} disabled={blocked} className="btn btn-ghost w-full !py-3.5 disabled:opacity-60">
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.3 12 2.3 6.7 2.3 2.4 6.6 2.4 12s4.3 9.7 9.6 9.7c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12Z" /></svg>
        Continue with Google
      </button>
      <div className="flex items-center gap-3 py-2 text-[11px] uppercase tracking-[0.25em] text-muted"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
      {mode === "sign-up" && <input name="name" placeholder="Your name" className="field" autoComplete="name" />}
      <input name="email" type="email" required placeholder="Email" className="field" autoComplete="email" />
      <input name="password" type="password" required minLength={8} placeholder="Password (8+ characters)" className="field" autoComplete={mode === "sign-up" ? "new-password" : "current-password"} />
      {mode === "sign-in" && <p className="text-right text-xs"><Link className="text-muted underline hover:text-ink" href="/auth/forgot-password">Forgot password?</Link></p>}
      {error && <p role="alert" className="text-sm text-rose">{error}</p>}
      {mode === "sign-in" && <p className="text-center text-[11px] text-muted">New accounts created with Google accept the <a className="underline" href="https://www.festivelle.love/terms/" target="_blank" rel="noopener noreferrer">Terms</a> and <a className="underline" href="https://www.festivelle.love/personal-data/" target="_blank" rel="noopener noreferrer">Personal Data Policy</a>.</p>}
      <button disabled={blocked} className="btn btn-dark w-full disabled:opacity-60">{pending ? "One moment…" : mode === "sign-up" ? "Create account" : "Sign in"}</button>
      <p className="pt-4 text-center text-sm text-muted">
        {mode === "sign-up" ? <>Already have an account? <Link className="text-ink underline" href="/auth/sign-in" onClick={keepNext}>Sign in</Link></> : <>New here? <Link className="text-ink underline" href="/auth/sign-up" onClick={keepNext}>Create an account</Link></>}
      </p>
    </form>
  );
}
