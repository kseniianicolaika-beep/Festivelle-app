import type { Metadata } from "next";
import Link from "next/link";
import { uiLang } from "@/lib/ui-lang";
import { SITE_URL } from "@/lib/brand";
import { Wordmark } from "@/components/brand/Wordmark";
import { UiLangProvider } from "@/components/UiLang";
import { PrivacyRequestForm } from "./PrivacyRequestForm";

export const metadata: Metadata = { title: "Privacy request · Festivelle", robots: { index: false } };

// Public page where a guest or a user asks us to delete, show or correct their personal data.
// Language: ?lang=ru|en, then the fv-lang cookie, then the browser (lib/ui-lang.ts).
export default async function PrivacyRequestPage({ searchParams }: { searchParams: Promise<{ lang?: string; link?: string }> }) {
  const sp = await searchParams;
  const lang = await uiLang(sp.lang);
  const ru = lang === "ru";
  return (
    <UiLangProvider lang={lang}>
      <main className="grain flex min-h-dvh items-center justify-center bg-paper px-5 py-14">
        <div className="glass w-full max-w-[520px] rounded-[32px] p-8 md:p-10">
          <Link href={SITE_URL} className="mb-6 flex justify-center" aria-label="Festivelle"><Wordmark /></Link>
          <p className="eyebrow text-center text-rose">{ru ? "Ваши данные" : "Your data"}</p>
          <h1 className="t-h2 mt-2 text-center">{ru ? <>Запрос о <em className="text-rose">персональных данных</em></> : <>Personal data <em className="text-rose">request</em></>}</h1>
          <p className="mt-3 text-center text-sm text-muted">
            {ru
              ? "Были гостем на празднике, созданном в Festivelle, или у вас есть аккаунт? Попросите удалить, показать или исправить ваши данные. Мы ответим на указанный email."
              : "Were you a guest at a celebration made with Festivelle, or do you have an account? Ask us to delete, show or correct your data. We’ll reply to the email you give."}
          </p>
          <PrivacyRequestForm link={typeof sp.link === "string" ? sp.link.slice(0, 300) : ""} />
          <p className="mt-6 border-t border-line pt-5 text-center text-xs text-muted">
            <a className="underline" href={`${SITE_URL}${ru ? "/ru" : ""}/privacy/`}>{ru ? "Политика конфиденциальности" : "Privacy Policy"}</a>
            {" · "}
            <a href={`?lang=${ru ? "en" : "ru"}`} className="underline">{ru ? "English" : "Русский"}</a>
          </p>
        </div>
      </main>
    </UiLangProvider>
  );
}
