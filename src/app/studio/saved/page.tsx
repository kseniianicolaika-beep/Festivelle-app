import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/auth/server";
import { sql } from "@/lib/db";
import { isAdmin } from "@/lib/admin";
import { activeWorkspace } from "@/lib/workspace";
import { templateById, type TemplateDef } from "@/lib/catalog";
import { Wash } from "@/components/fx/Wash";
import { Reveal } from "@/components/fx/Reveal";
import { PosterWall } from "@/components/templates/PosterWall";
import { StudioNav } from "../StudioNav";
import { tr, uiLang } from "@/lib/ui-lang";
import { occasionName } from "@/lib/ui-labels";

const SITE = (process.env.SITE_URL || "https://festivelle.love").replace(/\/$/, "");

async function unsave(form: FormData) {
  "use server";
  const user = await currentUser();
  if (!user) redirect("/auth/sign-in?next=/studio/saved");
  await sql`DELETE FROM saved_templates WHERE user_id = ${user.id} AND template_id = ${String(form.get("template") ?? "")}`;
  revalidatePath("/studio/saved");
}

// My Saved Templates — hearts from festivelle.love (/save?template=…). Each opens straight into the editor.
export default async function Saved() {
  const user = await currentUser();
  if (!user) redirect("/auth/sign-in?next=/studio/saved");
  const { current, list } = await activeWorkspace(user);
  const lang = await uiLang();
  const t = tr(lang);
  const rows = (await sql`SELECT template_id FROM saved_templates WHERE user_id = ${user.id} ORDER BY created_at DESC`) as { template_id: string }[];
  const saved = rows.map((r) => templateById(r.template_id)).filter(Boolean) as TemplateDef[];
  return (
    <main className="relative min-h-dvh overflow-x-clip">
      <Wash />
      <StudioNav current={current} list={list} email={user.email} admin={isAdmin(user)} active="saved" />
      <div className="relative z-10 mx-auto max-w-[1320px] px-5 pb-28 pt-10 md:px-10">
        <Reveal>
          <p className="kicker text-rose">{t("Your shortlist", "Ваше избранное")}</p>
          <h1 className="t-h1 mt-5">{t("Saved ", "Сохранённые ")}<em className="text-rose">{t("templates", "шаблоны")}</em></h1>
          <p className="t-lede mt-4 max-w-xl">{t("Designs you hearted on Festivelle. Open one to start — it loads straight into the editor.", "Дизайны, которые вы отметили сердечком на Festivelle. Откройте любой — он сразу загрузится в редактор.")}</p>
        </Reveal>
        {saved.length ? (
          <>
            <div className="mt-12"><PosterWall list={saved} cols="three" hrefs={Object.fromEntries(saved.map((t) => [t.id, `/start?template=${t.id}`]))} empty="" /></div>
            <ul className="mt-10 flex flex-wrap gap-2">
              {saved.map((s) => (
                <li key={s.id}>
                  <form action={unsave} className="flex items-center gap-2 rounded-full border border-line px-4 py-1.5 text-sm">
                    <input type="hidden" name="template" value={s.id} />
                    <span>{s.name} <span className="text-muted">· {occasionName(s.occasion, lang)}</span></span>
                    <button className="text-muted hover:text-rose" aria-label={t(`Remove ${s.name}`, `Убрать ${s.name}`)}>✕</button>
                  </form>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <Reveal><p className="mt-16 font-display text-2xl italic text-muted">{t("Nothing saved yet. ", "Пока ничего не сохранено. ")}<Link className="link-u text-rose" href={lang === "ru" ? `${SITE}/ru/templates` : `${SITE}/templates`}>{t("Browse templates", "Посмотрите шаблоны")}</Link>{t(" and tap the heart on any you love.", " и отметьте сердечком те, что понравятся.")}</p></Reveal>
        )}
      </div>
    </main>
  );
}
