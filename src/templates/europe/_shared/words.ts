import type { Profile } from "@/lib/profile";
import { nameParts, occasionInvite, occasionLine, occasionOf } from "@/lib/occasions";
import type { Design, Kind } from "@/lib/templates";
import { fmt, firstTime, where, langOf, type Lang } from "../../celebrate/_shared/words";

export { fmt, where, whereFull, mapHref, media, dateParts, fit, shapeOf, langOf } from "../../celebrate/_shared/words";
export type { Lang };

// Words for the European collection (weddings, engagements, anniversaries, bridal showers) in EN / RU / HI.
// Occasion-aware: a wedding says "The wedding of", an anniversary names its milestone, a shower names the bride.

const BASE = {
  en: { invited: "You are invited", save: "Save the date", formal: "Formal invitation to follow", welcome: "Welcome", details: "The details", when: "When", time: "Time", where: "Where", venue: "The venue", directions: "Get directions", calendar: "Add to calendar", gallery: "Moments", reply: "Kindly reply", info: "Good to know", until: "days to go", menu: "Menu", table: "Table", share: "Share your moments with us", thanks: "Thank you", program: "Order of the day", scroll: "Scroll", with: "With love" },
  ru: { invited: "Приглашение", save: "Сохраните дату", formal: "Приглашение последует", welcome: "Добро пожаловать", details: "Подробности", when: "Когда", time: "Время", where: "Где", venue: "Место", directions: "Как добраться", calendar: "Добавить в календарь", gallery: "Моменты", reply: "Пожалуйста, ответьте", info: "Полезно знать", until: "дней до праздника", menu: "Меню", table: "Стол", share: "Делитесь снимками с нами", thanks: "Спасибо", program: "Программа", scroll: "Листайте", with: "С любовью" },
  hi: { invited: "आप आमंत्रित हैं", save: "तिथि सुरक्षित करें", formal: "औपचारिक निमंत्रण शीघ्र", welcome: "स्वागत है", details: "विवरण", when: "कब", time: "समय", where: "कहाँ", venue: "स्थान", directions: "रास्ता देखें", calendar: "कैलेंडर में जोड़ें", gallery: "यादें", reply: "कृपया उत्तर दें", info: "ज़रूरी जानकारी", until: "दिन शेष", menu: "भोजन", table: "मेज़", share: "अपनी तस्वीरें साझा करें", thanks: "धन्यवाद", program: "कार्यक्रम", scroll: "नीचे देखें", with: "स्नेह सहित" },
} as const;

