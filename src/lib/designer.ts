import type { Profile, WeddingEvent } from "./profile";
import { pickTheme, THEMES } from "./themes";
import { aiEnabled, aiTurn } from "./ai";
import { KINDS, PAPER_LAYOUTS, SITE_LAYOUTS, type Design, type Doc, type Kind } from "./templates";
import { MOTIFS, INVOCATIONS } from "./motifs";
import { sectionLayout, SECTIONS, type SectionId } from "./templates";
import { OCCASION_EVENTS, occasionOf, type OccasionId } from "./occasions";
import { invocationLabel, kindName, layoutNames, motifName, occasionName, sectionName, themeMood, themeName } from "./ui-labels";

export type Turn = { reply: string; chips: string[]; profile: Profile; step: number; theme?: string; design?: Partial<Design> & { layout?: string }; addPiece?: Kind };

/** The studio's own language (lib/ui-lang.ts): every reply and chip of the designer is written in it, never mixed. */
export type UiLang = "en" | "ru";
type T = (en: string, ru: string) => string;
const tr = (l: UiLang): T => (en, ru) => (l === "ru" ? ru : en);

export const DONE = 9;

type L2 = { en: string[]; ru: string[] };

const EVENTS: Record<string, L2> = {
  indian: { en: ["Haldi", "Mehendi", "Sangeet", "Wedding ceremony", "Reception"], ru: ["Хальди", "Мехенди", "Сангит", "Свадебная церемония", "Приём"] },
  russian: { en: ["ZAGS registration", "Vykup", "Ceremony", "Banquet", "Day-two brunch"], ru: ["Регистрация в ЗАГСе", "Выкуп", "Церемония", "Банкет", "Второй день"] },
  fusion: { en: ["Mehendi", "Sangeet", "Wedding ceremony", "Vykup", "Banquet"], ru: ["Мехенди", "Сангит", "Свадебная церемония", "Выкуп", "Банкет"] },
  other: { en: ["Welcome drinks", "Ceremony", "Dinner & dancing", "Farewell brunch"], ru: ["Приветственный фуршет", "Церемония", "Ужин и танцы", "Прощальный бранч"] },
};

const TRADITIONS: Record<string, L2> = {
  indian: {
    en: ["Goan Catholic", "Goan Hindu", "Punjabi", "Gujarati", "Marathi", "Bengali", "Tamil", "Malayali", "Muslim", "Something else"],
    ru: ["Гоанская католическая", "Гоанская индуистская", "Пенджабская", "Гуджаратская", "Маратхская", "Бенгальская", "Тамильская", "Малаяльская", "Мусульманская", "Другая"],
  },
  russian: { en: ["Civil (ZAGS) & banquet", "Orthodox venchanie", "Both", "Modern & non-religious"], ru: ["ЗАГС и банкет", "Венчание", "И то и другое", "Современная, без обрядов"] },
  fusion: { en: ["Both traditions, side by side", "One blended ceremony", "Mostly Indian", "Mostly Russian"], ru: ["Обе традиции, рядом", "Одна общая церемония", "Скорее индийская", "Скорее русская"] },
  other: { en: ["Religious", "Civil", "Symbolic"], ru: ["Религиозная", "Гражданская", "Символическая"] },
};

export const VIBES = ["Sunset beach", "Portuguese villa", "Royal heritage", "White Nights classic", "Quiet & minimal"];
const VIBES_RU = ["Пляж на закате", "Португальская вилла", "Царское наследие", "Классика белых ночей", "Тихо и минималистично"];

// Russian chip / keyword → the English words pickTheme() understands.
const RU_VIBE_WORDS: [RegExp, string][] = [
  [/пляж|закат|мор[еяю]|побереж/i, "beach"], [/португал|вилл|плитк|азулеж/i, "villa"], [/хальди|бархат|куркум|ярк|красочн/i, "marigold"],
  [/изумруд|никах|фонар/i, "emerald"], [/шампан|блэк|black|коктейл|гэтсби|гламур/i, "champagne"], [/конфетти|шар|единорог|джунгл|динозавр|радуг|поп/i, "confetti"],
  [/облак|луна|космос|звёзд|звезд|малыш/i, "cloud moon"], [/нежн|розов|романт|лепест|ленточ|лент/i, "blush"], [/жемчуг|слонов|вне времени/i, "pearl"],
  [/рубин|бархат|кларет/i, "ruby"], [/письм|почерк/i, "letter"], [/ар-деко|деко/i, "deco"], [/бохо|терракот|рустик|оливк/i, "terracotta"],
  [/шалфе|эвкалипт|зелен/i, "sage"], [/гжел|фарфор|кобальт/i, "gzhel"], [/кружев/i, "lace"], [/мехенди|хна|хной/i, "mehendi"],
  [/дивали|дия|лампад/i, "diwali"], [/рождеств|новый год|снег|снеж|иней|уют/i, "snow frost"], [/маслениц|блин/i, "maslenitsa"],
  [/лагун|океан|под водой|русалк/i, "lagoon"], [/сирен|лаванд|глицин/i, "lilac"], [/сангит|ночь|вечеринк|полноч/i, "midnight party"],
  [/царск|дворц|роскош|торжествен|наследи/i, "royal"], [/бел[ыа][ея] ноч|берёз|берез|зим|петербург/i, "white birch"], [/минимал|современ|сад|тих|жасмин/i, "minimal garden"],
];
const vibeKey = (v = "") => RU_VIBE_WORDS.filter(([r]) => r.test(v)).map(([, w]) => w)[0] ?? v;
const themeFor = (vibe?: string, culture?: string) => pickTheme(vibeKey(vibe), culture);

const RE = {
  notSure: /not sure|later|tbd|не знаю|не знаем|пока не|позже|не решили/i,
  skip: /^\s*(skip|пропуст|пока пропуст|не сейчас)/i,
  justOne: /just one|only one|всего од|только од|один праздник/i,
  other: /another language|other language|second language|другой язык|второй язык|ещё язык|еще язык/i,
};

function guestLangOf(m: string, fallback: Profile["language"]): Profile["language"] {
  if (/рус|russ/i.test(m)) return "ru";
  if (/хинди|hindi|हिन/i.test(m)) return "hi";
  if (/англ|english/i.test(m)) return "en";
  return fallback ?? "en";
}

// The guests' language defaults to the studio language: offer that first, and one more chip for anything else
// (a second family, a bilingual Russian–Indian wedding). Other languages appear only when asked for.
function langAsk(l: UiLang, reply?: string) {
  const t = tr(l);
  return {
    reply: reply ?? t("Which language should your guests read? We’ll start in English — or choose another language for them.", "На каком языке гости прочитают приглашение? Начнём с русского — или выберите для них другой язык."),
    chips: [t("English", "Русский"), t("Another language", "Другой язык")],
  };
}
function langOther(l: UiLang) {
  const t = tr(l);
  return {
    reply: t("Of course. Which language should guests read? You can switch at any time — just tell me.", "Конечно. На каком языке гости будут читать приглашение? Его можно сменить в любой момент — просто скажите мне."),
    chips: l === "ru" ? ["Английский", "Хинди", "Оставить русский"] : ["Russian", "Hindi", "Keep English"],
  };
}

export function opening(occasion: OccasionId = "wedding", l: UiLang = "en"): Omit<Turn, "profile" | "step"> {
  if (occasion !== "wedding") { const a = flows(l)[occasion][0].ask({ occasion }); return { reply: a.reply, chips: a.chips }; }
  return {
    reply: tr(l)(
      "Congratulations — let’s make something beautiful. I’ll ask a few gentle questions and design your invitation and wedding website as we talk.\n\nFirst, what are your names?",
      "Поздравляем — давайте создадим что-то по-настоящему красивое. Я задам несколько лёгких вопросов и прямо по ходу разговора соберу ваше приглашение и свадебный сайт.\n\nДля начала — как вас зовут?",
    ),
    chips: [],
  };
}

