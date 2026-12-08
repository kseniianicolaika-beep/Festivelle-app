import { sampleFor, type SampleLang, type TemplateDef } from "@/lib/catalog";
import type { Profile } from "@/lib/profile";
import type { OccasionId } from "@/lib/occasions";
import { themeById } from "@/lib/themes";
import { Paper } from "@/components/designs/Paper";
import { defaultDesign, type Design, type Kind } from "@/lib/templates";

// Sample "story" text per occasion (international, never tied to one place).
type Words = { en: string; ru: string };
const COUPLE: Words = {
  en: "We met on a rainy evening, sheltering under the same café awning. One conversation became a hundred — and here we are.",
  ru: "Мы встретились дождливым вечером под навесом одного кафе. Один разговор превратился в сотню — и вот мы здесь.",
};
const STORY: Partial<Record<OccasionId, Words>> & { default: Words } = {
  default: { en: "A day we have looked forward to for a long time — and it would not be complete without you. Come as you are, stay as long as you like.", ru: "Мы давно ждали этого дня — и без вас он не будет полным. Приходите какими есть и оставайтесь сколько захочется." },
  wedding: COUPLE,
  engagement: { en: "One ordinary Sunday walk, one very nervous question and one very happy yes. We can't wait to celebrate with the people we love.", ru: "Обычная воскресная прогулка, очень волнительный вопрос и очень счастливое «да». Ждём не дождёмся отпраздновать с самыми близкими." },
  anniversary: { en: "Years of shared breakfasts, long drives and small adventures. Thank you for being part of our story — let's raise a glass to the next chapter.", ru: "Годы общих завтраков, долгих поездок и маленьких приключений. Спасибо, что вы часть нашей истории, — поднимем бокалы за следующую главу." },
  rehearsal_dinner: COUPLE,
  birthday: { en: "Another year of good books, long dinners and better friends. Come and celebrate with music, cake and plenty of stories.", ru: "Ещё один год хороших книг, долгих ужинов и любимых друзей. Приходите праздновать — будут музыка, торт и много историй." },
  kids: { en: "All about me: I love dinosaurs, painting and anything with sprinkles. This year I rode my bike with no stabilisers — come and play at my party!", ru: "Всё обо мне: я люблю динозавров, рисовать и всё с посыпкой. В этом году у меня получилось прокатиться на велосипеде без боковых колёсиков — приходи ко мне на праздник!" },
  baby_shower: { en: "Our little one is on the way, and we'd love to celebrate with the people who'll help them grow — tea, cake and a few games.", ru: "Наш малыш уже в пути, и мы хотим отпраздновать с теми, кто будет рядом, — чай, торт и немного игр." },
  gender_reveal: { en: "Pink or blue? We've kept the secret long enough — come and guess, then find out together with us.", ru: "Розовый или голубой? Мы хранили секрет достаточно долго — приходите угадать и узнать вместе с нами." },
  baptism: { en: "With joy and gratitude we welcome our little one into the family of faith — and we'd love you to be there.", ru: "С радостью и благодарностью мы встречаем нашего малыша в семье веры — будем счастливы видеть вас рядом." },
  bridal_shower: { en: "She said yes — now it's our turn to spoil her. Brunch, bubbles and stories only her best friends know.", ru: "Она сказала «да» — теперь наша очередь её баловать. Бранч, игристое и истории, которые знают только лучшие подруги." },
  corporate_party: { en: "A year of big launches and late nights — time to celebrate the team that made it happen.", ru: "Год больших запусков и поздних вечеров — пора отпраздновать команду, которая всё это сделала." },
  conference: { en: "Two days of talks, workshops and conversations with the people shaping what comes next.", ru: "Два дня докладов, мастер-классов и разговоров с теми, кто создаёт будущее." },
  product_launch: { en: "We've been building something for a long time. Be among the first to see it — and stay for drinks with the team.", ru: "Мы долго над этим работали. Увидьте новинку одними из первых — и оставайтесь на бокал с командой." },
  networking: { en: "An easy evening of good conversation — founders, makers and friends of friends. Bring a business card and a curious mind.", ru: "Лёгкий вечер хороших разговоров — основатели, авторы и друзья друзей. Захватите визитку и любопытство." },
  dinner_party: { en: "A long table, candles, good wine and the people we love most. Dinner is on us — just bring your appetite.", ru: "Длинный стол, свечи, хорошее вино и самые любимые люди. Ужин за нами — приходите с аппетитом." },
  housewarming: { en: "We finally have the keys! Come and see the new place, help us christen the kitchen and stay for a drink.", ru: "Ключи наконец у нас! Приходите посмотреть новый дом, обновить кухню и остаться на бокал." },
  special: { en: "A milestone worth marking — and the best way to mark it is with the people who helped along the way.", ru: "Событие, которое стоит отметить, — и лучше всего с теми, кто помогал на этом пути." },
  holiday: { en: "The table is set, the lights are on and there's room for everyone. Join us to celebrate the season together.", ru: "Стол накрыт, огни зажжены, места хватит всем. Приходите встретить праздник вместе с нами." },
};
const EVENTS: Partial<Record<OccasionId, Words[]>> & { default: Words[] } = {
  default: [{ en: "Welcome drinks", ru: "Приветственный бокал" }, { en: "The celebration", ru: "Праздник" }, { en: "Dinner & dancing", ru: "Ужин и танцы" }],
  wedding: [{ en: "Welcome evening", ru: "Приветственный вечер" }, { en: "Ceremony", ru: "Церемония" }, { en: "Dinner & dancing", ru: "Ужин и танцы" }],
  kids: [{ en: "Arrival & games", ru: "Встреча и игры" }, { en: "Party time", ru: "Праздник" }, { en: "Cake & candles", ru: "Торт и свечи" }],
  conference: [{ en: "Registration", ru: "Регистрация" }, { en: "Keynote", ru: "Пленарный доклад" }, { en: "Networking reception", ru: "Нетворкинг" }],
};
// Greetings carry no sample story: each greeting design shows its own written message instead.
const storyFor = (o: OccasionId, lang: SampleLang) => (o === "greeting" ? undefined : (STORY[o] ?? STORY.default)[lang]);
const eventsFor = (o: OccasionId, lang: SampleLang) => (EVENTS[o] ?? EVENTS.default).map((e) => e[lang]);

