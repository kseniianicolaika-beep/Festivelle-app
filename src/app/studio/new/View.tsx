import Link from "next/link";
import type { Workspace } from "@/lib/workspace";
import { isOccasion, OCCASION_IDS, OCCASIONS } from "@/lib/occasions";
import type { Kind } from "@/lib/templates";
import { CATALOG, internationalFirst, isInternational, templateById, templateName, type Culture, type Style, type TemplateDef } from "@/lib/catalog";
import { themeById } from "@/lib/themes";
import { Wash } from "@/components/fx/Wash";
import { LiveTemplate } from "@/components/templates/Live";
import { PosterWall } from "@/components/templates/PosterWall";
import { bespokeFor } from "@/templates/registry";
import { Reveal } from "@/components/fx/Reveal";
import { StudioNav } from "../StudioNav";
import { occasionName, themeName } from "@/lib/ui-labels";

export type NewQuery = { o?: string; occasion?: string; template?: string; culture?: string; style?: string; tag?: string; product?: string; tier?: string };

const PRODUCT_NAME: Record<string, string> = { invite: "digital invitation", website: "event website", video: "video invitation" };

const CULTURES: Record<Culture, string> = { universal: "Universal", western: "Classic western", european: "European", indian: "Indian", russian: "Russian", goan: "Goan", muslim: "Muslim", fusion: "Fusion" };
// Russian UI (lib/ui-lang.ts) — labels only; the catalogue itself stays as it is.
const PRODUCT_NAME_RU: Record<string, string> = { invite: "цифровое приглашение", website: "сайт события", video: "видеоприглашение" };
const CULTURES_RU: Record<Culture, string> = { european: "Европейский", indian: "Индийский", russian: "Русский", goan: "Гоанский", muslim: "Мусульманский", fusion: "Русско-индийский", western: "Западный", universal: "Универсальный" };
const STYLES_RU: Record<Style, string> = { royal: "царский", minimal: "минимализм", botanical: "ботанический", beach: "пляжный", vintage: "винтаж", modern: "современный", playful: "игривый", glam: "гламур", folk: "народный", romantic: "романтичный" };
const TIER_RU: Record<string, string> = { basic: "базовый", premium: "премиум", luxury: "люкс" };
const BLURB_RU: Record<string, string> = {
  wedding: "Приглашения, свадебный сайт и ответы гостей вживую — для любого обряда, от хальди до ЗАГСа.",
  engagement: "Объявите о своём «да» — обручение, рока или вечер с шампанским.",
  anniversary: "Двадцать пять лет или первый год — история любви для тех, кто видел, как она росла.",
  birthday: "Взрослый вечер при свечах, музыка и самые важные люди.",
  kids: "Шарики, торт и чудеса — приглашение такое же радостное, как сам праздник.",
  baby_shower: "Нежно, как колыбельная, — встречайте малыша с теми, кто будет любить его больше всех.",
  bridal_shower: "Лепестки, просекко и самые близкие подруги — праздник для будущей невесты.",
  rehearsal_dinner: "Один длинный стол накануне — свечи, тосты и наконец-то знакомство семей.",
  gender_reveal: "Розовый или голубой? Соберите всех ради самого милого сюрприза года.",
  baptism: "Крестины, имянаречение, благословение — нежные приглашения на первый священный день малыша.",
  corporate_party: "Новогодние гала-вечера, праздники команды и вечера для клиентов — безупречно, в стиле бренда и с RSVP.",
  conference: "Программа, спикеры, площадка и регистрация — сайт конференции, который гости действительно читают.",
  product_launch: "Премьера, ради которой стоит прийти, — приглашения с обратным отсчётом, историей и списком гостей.",
  networking: "Завтраки основателей, вечеринки и встречи — приглашения, на которые хочется откликнуться даже незнакомцам.",
  holiday: "Дивали, Рождество, Новый год, Пасха — праздничная встреча и приглашение ей под стать.",
  dinner_party: "Свечи, длинный стол и хорошая беседа — вечернее приглашение и меню к нему.",
  housewarming: "Новые ключи, новый дом — откройте двери друзьям: гриха правеш или домашняя вечеринка.",
  special: "Выпускные, проводы на пенсию, прощания и встречи — любой момент, ради которого стоит собраться.",
  greeting: "Открытка, будто написанная от руки, — дни рождения, благодарности, рождение малыша, праздники.",
};