type EuOcc = "wedding" | "engagement" | "anniversary" | "bridal_shower";
type OccWords = { kicker: string; title: string; story: string; schedule: string; tag: string; thanksBody: string; welcomeOf: string };
const OCC: Record<EuOcc, Record<Lang, OccWords>> = {
  wedding: {
    en: { kicker: "The wedding of", title: "We're getting married", story: "Our story", schedule: "The day", tag: "Weds", thanksBody: "for celebrating the beginning of our forever with us", welcomeOf: "Welcome to the wedding of" },
    ru: { kicker: "Свадьба", title: "Мы женимся", story: "Наша история", schedule: "Программа дня", tag: "И", thanksBody: "за то, что были с нами в самый счастливый день", welcomeOf: "Добро пожаловать на свадьбу" },
    hi: { kicker: "शुभ विवाह", title: "हम विवाह कर रहे हैं", story: "हमारी कहानी", schedule: "कार्यक्रम", tag: "Weds", thanksBody: "हमारे जीवन के इस नए अध्याय में शामिल होने के लिए", welcomeOf: "विवाह में आपका स्वागत है" },
  },
  engagement: {
    en: { kicker: "We're engaged", title: "She said yes", story: "How it happened", schedule: "The evening", tag: "Engaged", thanksBody: "for raising a glass to our yes", welcomeOf: "Welcome to the engagement of" },
    ru: { kicker: "Помолвка", title: "Она сказала «да»", story: "Как это было", schedule: "Программа вечера", tag: "Помолвка", thanksBody: "что подняли бокалы за наше «да»", welcomeOf: "Добро пожаловать на помолвку" },
    hi: { kicker: "सगाई", title: "हमारी सगाई है", story: "हमारी कहानी", schedule: "शाम का कार्यक्रम", tag: "Engaged", thanksBody: "हमारी खुशी में शामिल होने के लिए", welcomeOf: "सगाई में आपका स्वागत है" },
  },
  anniversary: {
    en: { kicker: "Our anniversary", title: "Still dancing", story: "Our years together", schedule: "The evening", tag: "Anniversary", thanksBody: "for every year you have shared with us", welcomeOf: "Welcome to the anniversary of" },
    ru: { kicker: "Годовщина свадьбы", title: "Всё ещё танцуем", story: "Наши годы вместе", schedule: "Программа вечера", tag: "Годовщина", thanksBody: "за каждый год, что вы были рядом", welcomeOf: "Добро пожаловать на годовщину" },
    hi: { kicker: "वैवाहिक वर्षगांठ", title: "साथ के वर्ष", story: "हमारे साथ के वर्ष", schedule: "शाम का कार्यक्रम", tag: "Anniversary", thanksBody: "इन सभी वर्षों में साथ रहने के लिए", welcomeOf: "वर्षगांठ में आपका स्वागत है" },
  },
  bridal_shower: {
    en: { kicker: "A bridal shower for", title: "Bridal brunch", story: "About the bride", schedule: "The morning", tag: "BridalBrunch", thanksBody: "for showering the bride with so much love", welcomeOf: "Welcome to the bridal shower of" },
    ru: { kicker: "Девичник в честь", title: "Девичник-бранч", story: "О невесте", schedule: "Программа", tag: "Девичник", thanksBody: "за любовь и тёплые слова невесте", welcomeOf: "Добро пожаловать на девичник" },
    hi: { kicker: "दुल्हन के लिए", title: "ब्राइडल ब्रंच", story: "दुल्हन के बारे में", schedule: "कार्यक्रम", tag: "BridalBrunch", thanksBody: "दुल्हन पर इतना प्यार बरसाने के लिए", welcomeOf: "स्वागत है" },
  },
};
const isEu = (o: string): o is EuOcc => o === "wedding" || o === "engagement" || o === "anniversary" || o === "bridal_shower";

const MILESTONES: Record<number, [string, string]> = {
  1: ["The Paper Anniversary", "Ситцевая свадьба"], 5: ["The Wooden Anniversary", "Деревянная свадьба"], 10: ["The Tin Anniversary", "Оловянная свадьба"],
  15: ["The Crystal Anniversary", "Хрустальная свадьба"], 20: ["The China Anniversary", "Фарфоровая свадьба"], 25: ["The Silver Anniversary", "Серебряная свадьба"],
  30: ["The Pearl Anniversary", "Жемчужная свадьба"], 35: ["The Coral Anniversary", "Коралловая свадьба"], 40: ["The Ruby Anniversary", "Рубиновая свадьба"],
  45: ["The Sapphire Anniversary", "Сапфировая свадьба"], 50: ["The Golden Anniversary", "Золотая свадьба"], 60: ["The Diamond Anniversary", "Бриллиантовая свадьба"],
};

/** Every word a European suite needs, for this profile's occasion and language. */
export function eu(p: Profile) {
  const lang = langOf(p);
  const o = occasionOf(p);
  const occ = OCC[isEu(o) ? o : "wedding"][lang];
  const m = o === "anniversary" && p.age ? MILESTONES[p.age] : undefined;
  const kicker = m && lang !== "hi" ? m[lang === "ru" ? 1 : 0] : occ.kicker;
  // The line set under a name: a shower honours "the bride-to-be" (occasionLine reads "a bridal shower for", a lead-in).
  const line = o === "bridal_shower" ? { en: "the bride-to-be", ru: "будущая невеста", hi: "होने वाली दुल्हन" }[lang] : occasionLine(p);
  return { ...BASE[lang], ...occ, kicker, lang, occ: o, line, invite: p.inviteLine || occasionInvite(p) };
}
export type EuWords = ReturnType<typeof eu>;

