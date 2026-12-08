import { notFound } from "next/navigation";
import { AuthForm } from "./AuthForm";
import { ForgotForm } from "./ForgotForm";
import { BRAND, SITE_URL } from "@/lib/brand";
import { Aurora } from "@/components/fx/Aurora";
import { Petals } from "@/components/fx/Petals";
import { Sparkles } from "@/components/fx/Sparkles";
import { Verses } from "@/components/fx/Verses";
import { Wordmark } from "@/components/brand/Wordmark";
import { SocialLinks } from "@/components/brand/SocialLinks";
import Link from "next/link";
import { tr, uiLang } from "@/lib/ui-lang";

export function generateStaticParams() {
  return [{ mode: "sign-in" }, { mode: "sign-up" }, { mode: "forgot-password" }];
}

export default async function AuthPage({ params, searchParams }: { params: Promise<{ mode: string }>; searchParams: Promise<{ lang?: string }> }) {
  const { mode } = await params;
  const lang = await uiLang((await searchParams).lang);
  const t = tr(lang);
  const site = lang === "ru" ? `${SITE_URL}/ru/` : SITE_URL;
  if (mode !== "sign-in" && mode !== "sign-up" && mode !== "forgot-password") notFound();
  return (
    <main className="grain relative grid min-h-dvh lg:grid-cols-[1.15fr_1fr]">
      {/* Romance panel */}
      <section className="noir relative hidden overflow-hidden p-14 lg:flex lg:flex-col lg:justify-between">
        <Aurora colors={["#c06c7855", "#c5a06a40", "#8e2c4a55", "#f1dcb322"]} />
        <Petals count={20} className="absolute" />
        <Sparkles color="#f1dcb3" />
        <Link href={SITE_URL} className="relative" aria-label={BRAND.name}><Wordmark tone="#f6ece2" /></Link>
        <div className="relative max-w-xl">
          <p className="kicker mb-8 text-[#c5a06a]">{t("Made with love, for celebrations everywhere", "Сделано с любовью — для праздников по всему миру")}</p>
          <Verses />
        </div>
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[#fbeee6]/55">{t("Invitations · Event websites · Video invitations · Live RSVPs", "Приглашения · Сайты событий · Видеоприглашения · Ответы гостей онлайн")}</p>
          <SocialLinks className="-mr-1.5 text-[#f1dcb3]" />
        </div>
      </section>

      {/* Form */}
      <section className="relative flex items-center justify-center overflow-hidden px-5 py-16">
        <Aurora />
        <div className="lg:hidden"><Petals count={12} className="absolute" /></div>
        <div className="glass rise relative w-full max-w-[420px] rounded-[32px] p-9 md:p-11">
          <Link href={SITE_URL} className="mb-6 flex justify-center lg:hidden" aria-label={BRAND.name}><Wordmark /></Link>
          {mode === "forgot-password" ? (
            <>
              <h1 className="t-h2 text-center">{lang === "ru" ? <>Новый <em className="text-rose">пароль</em></> : <>Reset your <em className="text-rose">password</em></>}</h1>
              <p className="mt-2 text-center text-sm text-muted">{t("We'll email you a 6-digit code.", "Мы пришлём на почту 6-значный код.")}</p>
              <ForgotForm />
            </>
          ) : (
            <>
              <h1 className="t-h2 text-center">{mode === "sign-up" ? (lang === "ru" ? <>Начните свою <em className="text-rose">историю</em></> : <>Begin your <em className="text-rose">story</em></>) : lang === "ru" ? <>С <em className="text-rose">возвращением</em></> : <>Welcome <em className="text-rose">back</em></>}</h1>
              <p className="mt-2 text-center text-sm text-muted">{mode === "sign-up" ? t("Your designs are saved as you talk.", "Всё, что мы придумаем в разговоре, сохраняется само.") : t("Your celebration is right where you left it.", "Ваш праздник ждёт ровно там, где вы остановились.")}</p>
              <AuthForm mode={mode} />
            </>
          )}
          <a href={site} className="mt-6 block border-t border-line pt-5 text-center text-xs text-muted underline-offset-4 hover:text-ink hover:underline">{t("← Browse designs and pricing on festivelle.love", "← Дизайны и цены на festivelle.love")}</a>
          <SocialLinks className="mt-3 justify-center text-muted lg:hidden" size={17} />
        </div>
      </section>
    </main>
  );
}