/** A template's sample celebration — names, date, venue, a little story and three events — so previews feel lived-in.
 *  Every design can be shown in English or Russian (the viewer's language), whatever its culture. */
export function sampleProfile(t: TemplateDef, lang: SampleLang = "en"): Profile {
  const s = sampleFor(t, lang);
  return {
    occasion: t.occasion,
    partner1: s.partner1,
    partner2: s.partner2,
    date: s.date,
    venue: s.venue,
    city: s.city,
    language: lang,
    age: s.age,
    story: storyFor(t.occasion, lang),
    events: eventsFor(t.occasion, lang).map((name, i) => ({ name, date: s.date, time: (lang === "ru" ? ["18:00", "17:00", "20:00"] : ["6:00 pm", "5:00 pm", "8:00 pm"])[i], venue: s.venue })),
  };
}

/** The design a catalog template starts with — always carries `template` so bespoke modules render. */
export function sampleDesign(t: TemplateDef, kind: Kind, p: Profile = sampleProfile(t)): Design {
  return { ...(kind === "website" ? {} : defaultDesign(kind, p)), template: t.id, motif: t.motif, fonts: t.fonts, ...(t.reveal ? { reveal: t.reveal } : {}) };
}

/** The piece kind a template's poster shows (greetings have no "invite"). */
export const posterKind = (t: TemplateDef, kind: Kind = "invite"): Kind => (t.occasion === "greeting" && kind === "invite" ? "greeting" : kind);

// A template's invitation, rendered in its sample names (static; see Live.tsx for the playing version).
export function TemplatePreview({ t, kind = "invite", animate = false, className = "", lang = "en" }: { t: TemplateDef; kind?: Kind; animate?: boolean; className?: string; lang?: SampleLang }) {
  const k = posterKind(t, kind);
  const p = sampleProfile(t, lang);
  return (
    <div className={className}>
      <Paper kind={k} layout={t.paperLayout} design={sampleDesign(t, k, p)} profile={p} theme={themeById(t.theme)} animate={animate} />
    </div>
  );
}