function parseNames(m: string) {
  // \b is ASCII-only in JS, so Cyrillic/Devanagari separators need explicit whitespace.
  const cleaned = m.replace(/^\s*(we are|we're|i am|i'm|мы|это|हम)\s+/iu, "").replace(/[!.?…]+$/u, "").trim();
  const parts = cleaned.split(/\s*(?:&|\+|,)\s*|\s+(?:and|и|और)\s+/iu).map((s) => s.trim()).filter(Boolean);
  if (parts.length < 2 || parts.some((p) => p.split(/\s+/).length > 3)) return null;
  return [cap(parts[0]), cap(parts[1])];
}
const cap = (s: string) => s.replace(/^\p{L}/u, (c) => c.toUpperCase());

const RU_MONTHS = ["янв", "фев", "мар", "апр", "ма[йя]", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];

export function parseDate(m: string): string | null {
  const iso = m.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  const dmy = m.match(/\b(\d{1,2})[./](\d{1,2})[./](\d{4})\b/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  // "14 февраля 2027"
  const ru = m.toLowerCase().match(/(\d{1,2})\s+([а-яё]+)\.?,?\s+(\d{4})/u);
  if (ru) {
    const mi = RU_MONTHS.findIndex((s) => new RegExp(`^${s}`, "u").test(ru[2])) + 1;
    if (mi) return `${ru[3]}-${String(mi).padStart(2, "0")}-${ru[1].padStart(2, "0")}`;
  }
  const months = "jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec";
  const clean = m.toLowerCase().replace(/(\d)(st|nd|rd|th)\b/g, "$1").replace(/\bof\b/g, " ");
  const dm = clean.match(new RegExp(`\\b(\\d{1,2})\\s+(${months})[a-z]*\\.?,?\\s+(\\d{4})`)) ?? clean.match(new RegExp(`\\b(${months})[a-z]*\\.?\\s+(\\d{1,2}),?\\s+(\\d{4})`));
  if (dm) {
    const [day, mon] = /\d/.test(dm[1]) ? [dm[1], dm[2]] : [dm[2], dm[1]];
    const mi = months.split("|").indexOf(mon.slice(0, 3)) + 1;
    return `${dm[3]}-${String(mi).padStart(2, "0")}-${day.padStart(2, "0")}`;
  }
  const d = new Date(clean);
  if (!Number.isNaN(d.getTime()) && d.getFullYear() > 2000) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  return null;
}

function ask(step: number, p: Profile, l: UiLang): Omit<Turn, "profile" | "step"> {
  const c = p.culture ?? "other";
  const t = tr(l);
  switch (step) {
    case 1:
      return { reply: t(`${p.partner1} & ${p.partner2} — it already looks lovely in type. Which traditions will your wedding honour?`, `${p.partner1} и ${p.partner2} — в типографике это уже выглядит прелестно. Каким традициям будет следовать ваша свадьба?`), chips: l === "ru" ? ["Индийским", "Русским", "Русско-индийским", "Другим"] : ["Indian", "Russian", "Russian–Indian fusion", "Something else"] };
    case 2:
      return { reply: t("Tell me a little more, so the details feel like yours.", "Расскажите чуть подробнее — чтобы детали были по-настоящему вашими."), chips: TRADITIONS[c][l] };
    case 3:
      return { reply: t("When is the big day? Any format works — “14 Feb 2027” is perfect. If you’re still deciding, say “not sure yet”.", "Когда торжество? Подойдёт любой формат — например, «14 февраля 2027». Если дата ещё не выбрана, напишите «пока не знаем»."), chips: [t("Not sure yet", "Пока не знаем")] };
    case 4:
      return { reply: t("Where will it be? Goa is our home, so I know it well — but anywhere in the world is wonderful.", "Где всё пройдёт? Гоа — наш дом, его я знаю отлично, но подойдёт любое место на свете."), chips: l === "ru" ? ["Пляж на севере Гоа", "Португальская вилла, юг Гоа", "Исторический отель, Панджим", "Другое место"] : ["Beach in North Goa", "Portuguese villa, South Goa", "Heritage hotel, Panjim", "Somewhere else"] };
    case 5:
      return { reply: t("Which celebrations should guests be invited to? Tap any that apply, or type your own.", "На какие события пригласим гостей? Отметьте всё, что подходит, или напишите своё."), chips: [...EVENTS[c][l], t("Just one celebration", "Всего один праздник")] };
    case 6:
      return { reply: t("Now the feeling. Which of these is closest to the wedding in your head?", "Теперь настроение. Что ближе всего к свадьбе, которую вы себе представляете?"), chips: l === "ru" ? VIBES_RU : VIBES };
    case 7:
      return langAsk(l);
    case 8:
      return { reply: t("Last one, and it’s optional: a line or two about how you met. I’ll put it on your website.", "Последний вопрос, и он необязательный: пара строк о том, как вы познакомились. Я помещу это на ваш сайт."), chips: [t("Skip for now", "Пока пропустить")] };
    default:
      return {
        reply: t(
          "Your invitation, save-the-date and wedding website are ready — have a look on the right. ✨\n\nYou can keep talking to change anything: “make it more royal”, “move the sangeet to the 13th at 7pm”, “switch the guests’ language”. When you’re happy, publish and send it to your guests.",
          "Ваше приглашение, save-the-date и свадебный сайт готовы — посмотрите справа. ✨\n\nМожно продолжать разговор и менять что угодно: «сделай роскошнее», «перенеси сангит на 13-е, 19:00», «смени язык для гостей». Когда всё понравится — опубликуйте и отправьте гостям.",
        ),
        chips: [t("Try another style", "Другой стиль"), t("Guests’ language", "Язык для гостей"), t("Publish & send", "Опубликовать и отправить")],
      };
  }
}

export async function converse(profile: Profile, step: number, message: string, theme: string, history: { role: string; content: string }[] = [], doc?: Doc | null, selected?: string, ui: UiLang = "en"): Promise<Turn> {
  const t = tr(ui);
  // AI-first: OpenRouter drives the whole conversation; the rule engine below is the graceful fallback.
  if (await aiEnabled()) {
    const ai = await aiTurn(profile, theme, history, message, doc, selected, ui).catch((e) => (console.error("aiTurn", e), null));
    if (ai) {
      const p = { ...profile, ...ai.patch };
      const done = ai.complete || step >= DONE;
      const nextTheme = ai.theme ?? (p.vibe || p.culture ? themeFor(p.vibe, p.culture) : theme);
      return { reply: ai.reply, chips: done && !ai.chips.length ? [t("Show me templates", "Показать шаблоны"), t("Add a menu", "Добавить меню"), t("Publish & send", "Опубликовать и отправить")] : ai.chips, profile: p, step: done ? DONE : Math.max(step, 1), theme: step >= DONE && !ai.theme ? theme : nextTheme, design: ai.design, addPiece: ai.addPiece };
    }
  }
  // Design edits on the active piece work in rules mode too, at any step.
  const de = ruleDesign(message, doc, ui);
  if (de && step >= DONE) return { ...de, profile, step, theme };
  const occ = occasionOf(profile);
  if (occ !== "wedding" && step < DONE) return flowRules(occ, profile, step, message, theme, ui);
  return converseRules(profile, step, message, theme, ui);
}

// ── Rule-based conversations for every other occasion (the AI handles these natively when configured) ──
type Ask = { reply: string; chips: string[] };
type Q = { ask: (p: Profile) => Ask; take: (m: string, p: Profile) => Profile | string | Ask };

const OCC_EVENTS_RU: Record<Exclude<OccasionId, "wedding">, string[]> = {
  engagement: ["Обмен кольцами", "Рока", "Коктейльный вечер", "Ужин в честь помолвки"],
  anniversary: ["Ужин", "Обновление клятв", "Вечеринка", "Семейный обед"],
  birthday: ["Приветственный фуршет", "Ужин", "Вечеринка", "Бранч на следующее утро"],
  kids: ["Игры", "Торт", "Фокусник", "Поиск сокровищ"],
  baby_shower: ["Годх бхарай", "Чаепитие", "Игры", "Благословения"],
  bridal_shower: ["Бранч", "Чаепитие", "Игры", "СПА-день"],
  rehearsal_dinner: ["Приветственный фуршет", "Ужин", "Тосты", "Афтепати"],
  gender_reveal: ["Момент раскрытия", "Бранч", "Игры", "Торт"],
  baptism: ["Таинство", "Семейный обед", "Праздничный приём"],
  corporate_party: ["Приветственный фуршет", "Награждение", "Ужин", "Танцы"],
  conference: ["Регистрация", "Пленарный доклад", "Панельные дискуссии", "Мастер-классы", "Нетворкинг за бокалом"],
  product_launch: ["Сбор гостей", "Презентация", "Демонстрации", "Фуршет"],
  networking: ["Кофе и знакомство", "Выступления", "Свободное общение"],
  holiday: ["Пуджа", "Ужин", "Фейерверк", "Колядки", "Обратный отсчёт"],
  dinner_party: ["Аперитив", "Ужин", "Десерт и дижестивы"],
  housewarming: ["Гриха правеш пуджа", "Экскурсия по дому", "Обед", "Вечеринка"],
  special: ["Церемония", "Речи", "Ужин", "Вечеринка"],
  greeting: [],
};

/** Every non-wedding conversation, written in the studio language. */
function flows(l: UiLang): Record<Exclude<OccasionId, "wedding">, Q[]> {
  const t = tr(l);
  const ru = l === "ru";
  const LANG_Q: Q = {
    ask: () => langAsk(l),
    take: (m, p) => (RE.other.test(m) ? langOther(l) : { ...p, language: guestLangOf(m, l) }),
  };
  const DATE_Q = (what: string, whatRu: string): Q => ({
    ask: () => ({ reply: t(`When is ${what}? “14 Feb 2027” is perfect — or say “not sure yet”.`, `Когда ${whatRu}? Например, «14 февраля 2027» — или напишите «пока не знаем».`), chips: [t("Not sure yet", "Пока не знаем")] }),
    take: (m, p) => { const d = parseDate(m); if (!d && !RE.notSure.test(m)) return t("I didn’t quite catch the date — try “14 Feb 2027”.", "Не совсем поняла дату — попробуйте так: «14 февраля 2027»."); return { ...p, date: d ?? undefined }; },
  });
  const VENUE_Q: Q = {
    ask: () => ({ reply: t("Where will everyone gather?", "Где все соберутся?"), chips: ru ? ["Дома", "В ресторане", "На пляже в Гоа", "В саду"] : ["At home", "A restaurant", "A beach in Goa", "A garden"] }),
    take: (m, p) => ({ ...p, venue: m, city: /goa|гоа/i.test(m) ? "Goa, India" : p.city }),
  };
  const EVENTS_Q = (o: Exclude<OccasionId, "wedding">): Q => ({
    ask: () => ({ reply: t("What’s planned? Tap any that apply, or type your own.", "Что в программе? Отметьте всё, что подходит, или напишите своё."), chips: [...(ru ? OCC_EVENTS_RU[o] : OCCASION_EVENTS[o]), t("Just one celebration", "Всего один праздник")] }),
    take: (m, p) => {
      const names = RE.justOne.test(m) ? [occasionName(o, p.language === "ru" ? "ru" : "en")] : m.split(ru ? /\s*,\s*/ : /\s*,\s*|\s+and\s+/).filter(Boolean);
      return { ...p, events: names.map((name): WeddingEvent => ({ name: cap(name), date: p.date, venue: p.venue })) };
    },
  });
  const VIBE_Q = (chips: string[], chipsRu: string[], reply?: [string, string]): Q => ({ ask: () => ({ reply: reply ? t(...reply) : t("And the feeling — which is closest?", "А настроение — что ближе всего?"), chips: ru ? chipsRu : chips }), take: (m, p) => ({ ...p, vibe: m }) });
  const STORY_Q = (reply: string, replyRu: string): Q => ({ ask: () => ({ reply: t(reply, replyRu), chips: [t("Skip for now", "Пока пропустить")] }), take: (m, p) => ({ ...p, story: RE.skip.test(m) ? undefined : m }) });
  const NAME_Q = (reply: string, replyRu: string): Q => ({
    ask: () => ({ reply: t(reply, replyRu), chips: [] }),
    take: (m, p) => {
      const two = parseNames(m);
      if (two) return { ...p, partner1: two[0], partner2: two[1] };
      const one = cap(m.replace(/^\s*(it'?s|for|my name is|i am|i'm|это|для|меня зовут|я)\s+/iu, "").replace(/[!.?…]+$/u, "").trim());
      return one && one.split(/\s+/).length <= 4 ? { ...p, partner1: one, partner2: undefined } : t("Just the name is perfect.", "Достаточно просто имени.");
    },
  });
  const PAIR_Q = (reply: string, replyRu: string): Q => ({ ask: () => ({ reply: t(reply, replyRu), chips: [] }), take: (m, p) => { const n = parseNames(m); return n ? { ...p, partner1: n[0], partner2: n[1] } : t("Could you write both names, like “Elena & Vikram”?", "Напишите, пожалуйста, оба имени — например, «Елена и Викрам»."); } });
  const AGE_Q = (reply: string, replyRu: string, chips: string[] = []): Q => ({
    ask: () => ({ reply: t(reply, replyRu), chips: [...chips, t("Rather not say", "Не указывать")] }),
    take: (m, p) => { const n = Number(m.match(/\d{1,3}/)?.[0]); return Number.isFinite(n) && n > 0 ? { ...p, age: n } : { ...p, age: undefined }; },
  });
  const PICK_Q = (reply: string, replyRu: string, chips: string[], chipsRu: string[]): Q => ({ ask: () => ({ reply: t(reply, replyRu), chips: ru ? chipsRu : chips }), take: (m, p) => ({ ...p, tradition: m }) });

  return {
    engagement: [
      PAIR_Q("Congratulations — a yes deserves something beautiful. What are your names?", "Поздравляем — такое «да» заслуживает красоты. Как вас зовут?"),
      DATE_Q("the celebration", "праздник"),
      VENUE_Q,
      EVENTS_Q("engagement"),
      VIBE_Q(["Blush & romantic", "Black-tie champagne", "Portuguese villa", "Marigold roka", "Quiet & minimal"], ["Нежно и романтично", "Шампанское и блэк-тай", "Португальская вилла", "Рока с бархатцами", "Тихо и минималистично"]),
      LANG_Q,
      STORY_Q("Tell me how the proposal happened — I’ll write it beautifully for your guests.", "Расскажите, как прошло предложение — я красиво опишу это для гостей."),
    ],
    anniversary: [
      PAIR_Q("What a lovely thing to celebrate. Whose love story is this? (Both names, please.)", "Какой чудесный повод. Чья это история любви? (Оба имени, пожалуйста.)"),
      AGE_Q("How many years together?", "Сколько лет вместе?", ["1", "10", "25", "40", "50"]),
      DATE_Q("the celebration", "праздник"),
      VENUE_Q,
      EVENTS_Q("anniversary"),
      VIBE_Q(["Pearl & timeless", "Ruby & velvet", "White Nights classic", "Royal heritage", "Love letters"], ["Жемчуг и вечная классика", "Рубин и бархат", "Классика белых ночей", "Царское наследие", "Любовные письма"]),
      LANG_Q,
      STORY_Q("Share one memory from your years together — it will be the heart of the invitation.", "Поделитесь одним воспоминанием из ваших лет вместе — оно станет сердцем приглашения."),
    ],
    birthday: [
      NAME_Q("Let’s make it unforgettable. Whose birthday is it?", "Сделаем этот день незабываемым. Чей день рождения?"),
      AGE_Q("Which birthday? (Only if they’d like it shown.)", "Какой по счёту? (Только если именинник не против.)", ["30", "40", "50", "60"]),
      DATE_Q("the party", "праздник"),
      VENUE_Q,
      EVENTS_Q("birthday"),
      VIBE_Q(["Black-tie champagne", "Midnight party", "Blush soirée", "Sunset on the beach", "Garden lunch"], ["Шампанское и блэк-тай", "Полночная вечеринка", "Нежный вечер", "Закат на пляже", "Обед в саду"]),
      LANG_Q,
      STORY_Q("A line about the birthday person — I’ll turn it into something lovely.", "Пара слов об имениннике — а я превращу их во что-то прекрасное."),
    ],
    kids: [
      NAME_Q("Oh, a party! What’s the birthday child’s name?", "Ура, праздник! Как зовут именинника?"),
      AGE_Q("And how old are they turning?", "А сколько исполняется?", ["1", "3", "5", "7", "10"]),
      VIBE_Q(["Balloons & confetti", "Space & stars", "Jungle", "Unicorns", "Dinosaurs", "Under the sea"], ["Шары и конфетти", "Космос и звёзды", "Джунгли", "Единороги", "Динозавры", "Подводный мир"], ["What’s the party theme?", "Какая тема у праздника?"]),
      DATE_Q("the party", "праздник"),
      VENUE_Q,
      EVENTS_Q("kids"),
      LANG_Q,
    ],
    baby_shower: [
      NAME_Q("How wonderful. Who are we showering with love? (One name, or both parents.)", "Как чудесно. Кого мы будем осыпать любовью? (Одно имя или оба родителя.)"),
      PICK_Q("Is it a boy, a girl — or a beautiful surprise?", "Мальчик, девочка — или прекрасный сюрприз?", ["Boy", "Girl", "Twins", "A surprise"], ["Мальчик", "Девочка", "Двойняшки", "Сюрприз"]),
      DATE_Q("the shower", "праздник"),
      VENUE_Q,
      EVENTS_Q("baby_shower"),
      VIBE_Q(["Clouds & moon", "Blush & ribbons", "Jasmine & white", "Marigold godh bharai"], ["Облака и луна", "Нежность и ленточки", "Жасмин и белый", "Годх бхарай с бархатцами"]),
      LANG_Q,
    ],
    bridal_shower: [
      NAME_Q("A shower for the bride-to-be — lovely. What's her name?", "Девичник для будущей невесты — прелесть. Как её зовут?"),
      DATE_Q("the shower", "девичник"),
      VENUE_Q,
      EVENTS_Q("bridal_shower"),
      VIBE_Q(["Blush & petals", "Champagne brunch", "Garden tea party", "Boho beach"], ["Нежность и лепестки", "Бранч с шампанским", "Чаепитие в саду", "Бохо на пляже"]),
      LANG_Q,
      STORY_Q("Tell me one thing her friends adore about her — I'll weave it in.", "Расскажите, за что её обожают подруги, — я вплету это в текст."),
    ],
    rehearsal_dinner: [
      PAIR_Q("The night before the big day — let's set the table. What are the couple's names?", "Вечер накануне свадьбы — накроем стол. Как зовут пару?"),
      DATE_Q("the dinner", "ужин"),
      VENUE_Q,
      EVENTS_Q("rehearsal_dinner"),
      VIBE_Q(["Candlelit long table", "Terracotta & olive", "Black-tie", "Beach shack supper"], ["Длинный стол при свечах", "Терракота и оливки", "Блэк-тай", "Ужин в пляжном кафе"]),
      LANG_Q,
    ],
    gender_reveal: [
      PAIR_Q("Pink or blue — how exciting! What are the parents-to-be's names?", "Розовый или голубой — как волнительно! Как зовут будущих родителей?"),
      DATE_Q("the reveal", "праздник"),
      VENUE_Q,
      PICK_Q("How will the big moment happen?", "Как раскроете главный секрет?", ["Balloons", "Cake cutting", "Confetti cannon", "Smoke & fireworks", "Not decided"], ["Воздушные шары", "Разрезание торта", "Хлопушка с конфетти", "Дым и фейерверк", "Ещё не решили"]),
      VIBE_Q(["Pastel clouds", "Playful confetti", "Garden brunch", "Minimal & chic"], ["Пастельные облака", "Весёлое конфетти", "Бранч в саду", "Минимализм и шик"]),
      LANG_Q,
    ],
    baptism: [
      NAME_Q("What a blessed day. What's the little one's name?", "Какой светлый день. Как зовут малыша?"),
      PICK_Q("Which ceremony is it?", "Какое это таинство или обряд?", ["Baptism", "Christening", "Naamkaran", "Naming ceremony"], ["Крещение", "Крестины", "Намакарана", "Наречение имени"]),
      DATE_Q("the ceremony", "церемония"),
      VENUE_Q,
      EVENTS_Q("baptism"),
      VIBE_Q(["Ivory lace", "Doves & olive", "Soft blue", "Blush & pearl"], ["Кружево цвета слоновой кости", "Голуби и олива", "Нежно-голубой", "Пудровый и жемчуг"]),
      LANG_Q,
    ],
    corporate_party: [
      NAME_Q("Let's throw a party your team will talk about. Which company is hosting?", "Устроим праздник, о котором команда будет вспоминать. Какая компания приглашает?"),
      PICK_Q("What are you celebrating?", "Что празднуем?", ["Year-end gala", "Team celebration", "Client evening", "Company anniversary", "Awards night"], ["Новогодний гала-вечер", "Праздник команды", "Вечер для клиентов", "Юбилей компании", "Церемония награждения"]),
      DATE_Q("the party", "праздник"),
      VENUE_Q,
      EVENTS_Q("corporate_party"),
      VIBE_Q(["Black-tie gala", "Gatsby glamour", "Beach sundowner", "Clean & modern"], ["Гала в стиле блэк-тай", "Гламур Гэтсби", "Закат на пляже", "Строго и современно"]),
      LANG_Q,
    ],
    conference: [
      NAME_Q("Let's build your conference page. What's the conference called?", "Соберём страницу вашей конференции. Как она называется?"),
      STORY_Q("In a sentence — what's it about and who is it for?", "Одним предложением: о чём она и для кого?"),
      DATE_Q("the conference", "конференция"),
      VENUE_Q,
      EVENTS_Q("conference"),
      VIBE_Q(["Clean & modern", "Bold & editorial", "Tropical Goa", "Classic & formal"], ["Строго и современно", "Смело и по-журнальному", "Тропический Гоа", "Классика и официальность"]),
      LANG_Q,
    ],
    product_launch: [
      NAME_Q("A launch — exciting! What's the product or brand called?", "Запуск — как здорово! Как называется продукт или бренд?"),
      STORY_Q("One line on what it is — I'll make it irresistible.", "Одной строкой: что это? Я сделаю так, чтобы устоять было невозможно."),
      DATE_Q("the launch", "запуск"),
      VENUE_Q,
      EVENTS_Q("product_launch"),
      VIBE_Q(["Dark & cinematic", "Bright & minimal", "Champagne glamour", "Playful pop"], ["Тёмно и кинематографично", "Светло и минималистично", "Гламур с шампанским", "Игривый поп"]),
      LANG_Q,
    ],
    networking: [
      NAME_Q("Let's bring the right people together. What's the event or community called?", "Соберём правильных людей вместе. Как называется событие или сообщество?"),
      STORY_Q("Who is it for? (Founders, designers, expats in Goa…)", "Для кого оно? (Основатели, дизайнеры, экспаты в Гоа…)"),
      DATE_Q("the event", "событие"),
      VENUE_Q,
      EVENTS_Q("networking"),
      VIBE_Q(["Relaxed & friendly", "Clean & modern", "Sundowner", "Breakfast club"], ["Непринуждённо и дружелюбно", "Строго и современно", "На закате", "Клуб за завтраком"]),
      LANG_Q,
    ],
    holiday: [
      NAME_Q("Festive season! Who's hosting? (e.g. “The Kapoors”)", "Праздничный сезон! Кто приглашает? (Например, «Семья Ивановых»)"),
      PICK_Q("Which celebration?", "Какой праздник?", ["Diwali", "Christmas", "New Year", "Easter", "Holi", "Eid", "Maslenitsa"], ["Новый год", "Рождество", "Масленица", "Пасха", "Дивали", "Холи", "Ид"]),
      DATE_Q("the party", "праздник"),
      VENUE_Q,
      EVENTS_Q("holiday"),
      VIBE_Q(["Golden diyas", "Snowy & cosy", "Midnight sparkle", "Spring blossoms"], ["Золотые лампады", "Снежно и уютно", "Полночное сияние", "Весеннее цветение"]),
      LANG_Q,
    ],
    dinner_party: [
      NAME_Q("A dinner party — my favourite. Who's hosting?", "Званый ужин — мой любимый формат. Кто приглашает?"),
      DATE_Q("dinner", "ужин"),
      VENUE_Q,
      EVENTS_Q("dinner_party"),
      VIBE_Q(["Candlelit long table", "Terracotta & olive", "Black-tie", "Garden supper"], ["Длинный стол при свечах", "Терракота и оливки", "Блэк-тай", "Ужин в саду"]),
      LANG_Q,
      STORY_Q("Anything guests should know — a menu, a dress code, a reason to celebrate?", "Что стоит знать гостям — меню, дресс-код, повод?"),
    ],
    housewarming: [
      NAME_Q("Congratulations on the new home! Who's hosting? (One name or both.)", "Поздравляем с новым домом! Кто приглашает? (Одно имя или оба.)"),
      DATE_Q("the housewarming", "новоселье"),
      VENUE_Q,
      EVENTS_Q("housewarming"),
      VIBE_Q(["Warm & homely", "Marigold griha pravesh", "Garden party", "Modern & minimal"], ["Тепло и по-домашнему", "Гриха правеш с бархатцами", "Вечеринка в саду", "Современно и минималистично"]),
      LANG_Q,
    ],
    special: [
      PICK_Q("What are we celebrating?", "Что празднуем?", ["Graduation", "Retirement", "Farewell", "Welcome home", "Reunion", "Award"], ["Выпускной", "Выход на пенсию", "Проводы", "Возвращение домой", "Встреча выпускников", "Награда"]),
      NAME_Q("Lovely. Who is it in honour of?", "Прекрасно. В чью честь праздник?"),
      DATE_Q("the celebration", "праздник"),
      VENUE_Q,
      EVENTS_Q("special"),
      VIBE_Q(["Elegant & timeless", "Playful confetti", "Garden party", "Black-tie"], ["Элегантная классика", "Весёлое конфетти", "Вечеринка в саду", "Блэк-тай"]),
      LANG_Q,
    ],
    greeting: [
      NAME_Q("Let’s write something they’ll keep. Who is the card for?", "Напишем то, что захочется сохранить. Кому открытка?"),
      PICK_Q("What’s the occasion?", "Какой повод?", ["Birthday", "Anniversary", "Thank you", "Congratulations", "New baby", "Diwali", "New Year", "Christmas", "Eid"], ["День рождения", "Годовщина", "Спасибо", "Поздравление", "Рождение малыша", "Новый год", "Рождество", "Дивали", "Ид"]),
      { ask: (p) => ({ reply: t(`Write your message for ${p.partner1 ?? "them"} — or tell me one thing you love about them and I’ll write it.`, `Напишите своё послание для ${p.partner1 ?? "адресата"} — или расскажите, что вы в нём особенно любите, и я напишу сама.`), chips: [t("Write it for me", "Напишите за меня")] }), take: (m, p) => ({ ...p, story: /write it for me|напишите за меня|напиши за меня/i.test(m) ? cannedGreeting(p) : m }) },
      { ask: () => ({ reply: t("Who is it from? I’ll sign it for you.", "От кого она? Я подпишу за вас."), chips: [] }), take: (m, p) => ({ ...p, blessing: /^(with|love|с )/i.test(m) ? m : `${p.language === "ru" ? "С любовью" : "With love"}, ${cap(m.trim())}` }) },
      VIBE_Q(["Love letter", "Champagne", "Pearl & timeless", "Starry night", "Blush"], ["Любовное письмо", "Шампанское", "Жемчуг и вечная классика", "Звёздная ночь", "Нежность"], ["Choose the feeling of the card.", "Выберите настроение открытки."]),
      LANG_Q,
    ],
  };
}

// Written for the guests, so in the celebration's language (which defaults to the studio language).
function cannedGreeting(p: Profile) {
  const g = (p.tradition ?? "").toLowerCase();
  const ru = p.language === "ru";
  const n = p.partner1 ?? (ru ? "дорогой человек" : "you");
  if (/baby|born|малыш/.test(g)) return ru ? `Добро пожаловать в этот мир, малыш — и поздравляем, ${n}! Пусть ваш дом будет полон колыбельных, смеха и самой нежной любви.` : `Welcome to the world, little one — and congratulations, ${n}. May your home be full of lullabies, laughter and the softest kind of love.`;
  if (/birth|рожд/.test(g)) return ru ? `С днём рождения, ${n}! Ещё один год твоего смеха, доброты и тепла, от которого светлеет любая комната. Миру повезло, что ты в нём есть. Пусть этот год будет таким же ярким, как ты.` : `Happy birthday, ${n}. Another year of your laugh, your kindness and the way you make every room warmer — the world is lucky to have you in it. Here’s to a year as bright as you are.`;
  if (/anniv|годовщ/.test(g)) return ru ? `${n}, каждый ваш общий год — доказательство того, что лучшие истории любви становятся только лучше. Пусть впереди будет ещё много таких же прекрасных глав.` : `To ${n} — every year you’ve shared is proof that the best love stories only get better. Wishing you many more chapters, just as beautiful.`;
  if (/thank|спасиб/.test(g)) return ru ? `${n}, спасибо — от всего сердца. Ваша доброта значила больше, чем вы думаете, и её будут помнить очень долго.` : `${n}, thank you — truly. Your kindness meant more than you know, and it will be remembered for a long, long time.`;
  if (/diwali|дивали/.test(g)) return ru ? `Пусть Дивали будет полон света, ${n}, а каждая лампада принесёт в ваш дом тепло, радость и удачу.` : `Wishing you a Diwali full of light, ${n} — may every diya bring warmth, joy and good fortune to your home.`;
  return ru ? `Дорогой человек — ${n}, сегодня шлём тебе всю нашу любовь. Пусть этот момент будет таким же чудесным, как ты.` : `Dear ${n}, sending you all our love today — may this moment be as wonderful as you are.`;
}

const FLOW_DONE: Record<Exclude<OccasionId, "wedding">, [string, string]> = {
  engagement: ["Your engagement invitation and website are ready — have a look. ✨\n\nKeep talking to change anything: “more champagne”, “move the dinner to 8pm”, “switch the guests’ language”.", "Приглашение на помолвку и сайт готовы — посмотрите. ✨\n\nПродолжайте разговор и меняйте что угодно: «больше шампанского», «перенеси ужин на 20:00», «смени язык для гостей»."],
  anniversary: ["Your anniversary invitation and website are ready — have a look. ✨\n\nAsk for anything: “make it ruby”, “add a photo gallery”, “warmer wording”.", "Приглашение на годовщину и сайт готовы — посмотрите. ✨\n\nПросите что угодно: «сделай в рубиновых тонах», «добавь фотогалерею», «текст потеплее»."],
  birthday: ["The invitation and party page are ready — have a look. ✨\n\nAsk me to change anything: “more glamorous”, “add dress code”, “switch the guests’ language”.", "Приглашение и страница праздника готовы — посмотрите. ✨\n\nПросите поменять что угодно: «гламурнее», «добавь дресс-код», «смени язык для гостей»."],
  kids: ["The party invitation is ready — have a look! 🎈\n\nChange anything: “more colourful”, “add balloons”, “move the cake to 4pm”.", "Приглашение на праздник готово — посмотрите! 🎈\n\nМеняйте что угодно: «ярче», «добавь шарики», «торт перенеси на 16:00»."],
  baby_shower: ["The baby-shower invitation and page are ready — have a look. ✨\n\nAsk for anything: “softer wording”, “add a gift registry note”, “switch the guests’ language”.", "Приглашение на бэби-шауэр и страница готовы — посмотрите. ✨\n\nПросите что угодно: «текст помягче», «добавь пару слов о подарках», «смени язык для гостей»."],
  bridal_shower: ["The shower invitation and page are ready — have a look. ✨\n\nAsk for anything: “more playful”, “add a dress code”, “switch the guests’ language”.", "Приглашение на девичник и страница готовы — посмотрите. ✨\n\nПросите что угодно: «игривее», «добавь дресс-код», «смени язык для гостей»."],
  rehearsal_dinner: ["The rehearsal-dinner invitation is ready — have a look. ✨\n\nAsk for anything: “add the menu”, “move dinner to 8pm”, “warmer wording”.", "Приглашение на ужин накануне свадьбы готово — посмотрите. ✨\n\nПросите что угодно: «добавь меню», «перенеси ужин на 20:00», «текст потеплее»."],
  gender_reveal: ["The reveal invitation and page are ready — have a look. 🎈\n\nAsk for anything: “more pastel”, “add a guessing poll note”, “switch the guests’ language”.", "Приглашение на гендер-пати и страница готовы — посмотрите. 🎈\n\nПросите что угодно: «больше пастели», «добавь строчку про угадайку», «смени язык для гостей»."],
  baptism: ["The baptism invitation and page are ready — have a look. ✨\n\nAsk for anything: “add the godparents”, “softer wording”, “switch the guests’ language”.", "Приглашение на крестины и страница готовы — посмотрите. ✨\n\nПросите что угодно: «добавь крёстных», «текст помягче», «смени язык для гостей»."],
  corporate_party: ["Your party invitation and event page are ready — have a look. ✨\n\nAsk for anything: “add our logo colours”, “add a dress code”, “move dinner to 8pm”.", "Приглашение и страница мероприятия готовы — посмотрите. ✨\n\nПросите что угодно: «добавь фирменные цвета», «добавь дресс-код», «перенеси ужин на 20:00»."],
  conference: ["Your conference website and invitation are ready — have a look. ✨\n\nAsk for anything: “add a speaker”, “add the agenda”, “switch the guests’ language”.", "Сайт конференции и приглашение готовы — посмотрите. ✨\n\nПросите что угодно: «добавь спикера», «добавь программу», «смени язык для гостей»."],
  product_launch: ["Your launch invitation and page are ready — have a look. ✨\n\nAsk for anything: “darker and more cinematic”, “add a countdown line”, “shorter wording”.", "Приглашение на запуск и страница готовы — посмотрите. ✨\n\nПросите что угодно: «темнее и кинематографичнее», «добавь строчку с обратным отсчётом», «текст короче»."],
  networking: ["Your event invitation and page are ready — have a look. ✨\n\nAsk for anything: “more relaxed”, “add the agenda”, “switch the guests’ language”.", "Приглашение и страница события готовы — посмотрите. ✨\n\nПросите что угодно: «непринуждённее», «добавь программу», «смени язык для гостей»."],
  holiday: ["Your festive invitation and page are ready — have a look. ✨\n\nAsk for anything: “more sparkle”, “add the menu”, “switch the guests’ language”.", "Праздничное приглашение и страница готовы — посмотрите. ✨\n\nПросите что угодно: «больше блеска», «добавь меню», «смени язык для гостей»."],
  dinner_party: ["Your dinner invitation is ready — have a look. ✨\n\nAsk for anything: “add the menu”, “black-tie please”, “warmer wording”.", "Приглашение на ужин готово — посмотрите. ✨\n\nПросите что угодно: «добавь меню», «дресс-код блэк-тай», «текст потеплее»."],
  housewarming: ["Your housewarming invitation and page are ready — have a look. ✨\n\nAsk for anything: “add directions”, “more festive”, “switch the guests’ language”.", "Приглашение на новоселье и страница готовы — посмотрите. ✨\n\nПросите что угодно: «добавь, как добраться», «праздничнее», «смени язык для гостей»."],
  special: ["Your invitation and page are ready — have a look. ✨\n\nAsk for anything: “more formal”, “add speeches at 7pm”, “switch the guests’ language”.", "Приглашение и страница готовы — посмотрите. ✨\n\nПросите что угодно: «официальнее», «добавь речи в 19:00», «смени язык для гостей»."],
  greeting: ["Your card is ready — have a look. ✨\n\nAsk me to make it funnier, shorter or more tender, then download or share it.", "Открытка готова — посмотрите. ✨\n\nПопросите сделать её смешнее, короче или нежнее — а потом скачайте или отправьте."],
};

function flowRules(o: Exclude<OccasionId, "wedding">, profile: Profile, step: number, message: string, theme: string, l: UiLang): Turn {
  const t = tr(l);
  const flow = flows(l)[o];
  const i = Math.min(step, flow.length - 1);
  const r = flow[i].take(message.trim(), { ...profile, occasion: o });
  if (typeof r === "string") return { reply: r, chips: flow[i].ask(profile).chips, profile, step };
  if ("reply" in r && "chips" in r) return { reply: (r as Ask).reply, chips: (r as Ask).chips, profile, step };
  const p = r as Profile;
  const next = i + 1;
  const nextTheme = p.vibe ? themeFor(p.vibe, "") : theme;
  if (next >= flow.length) return { reply: t(...FLOW_DONE[o]), chips: o === "greeting" ? [t("Make it funnier", "Сделай смешнее"), t("Try another style", "Другой стиль"), t("Download", "Скачать")] : [t("Try another style", "Другой стиль"), t("Show me templates", "Показать шаблоны"), t("Publish & send", "Опубликовать и отправить")], profile: p, step: DONE, theme: nextTheme };
  return { ...flow[next].ask(p), profile: p, step: next, theme: nextTheme };
}

// Russian phrasing for piece kinds and website sections (no \b: it is ASCII-only in JS).
const RU_KIND_ALIASES: Record<Kind, string> = {
  website: "сайт", invite: "приглашени", save: "save the date|сохраните дату", event: "карточк[уиа]? (для |на )?(событи|хальди|мехенди|сангит)",
  story: "сторис|статус", post: "пост", welcome: "приветственн|табличк[уа]? у входа|стенд", program: "программ[уа]? церемонии|порядок церемонии",
  menu: "меню", table: "номер[аи]? стол|карточк[иу]? для стол", hashtag: "хэштег|хештег", thankyou: "благодарност|открытк[уи]?-спасибо", greeting: "открытк",
};
const RU_SECTION_ALIASES: Record<SectionId, string> = {
  invitation: "приглашени|текст приглаш", story: "истори", details: "детал", schedule: "программ|расписани",
  venue: "мест[оа]|карт[уа]|как добраться|адрес", gallery: "галере|фото", rsvp: "rsvp|ответ", info: "информаци|faq",
};

// Rule-based piece editing: layouts, motifs, invocations, new pieces, size.
function ruleDesign(m: string, doc: Doc | null | undefined, ui: UiLang): Pick<Turn, "reply" | "chips" | "design" | "addPiece"> | null {
  const t = tr(ui);
  const l = m.toLowerCase();
  const ALIASES: Record<Kind, string> = {
    website: "website|wedding site", invite: "invitation|invite card", save: "save[- ]the[- ]date", event: "event card|haldi card|mehendi card|sangeet card",
    story: "story|status", post: "square post|instagram post|post", welcome: "welcome sign|welcome board", program: "programme|program|order of ceremony",
    menu: "menu", table: "table numbers?|table card", hashtag: "hashtag|photo sign", thankyou: "thank[- ]?you( card)?", greeting: "greeting( card)?|card for",
  };
  // Website sections: "move the gallery up", "hide the schedule", "show the RSVP" / «подними галерею», «скрой программу»
  if (doc?.kind === "website") {
    const ALIAS: Record<SectionId, string> = { invitation: "invitation|message", story: "story", details: "details", schedule: "schedule|timeline|programme|program", venue: "venue|location|map|directions", gallery: "gallery|photos", rsvp: "rsvp|reply form", info: "info|information|faq" };
    const sec = (Object.keys(ALIAS) as SectionId[]).find((s) => new RegExp(`\\b(${ALIAS[s]})\\b`).test(l) || new RegExp(RU_SECTION_ALIASES[s], "u").test(l));
    if (sec) {
      const { order, hidden } = sectionLayout(doc.design.sections);
      const name = ui === "ru" ? `«${sectionName(sec, "ru")}»` : SECTIONS[sec].toLowerCase();
      const i = order.indexOf(sec);
      const move = (to: number) => { const o = order.filter((s) => s !== sec); o.splice(Math.max(0, Math.min(o.length, to)), 0, sec); return o; };
      if (/\b(hide|remove|delete|without)\b|скры|скро|убер|убра|удал|без /u.test(l)) return { reply: t(`The ${name} is hidden — say “show the ${name}” to bring it back.`, `Раздел ${name} скрыт — скажите «покажи ${name}», чтобы вернуть его.`), chips: [], design: { sections: { order, hidden: [...hidden, sec] } } };
      if ((/\b(show|add|bring back|unhide)\b|покаж|верни|добав/u.test(l)) && hidden.has(sec)) return { reply: t(`The ${name} is back.`, `Раздел ${name} снова на месте.`), chips: [], design: { sections: { order, hidden: [...hidden].filter((s) => s !== sec) } } };
      if (/\b(to the top|first)\b|наверх|в начало|перв/u.test(l)) return { reply: t(`The ${name} now comes first.`, `Теперь раздел ${name} идёт первым.`), chips: [], design: { sections: { order: move(0), hidden: [...hidden] } } };
      if (/\b(to the end|to the bottom|last)\b|в конец|в самый низ|последн/u.test(l)) return { reply: t(`The ${name} is now at the end.`, `Раздел ${name} теперь в самом конце.`), chips: [], design: { sections: { order: move(order.length), hidden: [...hidden] } } };
      if (/\b(up|higher|earlier)\b|выше|подними|поднять|вверх/u.test(l)) return { reply: t(`Moved the ${name} up.`, `Подняла раздел ${name} выше.`), chips: [], design: { sections: { order: move(i - 1), hidden: [...hidden] } } };
      if (/\b(down|lower|later)\b|ниже|опусти|вниз/u.test(l)) return { reply: t(`Moved the ${name} down.`, `Опустила раздел ${name} ниже.`), chips: [], design: { sections: { order: move(i + 1), hidden: [...hidden] } } };
    }
  }
  const addKind = (Object.keys(ALIASES) as Kind[]).find((k) => new RegExp(`\\b(add|make|create|need|want|design|new)\\b[^.]*\\b(a |an |the |some )?(${ALIASES[k]})\\b`).test(l))
    ?? (Object.keys(RU_KIND_ALIASES) as Kind[]).find((k) => new RegExp(`(добав|сдела|созда|нуж|хочу|нов)[^.]*(${RU_KIND_ALIASES[k]})`, "u").test(l));
  const layoutChips = (kind: Kind) => Object.values(layoutNames(kind, ui));
  if (addKind) return { reply: t(`A ${KINDS[addKind].name.toLowerCase()} is on its way — I've opened it for you. Tell me anything you'd like to change.`, `«${kindName(addKind, "ru")}» уже в работе — я открыла его для вас. Скажите, что хотелось бы изменить.`), chips: [t("Try another layout", "Другой макет"), t("Change the motif", "Сменить мотив")], addPiece: addKind };
  if (!doc) return null;
  const layouts = doc.kind === "website" ? SITE_LAYOUTS : PAPER_LAYOUTS;
  const ruLayouts = layoutNames(doc.kind, "ru");
  const lay = Object.entries(layouts).find(([k, v]) => l.includes(k) || l.includes(v.toLowerCase()) || (ruLayouts[k] && l.includes(ruLayouts[k].toLowerCase())));
  if (lay) { const shown = layoutNames(doc.kind, ui)[lay[0]] ?? lay[1]; return { reply: t(`Here it is in the ${lay[1]} layout.`, `Вот так — в макете «${shown}».`), chips: layoutChips(doc.kind).filter((v) => v !== shown).slice(0, 4), design: { layout: lay[0] } }; }
  if (/another layout|different layout|new layout|другой макет|сменить макет|новый макет/u.test(l)) {
    const keys = Object.keys(layouts);
    const next = keys[(keys.indexOf(doc.layout) + 1) % keys.length];
    return { reply: t(`How about ${layouts[next as keyof typeof layouts]}?`, `Как вам «${layoutNames(doc.kind, "ru")[next] ?? next}»?`), chips: [t("Try another layout", "Другой макет"), t("Change the motif", "Сменить мотив")], design: { layout: next } };
  }
  const motif = MOTIFS.find((x) => l.includes(x.id) || l.includes(x.name.toLowerCase().split(" ")[0]) || l.includes(motifName(x.id, "ru").toLowerCase().split(" ")[0]));
  if (motif) return { reply: t(`I've drawn ${motif.name.toLowerCase()} onto it.`, `Нарисовала мотив «${motifName(motif.id, "ru")}».`), chips: [t("Change the motif", "Сменить мотив"), t("Try another layout", "Другой макет")], design: { motif: motif.id } };
  if (/change the motif|another motif|different motif|сменить мотив|другой мотив/u.test(l)) return { reply: t("Choose a motif — each one is hand-drawn.", "Выберите мотив — каждый нарисован вручную."), chips: MOTIFS.slice(0, 6).map((x) => motifName(x.id, ui)), design: undefined };
  if (/remove (the )?(invocation|blessing symbol|ganesh|om|cross|bismillah)|убери(те)? (символ|благословени|ганеш|ом|крест|бисмилл)|убрать (символ|благословени)/u.test(l)) return { reply: t("Removed.", "Убрала."), chips: [], design: { invocation: null } };
  const inv = (Object.entries(INVOCATIONS) as [keyof typeof INVOCATIONS, (typeof INVOCATIONS)[keyof typeof INVOCATIONS]][]).find(([k, v]) => l.includes(k) || l.includes(v.label.toLowerCase()) || l.includes(invocationLabel(k, "ru").toLowerCase()));
  if (inv) return { reply: t(`Added ${inv[1].label} at the top, with respect.`, `С уважением добавила наверху: ${invocationLabel(inv[0], "ru")}.`), chips: [t("Remove the invocation", "Убрать символ")], design: { invocation: inv[0] } };
  if (/bigger names|larger names|names bigger|имена крупнее|крупнее имена|имена больше/u.test(l)) return { reply: t("Names are a little grander now.", "Имена теперь чуть торжественнее."), chips: [], design: { scale: Math.min((doc.design.scale ?? 1) + 0.15, 1.4) } };
  if (/smaller names|names smaller|имена мельче|мельче имена|имена меньше/u.test(l)) return { reply: t("A touch more delicate.", "Чуть деликатнее."), chips: [], design: { scale: Math.max((doc.design.scale ?? 1) - 0.15, 0.7) } };
  const table = l.match(/table (number )?(\d+)/) ?? l.match(/стол(а|у)? (номер |№ ?)?(\d+)/u);
  const tableNo = table ? table[table.length - 1] : null;
  if (tableNo && doc.kind === "table") return { reply: t(`Table ${tableNo} it is.`, `Стол № ${tableNo} — готово.`), chips: [], design: { number: Number(tableNo) } };
  return null;
}

async function converseRules(profile: Profile, step: number, message: string, theme: string, l: UiLang): Promise<Turn> {
  const t = tr(l);
  const m = message.trim();
  const p: Profile = { ...profile };
  let next = step;

  switch (step) {
    case 0: {
      const n = parseNames(m);
      if (!n) return { reply: t("Could you write both names, like “Anya & Rohan”?", "Напишите, пожалуйста, оба имени — например, «Аня и Рохан»."), chips: [], profile: p, step };
      [p.partner1, p.partner2] = n;
      next = 1;
      break;
    }
    case 1:
      p.culture = /fusion|–|-|both|mix|оба|смеш/i.test(m) && /russ|рус/i.test(m) ? "fusion" : /russ|рус/i.test(m) ? "russian" : /ind|инд|भार/i.test(m) ? "indian" : "other";
      next = 2;
      break;
    case 2:
      p.tradition = m;
      next = 3;
      break;
    case 3: {
      const d = parseDate(m);
      if (!d && !RE.notSure.test(m)) return { reply: t("I didn’t quite catch the date — try “14 Feb 2027” or “2027-02-14”.", "Не совсем поняла дату — попробуйте «14 февраля 2027» или «14.02.2027»."), chips: [t("Not sure yet", "Пока не знаем")], profile: p, step };
      p.date = d ?? undefined;
      next = 4;
      break;
    }
    case 4:
      p.venue = /^(somewhere else|другое место)$/i.test(m) ? undefined : m;
      p.city = /goa|гоа|panjim|panaji|панджим|панаджи/i.test(m) ? "Goa, India" : m;
      next = 5;
      break;
    case 5: {
      const names = RE.justOne.test(m) ? [p.language === "ru" ? "Свадьба" : "Wedding"] : m.split(l === "ru" ? /\s*,\s*/ : /\s*,\s*|\s+and\s+/).filter(Boolean);
      p.events = names.map((name, i): WeddingEvent => ({ name: cap(name), date: p.date && shiftDate(p.date, i - names.length + 1), venue: p.venue }));
      next = 6;
      break;
    }
    case 6:
      p.vibe = m;
      next = 7;
      break;
    case 7:
      if (RE.other.test(m)) return { ...langOther(l), profile: p, step };
      p.language = guestLangOf(m, l);
      next = 8;
      break;
    case 8:
      p.story = RE.skip.test(m) ? undefined : m;
      next = DONE;
      break;
    default:
      return refine(p, m, theme, l);
  }

  // During onboarding the design evolves live with every answer.
  const newTheme = next >= 6 || p.culture ? themeFor(p.vibe, p.culture) : theme;
  return { ...ask(next, p, l), profile: p, step: next, theme: newTheme };
}

function shiftDate(iso: string, days: number) {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// After onboarding: free-form edits. Uses an LLM when configured, otherwise a careful rule-based editor.
async function refine(p: Profile, m: string, theme: string, l: UiLang): Promise<Turn> {
  const t = tr(l);
  const lower = m.toLowerCase();
  const themeChips = (except?: string) => THEMES.filter((x) => x.id !== except).map((x) => themeName(x.id, l));
  const named = THEMES.find((x) => lower.includes(x.name.toLowerCase()) || lower.includes(x.id) || lower.includes(themeName(x.id, "ru").toLowerCase()));
  if (named) return { reply: t(`Done — everything is now in ${named.name}: ${named.mood.toLowerCase()}.`, `Готово — теперь всё в стиле «${themeName(named.id, "ru")}»: ${themeMood(named.id, "ru").toLowerCase()}.`), chips: themeChips(named.id), profile: p, step: DONE, theme: named.id };
  if (/another style|different|change (the )?(style|design|look)|другой стиль|сменить стиль|смени стиль|другой дизайн/u.test(lower)) {
    const i = THEMES.findIndex((x) => x.id === theme);
    const nt = THEMES[(i + 1) % THEMES.length];
    return { reply: t(`How about ${nt.name} — ${nt.mood.toLowerCase()}? Say any style name to switch, or keep going.`, `Как вам «${themeName(nt.id, "ru")}» — ${themeMood(nt.id, "ru").toLowerCase()}? Назовите любой стиль, чтобы переключиться, или продолжим.`), chips: themeChips(), profile: p, step: DONE, theme: nt.id };
  }
  const vibeTheme = themeFor(m, "");
  if (/royal|beach|minimal|villa|birch|white nights|modern|tile|царск|роскош|пляж|минимал|вилл|берёз|берез|белые ночи|современ|плитк/u.test(lower) && vibeTheme !== theme)
    return { reply: t("Reworked the whole suite in that direction.", "Переделала весь комплект в этом настроении."), chips: [t("Try another style", "Другой стиль"), t("Publish & send", "Опубликовать и отправить")], profile: { ...p, vibe: m }, step: DONE, theme: vibeTheme };
  const names = /russ|hindi|english|рус|हिन|англ|хинди/u.test(lower);
  if (/switch language|language|язык/u.test(lower) && !names)
    return { reply: t("Which language should guests see?", "На каком языке гостям читать приглашение?"), chips: l === "ru" ? ["Русский", "Английский", "Хинди"] : ["English", "Russian", "Hindi"], profile: p, step: DONE, theme };
  if (/russ|русск|по-русски/u.test(lower)) return { reply: t("Done — your guests will now read everything in Russian.", "Готово — теперь гости прочитают всё по-русски."), chips: [], profile: { ...p, language: "ru" }, step: DONE, theme };
  if (/hindi|हिन|хинди/u.test(lower)) return { reply: t("Done — guests will now read in Hindi.", "Готово — теперь гости прочитают всё на хинди."), chips: [], profile: { ...p, language: "hi" }, step: DONE, theme };
  if (/english|англ/u.test(lower)) return { reply: t("Done — guests will now read in English.", "Готово — теперь гости прочитают всё по-английски."), chips: [], profile: { ...p, language: "en" }, step: DONE, theme };
  if (/publish|опубликов|публик/u.test(lower)) return { reply: t("Lovely. Use “Publish” above the preview, then add guests under “Send” — by email, WhatsApp or Telegram.", "Чудесно. Нажмите «Опубликовать» над превью, а затем добавьте гостей — по почте, в MAX, Telegram или WhatsApp."), chips: [], profile: p, step: DONE, theme };

  // "move the sangeet to 13 Feb 2027 at 7pm" / «перенеси сангит на 13 февраля 2027, 19:00»
  const ev = (p.events ?? []).find((e) => lower.includes(e.name.toLowerCase()));
  if (ev) {
    const d = parseDate(m.replace(new RegExp(ev.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), ""));
    const time = m.match(/\b(\d{1,2}(:\d{2})?\s?(am|pm))\b/i)?.[1] ?? m.match(/(?:^|\s|в\s)(\d{1,2}:\d{2})\b/)?.[1];
    const events = (p.events ?? []).map((e) => (e === ev ? { ...e, date: d ?? e.date, time: time ?? e.time } : e));
    return { reply: t(`Updated the ${ev.name}${d ? ` to ${d}` : ""}${time ? ` at ${time}` : ""} — invitation and website both reflect it.`, `Обновила «${ev.name}»${d ? ` — ${d}` : ""}${time ? `, ${time}` : ""}. Приглашение и сайт уже показывают изменения.`), chips: [], profile: { ...p, events }, step: DONE, theme };
  }
  const d = parseDate(m);
  if (d && /date|day|move|wedding|дат|день|перенес|перенест|свадьб/u.test(lower)) return { reply: t("New date saved everywhere.", "Новая дата сохранена везде."), chips: [], profile: { ...p, date: d }, step: DONE, theme };
  if (/story|we met|истори|познакомил/u.test(lower)) return { reply: t("Your story is on the website now.", "Ваша история теперь на сайте."), chips: [], profile: { ...p, story: m.replace(/^.*?(story|история|:)\s*/iu, "") }, step: DONE, theme };

  return { reply: t("I can change the style (try “Azulejo” or “more royal”), the guests’ language, any event’s date or time, or your story. What would you like?", "Я могу сменить стиль (попробуйте «Азулежу» или «роскошнее»), язык для гостей, дату или время любого события или вашу историю. Что хотите изменить?"), chips: themeChips(), profile: p, step: DONE, theme };
}