// Live previews: bespoke modules render because design.template = catalog id (see LiveTemplate).
function Preview({ t, kind = "invite", play = "inview" }: { t: TemplateDef; kind?: Kind; play?: "inview" | "mount" }) {
  if (kind === "website") return <LiveTemplate t={t} kind="website" device="phone" play={play} scroll />;
  return <div className="poster-shadow overflow-hidden rounded-[2px]"><LiveTemplate t={t} kind={kind} play={play} /></div>;
}

// The "begin a celebration" experience: occasions → poster wall → a chosen suite. Auth lives in page.tsx.
export function NewCelebrationView({ q, current, list, email, admin, create, lang = "en" }: { q: NewQuery; current: Workspace; list: Workspace[]; email: string; admin: boolean; create: (form: FormData) => Promise<void>; lang?: "en" | "ru" }) {
  const ru = lang === "ru";
  const tx = (en: string, r: string) => (ru ? r : en);
  const chosen = q.template ? templateById(q.template) : null;
  const oq = q.o ?? q.occasion;
  const occasion = chosen?.occasion ?? (isOccasion(oq) ? oq : null);
  const agency = current.kind === "agency";
  const allInOcc = occasion ? internationalFirst(CATALOG.filter((t) => t.occasion === occasion)) : [];
  // A subcategory tag (e.g. "milestone", "diwali") narrows the wall when it matches anything.
  const tagged = q.tag ? allInOcc.filter((t) => t.tags?.includes(q.tag!)) : [];
  const inOcc = tagged.length ? [...tagged, ...allInOcc.filter((t) => !tagged.includes(t))] : allInOcc;
  const product = q.product && PRODUCT_NAME[q.product] ? q.product : undefined;
  const carry = <><input type="hidden" name="product" value={product ?? ""} /><input type="hidden" name="tier" value={q.tier ?? ""} /></>;
  const cultures = [...new Set(inOcc.map((t) => t.culture))];
  const styles = [...new Set(inOcc.flatMap((t) => t.styles))];
  const shown = inOcc.filter((t) => (!q.culture || (q.culture === "world" ? !isInternational(t.culture) : t.culture === q.culture)) && (!q.style || t.styles.includes(q.style as Style)));
  const href = (extra: Record<string, string | undefined>) => `/studio/new?${new URLSearchParams(Object.entries({ o: occasion ?? undefined, culture: q.culture, style: q.style, tag: q.tag, product, tier: q.tier, ...extra }).filter(([, v]) => v) as [string, string][])}`;
  const chip = (on: boolean) => `whitespace-nowrap rounded-full px-4 py-1.5 text-[13px] capitalize transition ${on ? "bg-wine text-[#fbeee6] shadow" : "text-ink-soft hover:bg-white/70"}`;
  const clientField = agency ? <input name="client" placeholder={tx("Client (e.g. Anya & Rohan, Feb 2027)", "Клиент (например, Аня и Рохан, февраль 2027)")} className="min-w-0 flex-1 rounded-full bg-transparent px-5 py-3 text-[15px] outline-none placeholder:text-muted/70" /> : null;

  return (
    <main className="relative min-h-dvh overflow-x-clip">
      <Wash />
      <StudioNav current={current} list={list} email={email} admin={admin} active="weddings" />
      <div className="relative z-10 mx-auto max-w-[1320px] px-5 pb-28 pt-8 md:px-10">
        {chosen ? (
          <>
            <Link href={href({ template: undefined })} className="kicker link-u text-muted">{ru ? `Все шаблоны: ${occasionName(chosen.occasion, lang).toLowerCase()}` : `All ${OCCASIONS[chosen.occasion].name.toLowerCase()} templates`}</Link>
            <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
              <div>
                <p className="kicker fade-up text-rose">{occasionName(chosen.occasion, lang)} · {(ru ? CULTURES_RU : CULTURES)[chosen.culture]}</p>
                <h1 className="t-hero mt-5"><span className="wm"><span>{templateName(chosen, lang)}</span></span></h1>
                <p className="t-lede fade-up mt-5 max-w-lg" style={{ ["--d" as string]: "300ms" }}>{chosen.blurb}</p>
                <p className="fade-up mt-5 text-sm text-muted" style={{ ["--d" as string]: "450ms" }}>{bespokeFor(chosen.id)?.opening ? <>{tx("Opens with ", "Открывается так: ")}<em className="font-display text-base">{bespokeFor(chosen.id)!.opening}</em> · </> : null}{themeName(chosen.theme, lang)} · {ru ? `рекомендуем: ${TIER_RU[chosen.tier] ?? chosen.tier}` : `suggested ${chosen.tier}`}</p>
                <form action={create} className="fade-up mt-9 flex flex-col gap-2 rounded-[30px] border border-white/70 bg-white/60 p-2 shadow-[0_24px_60px_-40px_rgba(74,20,36,.6)] backdrop-blur-xl sm:flex-row sm:items-center" style={{ ["--d" as string]: "600ms" }}>
                  <input type="hidden" name="template" value={chosen.id} />
                  {carry}
                  {clientField ?? <p className="flex-1 px-5 py-3 font-display text-lg italic text-muted">{tx("Your names go in next — just say them.", "Дальше — ваши имена. Просто назовите их.")}</p>}
                  <button className="btn btn-dark !px-7 !py-4">{tx("Begin with ", "Начать с ")}{templateName(chosen, lang)}<span className="btn-arrow">→</span></button>
                </form>
                <p className="mt-3 pl-2 text-xs text-muted">{tx("Free to personalise — names, words, photos, colours and fonts. Pay only to publish.", "Настраивать — бесплатно: имена, тексты, фото, цвета и шрифты. Платите, только когда публикуете.")}</p>
              </div>
              <div className="relative rounded-[30px] p-6 md:p-10" style={{ background: `radial-gradient(70% 60% at 50% 40%, ${themeById(chosen.theme).gold}33, transparent 70%), ${themeById(chosen.theme).bg}` }}>
                <div className="grid grid-cols-[1fr_1.05fr] items-center gap-5 md:gap-8">
                  <div className="space-y-5">
                    <div className="rotate-[-2deg]"><Preview t={chosen} play="mount" /></div>
                    {chosen.occasion !== "greeting" && <div className="ml-[18%] rotate-[2deg]"><Preview t={chosen} kind="thankyou" /></div>}
                  </div>
                  {chosen.occasion !== "greeting" ? <Preview t={chosen} kind="website" play="mount" /> : <Preview t={chosen} kind="story" />}
                </div>
              </div>
            </div>
          </>
        ) : !occasion ? (
          <>
            <p className="kicker fade-up text-rose">{tx("Begin something beautiful", "Начнём что-то прекрасное")}</p>
            <h1 className="t-hero mt-5">{(ru ? ["Что", "мы"] : ["What", "are", "we"]).map((w, i) => <span key={w}><span className="wm"><span style={{ ["--i" as string]: i }}>{w}</span></span> </span>)}<span className="wm"><span style={{ ["--i" as string]: 3 }}><em className="text-rose">{tx("celebrating?", "празднуем?")}</em></span></span></h1>
            <p className="t-lede fade-up mt-6 max-w-xl" style={{ ["--d" as string]: "400ms" }}>{product ? <>{tx("Making a ", "Создаём ")}<em>{(ru ? PRODUCT_NAME_RU : PRODUCT_NAME)[product]}</em>. </> : null}{ru ? `${CATALOG.length} готовых комплектов. Выберите повод и просто рассказывайте — или правьте прямо на дизайне. Бесплатно, пока не опубликуете.` : `${CATALOG.length} complete suites. Choose an occasion, then simply talk — or edit right on the design. Free until you publish.`}</p>
            <div className="mt-14 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 md:gap-x-8 lg:grid-cols-4">
              {OCCASION_IDS.filter((id) => CATALOG.some((x) => x.occasion === id)).map((id, i) => {
                const occ = OCCASIONS[id];
                const inOccasion = internationalFirst(CATALOG.filter((x) => x.occasion === id));
                const t = inOccasion.find((x) => bespokeFor(x.id)) ?? inOccasion[0];
                const th = themeById(t.theme);
                return (
                  <Reveal key={id} delay={(i % 4) * 0.06}>
                    <Link href={`/studio/new?o=${id}${product ? `&product=${product}` : ""}${q.tier ? `&tier=${q.tier}` : ""}`} className="group block">
                      <div className="relative overflow-hidden rounded-[6px] px-[13%] py-[13%]" style={{ background: `radial-gradient(80% 70% at 50% 35%, ${th.gold}30, transparent 70%), ${th.bg}` }}>
                        <div className="poster-lift poster"><Preview t={t} /></div>
                      </div>
                      <div className="mt-4 flex items-baseline justify-between gap-3">
                        <p className="t-h3">{occasionName(id, lang)}</p>
                        <span className="num shrink-0 text-sm text-muted">{inOccasion.length}</span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{(ru && BLURB_RU[id]) || occ.blurb}</p>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <Link href="/studio/new" className="kicker link-u text-muted">{tx("All occasions", "Все поводы")}</Link>
            <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
              <div>
                <p className="kicker fade-up text-rose">{occasionName(occasion, lang)}</p>
                <h1 className="t-hero mt-5">{(ru ? ["Выберите"] : ["Choose", "a"]).map((w, i) => <span key={w}><span className="wm"><span style={{ ["--i" as string]: i }}>{w}</span></span> </span>)}<span className="wm"><span style={{ ["--i" as string]: 2 }}><em className="text-rose">{tx("beginning", "начало")}</em></span></span></h1>
                <p className="t-lede fade-up mt-5 max-w-xl" style={{ ["--d" as string]: "400ms" }}>{tx("Every suite includes the invitation, website, story and thank-you card. Or skip, and let the conversation choose.", "В каждом комплекте — приглашение, сайт, сторис и открытка-благодарность. Или пропустите этот шаг — и пусть всё решит разговор.")}</p>
              </div>
              <form action={create} className="fade-up flex flex-col gap-2 rounded-[30px] border border-white/70 bg-white/60 p-2 shadow-[0_24px_60px_-40px_rgba(74,20,36,.6)] backdrop-blur-xl sm:flex-row sm:items-center" style={{ ["--d" as string]: "600ms" }}>
                <input type="hidden" name="occasion" value={occasion} />
                {carry}
                {agency ? clientField : <p className="flex-1 px-5 py-3 font-display text-lg italic text-muted">{tx("Not sure yet? Just start talking.", "Ещё не решили? Просто начните разговор.")}</p>}
                <button className="btn btn-dark !px-6 !py-3.5">{tx("Start the conversation", "Начать разговор")}<span className="btn-arrow">→</span></button>
              </form>
            </div>
            {(cultures.length > 1 || styles.length > 1) && (
              <div className="scroll-hide mt-10 flex gap-1.5 overflow-x-auto border-y border-line py-3">
                <Link href={href({ culture: undefined, style: undefined })} scroll={false} className={chip(!q.culture && !q.style)}>{tx("All", "Все")}</Link>
                {cultures.length > 1 && cultures.filter((c) => isInternational(c as Culture)).map((c) => <Link key={c} scroll={false} href={href({ culture: q.culture === c ? undefined : c })} className={chip(q.culture === c)}>{(ru ? CULTURES_RU : CULTURES)[c as Culture]}</Link>)}
                {cultures.length > 1 && cultures.some((c) => !isInternational(c as Culture)) && (
                  <>
                    <Link scroll={false} href={href({ culture: q.culture === "world" ? undefined : "world" })} className={chip(q.culture === "world")}>{tx("Cultures & destinations", "Культуры и направления")}</Link>
                    {cultures.filter((c) => !isInternational(c as Culture)).map((c) => <Link key={c} scroll={false} href={href({ culture: q.culture === c ? undefined : c })} className={chip(q.culture === c)}>{(ru ? CULTURES_RU : CULTURES)[c as Culture]}</Link>)}
                  </>
                )}
                <span className="mx-1 w-px shrink-0 bg-line" />
                {styles.map((st) => <Link key={st} scroll={false} href={href({ style: q.style === st ? undefined : st })} className={chip(q.style === st)}>{ru ? STYLES_RU[st] ?? st : st}</Link>)}
              </div>
            )}
            {(() => {
              // International designs first; regional ones under "Cultures & destinations" (unless a filter is on).
              const hrefs = Object.fromEntries(shown.map((t) => [t.id, href({ template: t.id })]));
              const intl = shown.filter((t) => isInternational(t.culture));
              const world = shown.filter((t) => !isInternational(t.culture));
              if (q.culture || !intl.length || !world.length)
                return <div className="mt-12"><PosterWall list={shown} cols="three" hrefs={hrefs} empty={tx("No templates match — try another filter.", "Ничего не нашлось — попробуйте другой фильтр.")} /></div>;
              return (
                <>
                  <div className="mt-12"><PosterWall list={intl} cols="three" hrefs={hrefs} /></div>
                  <h2 className="t-h2 mt-24 border-t border-line pt-10">{tx("Cultures & ", "Культуры и ")}<em className="text-rose">{tx("destinations", "направления")}</em></h2>
                  <div className="mt-10"><PosterWall list={world} cols="three" hrefs={hrefs} /></div>
                </>
              );
            })()}
          </>
        )}
      </div>
    </main>
  );
}