/** Names as one line ("Anya & Rohan" or "Sofia") and their parts. */
export function names(p: Profile) {
  const [a, b] = nameParts(p);
  return { a, b, both: b ? `${a} & ${b}` : a, initials: b ? `${a[0] ?? ""}${b[0] ?? ""}` : (a[0] ?? "") };
}

const MENU: Record<Lang, { title: string; detail?: string }[]> = {
  en: [{ title: "To begin", detail: "Burrata, heirloom tomatoes & basil · Oysters on ice" }, { title: "The main course", detail: "Sea bass, lemon butter & samphire · Slow-roast lamb" }, { title: "Something sweet", detail: "The cake · Lemon tart · Champagne sorbet" }],
  ru: [{ title: "Закуски", detail: "Буррата с томатами и базиликом · Устрицы" }, { title: "Горячее", detail: "Сибас с лимонным маслом · Томлёная баранина" }, { title: "Десерт", detail: "Торт · Лимонный тарт · Сорбет из шампанского" }],
  hi: [{ title: "शुरुआत", detail: "ताज़ा सलाद · पनीर टिक्का" }, { title: "मुख्य भोजन", detail: "केसर पुलाव · मछली करी" }, { title: "मिठाई", detail: "केक · रसमलाई" }],
};
const PROGRAM: Record<EuOcc, Record<Lang, { title: string; detail?: string }[]>> = {
  wedding: {
    en: [{ title: "Ceremony", detail: "Please be seated by half past" }, { title: "Vows & rings", detail: "Words we wrote for each other" }, { title: "Aperitivo", detail: "Champagne in the garden" }, { title: "Dinner & dancing", detail: "Until the last song" }],
    ru: [{ title: "Церемония", detail: "Просим занять места заранее" }, { title: "Клятвы и кольца", detail: "Слова, которые мы написали друг другу" }, { title: "Фуршет", detail: "Шампанское в саду" }, { title: "Ужин и танцы", detail: "До последней песни" }],
    hi: [{ title: "समारोह", detail: "कृपया समय पर पधारें" }, { title: "वचन और अंगूठियाँ", detail: "एक-दूसरे के लिए लिखे शब्द" }, { title: "स्वागत", detail: "बगीचे में" }, { title: "भोज और नृत्य", detail: "आख़िरी गीत तक" }],
  },
  engagement: {
    en: [{ title: "Welcome drinks", detail: "As the sun goes down" }, { title: "A toast to us", detail: "Raise a glass" }, { title: "Dinner", detail: "A long table and good friends" }, { title: "Dancing", detail: "Bring your best moves" }],
    ru: [{ title: "Приветственные напитки", detail: "На закате" }, { title: "Тост за нас", detail: "Поднимем бокалы" }, { title: "Ужин", detail: "Длинный стол и друзья" }, { title: "Танцы", detail: "До утра" }],
    hi: [{ title: "स्वागत पेय", detail: "ढलते सूरज के साथ" }, { title: "हमारे लिए जाम", detail: "" }, { title: "रात्रिभोज", detail: "" }, { title: "नृत्य", detail: "" }],
  },
  anniversary: {
    en: [{ title: "Welcome toast", detail: "Champagne beneath the chandeliers" }, { title: "Renewal of vows", detail: "The same promise, all these years later" }, { title: "Dinner", detail: "Stories, speeches and a long table" }, { title: "The first dance — again", detail: "A waltz, of course" }],
    ru: [{ title: "Приветственный тост", detail: "Шампанское под люстрами" }, { title: "Обновление клятв", detail: "То же обещание — спустя годы" }, { title: "Ужин", detail: "Истории, тосты и длинный стол" }, { title: "Первый танец — снова", detail: "Конечно, вальс" }],
    hi: [{ title: "स्वागत", detail: "" }, { title: "वचनों का नवीनीकरण", detail: "वही वादा, इतने वर्षों बाद" }, { title: "रात्रिभोज", detail: "" }, { title: "पहला नृत्य — फिर से", detail: "" }],
  },
  bridal_shower: {
    en: [{ title: "Mimosas", detail: "Fresh orange & something sparkling" }, { title: "Brunch", detail: "A long table under the lemon trees" }, { title: "Advice for the bride", detail: "Words of wisdom, written on a card" }, { title: "Gifts & games", detail: "Bring your best guesses" }],
    ru: [{ title: "Мимозы", detail: "Апельсиновый сок и игристое" }, { title: "Бранч", detail: "Длинный стол под лимонами" }, { title: "Советы невесте", detail: "Мудрые слова на открытке" }, { title: "Подарки и игры", detail: "Готовьте догадки" }],
    hi: [{ title: "स्वागत पेय", detail: "" }, { title: "ब्रंच", detail: "" }, { title: "दुल्हन को सलाह", detail: "" }, { title: "उपहार और खेल", detail: "" }],
  },
};

