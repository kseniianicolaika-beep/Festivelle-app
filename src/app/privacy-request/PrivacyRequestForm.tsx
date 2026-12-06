"use client";
import { useState } from "react";
import { useUiLang } from "@/components/UiLang";

export function PrivacyRequestForm({ link = "" }: { link?: string }) {
  const { lang, t, ru } = useUiLang();
  const [agree, setAgree] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const legal = (path: string) => `https://festivelle.love${ru ? "/ru" : ""}${path}`;

  async function submit(form: FormData) {
    setState("sending");
    setError(null);
    const body = Object.fromEntries(form.entries());
    const res = await fetch("/api/privacy-request", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, consent: agree, lang }) }).catch(() => null);
    const j = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok && !j.error) return setState("done");
    setError(j.error ?? t("Something went wrong — please try again.", "Что-то пошло не так — попробуйте ещё раз."));
    setState("idle");
  }

  if (state === "done")
    return (
      <p role="status" className="mt-8 rounded-2xl bg-white/70 px-5 py-6 text-center text-sm">
        {t("Thank you — we’ve received your request and will reply by email, usually within 10 working days.", "Спасибо — мы получили ваш запрос и ответим по email, обычно в течение 10 рабочих дней.")}
      </p>
    );

  return (
    <form action={submit} className="mt-8 space-y-3">
      {/* Honeypot: hidden from people, filled by bots. */}
      <input type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <input name="name" required maxLength={120} placeholder={t("Your name", "Ваше имя")} autoComplete="name" className="field" />
      <input name="email" type="email" required maxLength={254} placeholder={t("Email we should reply to", "Email для ответа")} autoComplete="email" className="field" />
      <input name="link" maxLength={300} defaultValue={link} placeholder={t("Celebration link (optional)", "Ссылка на праздник (необязательно)")} className="field" />
      <fieldset className="pt-1">
        <legend className="pb-2 text-sm text-muted">{t("What would you like us to do?", "Что нужно сделать?")}</legend>
        <div className="grid gap-2 text-sm">
          {([
            ["delete", t("Delete my data", "Удалить мои данные")],
            ["access", t("Send me a copy of my data", "Прислать копию моих данных")],
            ["correct", t("Correct my data", "Исправить мои данные")],
          ] as const).map(([v, label], i) => (
            <label key={v} className="flex items-center gap-2.5 rounded-2xl bg-white/60 px-4 py-2.5">
              <input type="radio" name="type" value={v} required defaultChecked={i === 0} className="accent-[#7a1f35]" /> {label}
            </label>
          ))}
        </div>
      </fieldset>
      <textarea name="details" rows={3} maxLength={2000} placeholder={t("Anything that helps us find your data (optional)", "Что поможет нам найти ваши данные (необязательно)")} className="field" />
      <label className="flex items-start gap-2.5 rounded-2xl bg-white/60 px-4 py-3 text-xs leading-relaxed text-muted">
        <input type="checkbox" required checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5" />
        <span>
          {t("I consent to the ", "Я даю ")}
          <a className="underline" href={legal("/consent/")} target="_blank" rel="noopener noreferrer">{t("processing of my personal data", "согласие на обработку моих персональных данных")}</a>
          {t(" to handle this request, under the ", " для рассмотрения этого запроса в соответствии с ")}
          <a className="underline" href={legal("/privacy/")} target="_blank" rel="noopener noreferrer">{t("Privacy Policy", "Политикой конфиденциальности")}</a>.
        </span>
      </label>
      {error && <p role="alert" className="text-sm text-rose">{error}</p>}
      <button disabled={state === "sending" || !agree} className="btn btn-dark w-full disabled:opacity-60">{state === "sending" ? t("Sending…", "Отправляем…") : t("Send request", "Отправить запрос")}</button>
    </form>
  );
}