/** What each paper / social piece says; design.texts overrides. `*Path` = where <E> writes. */
export function euText(kind: Kind, d: Design, p: Profile) {
  const W = eu(p);
  const n = names(p);
  const o = isEu(W.occ) ? W.occ : "wedding";
  const ev = p.events?.[d.eventIndex ?? 0];
  const items = d.items?.length ? d.items : kind === "menu" ? MENU[W.lang] : kind === "program" ? PROGRAM[o][W.lang] : [];
  const first = (s: string) => s.split(" ")[0];
  const and = W.lang === "ru" ? "И" : "And";
  const raw = o === "wedding" && n.b ? `${first(n.a)}${W.tag}${first(n.b)}` : n.b ? `${first(n.a)}${and}${first(n.b)}${W.tag === "И" ? "" : W.tag}` : `${first(n.a)}${W.tag}`;
  const tag = `#${raw.replace(/[^\p{L}\p{N}]/gu, "")}`;
  const base = {
    name: n.both, a: n.a, b: n.b, initials: n.initials,
    eyebrow: "", headline: "", line: W.line, lead: "", body: "", footer: "", footerPath: "texts.footer",
    date: fmt(p), iso: p.date, time: firstTime(p), where: where(p), wherePath: p.venue ? "profile.venue" : "profile.city", city: p.city ?? "", venue: p.venue ?? "",
    items: kind === "menu" || kind === "program" ? items : [], number: undefined as number | undefined, hashtag: "", showName: true,
  };
  const c = (() => {
    switch (kind) {
      case "invite": return { ...base, eyebrow: W.kicker, lead: W.invite, footer: p.blessing ?? "", footerPath: "profile.blessing" };
      case "save": return { ...base, eyebrow: W.save, lead: d.texts?.body ?? W.formal, where: p.city || where(p), wherePath: p.city ? "profile.city" : "profile.venue" };
      case "event": return { ...base, eyebrow: ev?.name ?? W.title, date: fmt(p, ev?.date), time: ev?.time ?? "", where: ev?.venue || where(p) };
      case "story": return { ...base, eyebrow: W.kicker, lead: W.invite, footer: p.blessing ?? "", footerPath: "profile.blessing" };
      case "post": return { ...base, eyebrow: W.save };
      case "welcome": return { ...base, eyebrow: W.welcomeOf, date: "", time: "" };
      case "program": return { ...base, headline: W.program, showName: false, date: "", time: "", where: "" };
      case "menu": return { ...base, headline: W.menu, showName: false, date: "", time: "", where: "" };
      case "table": return { ...base, headline: W.table, showName: false, number: d.number ?? 1, date: "", time: "", where: "" };
      case "hashtag": return { ...base, hashtag: tag, body: W.share, showName: false, date: "", time: "", where: "" };
      case "thankyou": return { ...base, headline: W.thanks, body: W.thanksBody, showName: false, date: "", time: "", where: "" };
      case "greeting": return { ...base, headline: W.with, body: p.story ?? "", footer: p.blessing ?? "", footerPath: "profile.blessing", date: "", time: "", where: "", line: "" };
      default: return base;
    }
  })();
  const x = d.texts ?? {};
  return {
    ...c,
    eyebrow: x.eyebrow ?? c.eyebrow,
    headline: x.headline ?? c.headline,
    body: x.body ?? c.body,
    footer: x.footer ?? c.footer,
    footerPath: x.footer !== undefined ? "texts.footer" : c.footerPath,
    hashtag: x.hashtag ?? c.hashtag,
  };
}
export type EuText = ReturnType<typeof euText>;
