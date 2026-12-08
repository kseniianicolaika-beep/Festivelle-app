import type { Profile, WeddingEvent } from "@/lib/profile";
import { formatDate } from "@/lib/profile";
import { OCCASIONS, nameParts, occasionInvite, occasionLine, occasionOf, isPair } from "@/lib/occasions";
import { t as i18n } from "@/lib/i18n";
import { KINDS, type Design, type Kind } from "@/lib/templates";
import { INVOCATIONS } from "@/lib/motifs";
import { bizLine, agendaOf } from "../../business/_shared/words";
import { lineOf } from "../../celebrate/_shared/words";

// Words + content resolution for the world and destinations groups. One model serves every occasion family:
// weddings/engagements (two names, invocation), business (event name, agenda, registration), kids and grown-up
// parties. design.texts always wins; `path` is where <E> writes.

export type Lang = "en" | "ru" | "hi";
export type Fam = "wedding" | "biz" | "kids" | "party";
export const langOf = (p: Profile): Lang => (p.language === "ru" || p.language === "hi" ? p.language : "en");
export const famOf = (p: Profile): Fam => {
  const o = occasionOf(p);
  if (o === "wedding" || o === "engagement") return "wedding";
  if (OCCASIONS[o].group === "business") return "biz";
  return o === "kids" ? "kids" : "party";
};

type Labels = {
  invited: string; save: string; welcome: string; join: string; program: string; menu: string; table: string; share: string;
  thanks: string; thanksBody: string; greet: string; party: string; story: string; schedule: string; details: string;
  when: string; where: string; time: string; venue: string; gallery: string; rsvp: string; rsvpLead: string; info: string;
  directions: string; calendar: string; days: string; see: string;
};
const BASE: Record<Lang, Labels> = {
  en: { invited: "You're invited", save: "Save the date", welcome: "Welcome", join: "Join us for", program: "The evening", menu: "Menu", table: "Table", share: "Share your moments", thanks: "Thank you", thanksBody: "for making it an evening to remember", greet: "Happy birthday", party: "The party", story: "A few words", schedule: "The evening", details: "The details", when: "When", where: "Where", time: "Time", venue: "The venue", gallery: "Moments", rsvp: "Kindly reply", rsvpLead: "Let us know you're coming", info: "Good to know", directions: "Get directions", calendar: "Add to calendar", days: "days to go", see: "See you there" },
  ru: { invited: "Приглашаем вас", save: "Сохраните дату", welcome: "Добро пожаловать", join: "Ждём вас на", program: "Программа вечера", menu: "Меню", table: "Стол", share: "Делитесь снимками", thanks: "Спасибо", thanksBody: "что сделали этот вечер незабываемым", greet: "С днём рождения", party: "Праздник", story: "Пару слов", schedule: "Программа", details: "Подробности", when: "Когда", where: "Где", time: "Время", venue: "Место", gallery: "Мгновения", rsvp: "Пожалуйста, ответьте", rsvpLead: "Дайте знать, что придёте", info: "Важно знать", directions: "Как добраться", calendar: "В календарь", days: "дней осталось", see: "До встречи" },
  hi: { invited: "आप आमंत्रित हैं", save: "तिथि सुरक्षित करें", welcome: "स्वागत है", join: "आमंत्रण", program: "कार्यक्रम", menu: "भोजन", table: "मेज़", share: "अपनी तस्वीरें साझा करें", thanks: "धन्यवाद", thanksBody: "इस शाम को यादगार बनाने के लिए", greet: "जन्मदिन मुबारक", party: "उत्सव", story: "कुछ शब्द", schedule: "कार्यक्रम", details: "विवरण", when: "कब", where: "कहाँ", time: "समय", venue: "स्थान", gallery: "झलकियाँ", rsvp: "कृपया उत्तर दें", rsvpLead: "बताइए कि आप आ रहे हैं", info: "ज़रूरी जानकारी", directions: "रास्ता देखें", calendar: "कैलेंडर में जोड़ें", days: "दिन शेष", see: "ज़रूर आइए" },
};
const FAM: Record<Fam, Partial<Record<Lang, Partial<Labels>>>> = {
  wedding: {
    en: { program: "Order of the day", thanksBody: "for celebrating the beginning of our forever with us", greet: "With love", party: "Celebration", story: "Our story", schedule: "The celebrations", welcome: "Welcome to our wedding", rsvpLead: "We would love to celebrate with you" },
    ru: { program: "Программа дня", thanksBody: "что были с нами в самый счастливый день", greet: "С любовью", party: "Торжество", story: "Наша история", schedule: "Программа торжества", welcome: "Добро пожаловать на свадьбу", rsvpLead: "Будем счастливы видеть вас" },
    hi: { program: "कार्यक्रम", thanksBody: "हमारे जीवन के इस नए अध्याय में साथ होने के लिए", greet: "स्नेह सहित", party: "समारोह", story: "हमारी कहानी", schedule: "समारोह", welcome: "विवाह में आपका स्वागत है" },
  },
  biz: {
    en: { program: "Agenda", thanksBody: "for being part of it — see you at the next one", greet: "Thank you", party: "The programme", story: "About", schedule: "Agenda", rsvp: "Registration", rsvpLead: "Reserve your place", time: "Doors", gallery: "Highlights" },
    ru: { program: "Программа", thanksBody: "что были с нами — до встречи на следующем событии", greet: "Спасибо", party: "Программа", story: "О событии", schedule: "Программа", rsvp: "Регистрация", rsvpLead: "Забронируйте место", time: "Начало", gallery: "Лучшие моменты" },
    hi: { program: "कार्यसूची", greet: "धन्यवाद", story: "परिचय", schedule: "कार्यसूची", rsvp: "पंजीकरण", rsvpLead: "अपनी जगह सुरक्षित करें" },
  },
  kids: {
    en: { invited: "You're invited!", program: "The party plan", menu: "Party treats", thanks: "Thank you for coming!", thanksBody: "You made the party extra special", story: "All about me", schedule: "The party plan", rsvp: "Will you come?", rsvpLead: "Tell us you're coming — we'll save you a slice of cake", gallery: "Snapshots", directions: "Show me the way", days: "sleeps to go", see: "See you there!" },
    ru: { invited: "Приглашаем!", program: "Программа праздника", menu: "Угощения", thanks: "Спасибо, что пришли!", thanksBody: "С вами праздник стал волшебным", story: "Обо мне", schedule: "Программа праздника", rsvp: "Придёшь?", rsvpLead: "Ответь нам — и мы оставим тебе кусочек торта", days: "дней до праздника", see: "Ждём тебя!" },
    hi: { invited: "आप आमंत्रित हैं!", menu: "पार्टी के पकवान", thanks: "आने के लिए धन्यवाद!", rsvp: "क्या आप आएँगे?" },
  },
  party: {},
};
export const labels = (p: Profile): Labels => {
  const l = langOf(p);
  return { ...BASE[l], ...(FAM[famOf(p)][l] ?? {}) };
};

export const fmt = (p: Profile, iso?: string) => formatDate(iso ?? p.date, p.language);
export const media = (k: string) => `/api/media?key=${encodeURIComponent(k)}`;
export const mapHref = (p: Profile) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([p.venue, p.city].filter(Boolean).join(", "))}`;

/** Split date pieces (UTC, so server and client agree). */
export function dateParts(p: Profile, iso?: string) {
  const s = iso ?? p.date;
  if (!s) return null;
  const d = new Date(s + "T12:00:00Z");
  if (Number.isNaN(d.getTime())) return null;
  const l = langOf(p);
  const loc = l === "ru" ? "ru-RU" : l === "hi" ? "hi-IN" : "en-GB";
  const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString(loc, { timeZone: "UTC", ...o });
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  return {
    day: d.getUTCDate(), dd, mm, year: d.getUTCFullYear(), yy: String(d.getUTCFullYear()).slice(2),
    month: l === "ru" ? f({ day: "numeric", month: "long" }).replace(/^\d+\s*/, "") : f({ month: "long" }),
    monthShort: f({ month: "short" }).replace(".", ""),
    dayMonth: f({ day: "numeric", month: "long" }),
    weekday: f({ weekday: "long" }),
    full: formatDate(s, p.language),
  };
}
export type DateParts = NonNullable<ReturnType<typeof dateParts>>;

/** The line under the names, per family. */
export function lineFor(p: Profile) {
  const f = famOf(p);
  if (f === "biz") return bizLine(p);
  if (f === "party" && occasionOf(p) === "birthday") return lineOf(p);
  return occasionLine(p);
}

const MENUS: Record<Fam, Record<Lang, { title: string; detail?: string }[]>> = {
  wedding: {
    en: [{ title: "To begin", detail: "Chaat on silver · Prawn balchão · Burrata & fig" }, { title: "The feast", detail: "Slow-cooked dal · Saffron biryani · Coastal fish curry" }, { title: "Sweet things", detail: "Wedding cake · Kulfi · Rose & pistachio" }],
    ru: [{ title: "Закуски", detail: "Тартар · Буррата с инжиром · Креветки" }, { title: "Горячее", detail: "Шафрановый бирьяни · Рыба на углях" }, { title: "Десерт", detail: "Свадебный торт · Кулфи · Фисташки и роза" }],
    hi: [{ title: "शुरुआत", detail: "चाट · पनीर टिक्का" }, { title: "मुख्य भोजन", detail: "दाल · केसर बिरयानी · मछली करी" }, { title: "मिठाई", detail: "केक · कुल्फ़ी · गुलाब जामुन" }],
  },
  biz: {
    en: [{ title: "Canapés", detail: "Smoked salmon blini · Burrata crostini · Tempura greens" }, { title: "Bowl food", detail: "Coastal curry · Saffron pulao · Charred greens" }, { title: "Bar", detail: "Signature sours · Sparkling wine · Cold-pressed juices" }],
    ru: [{ title: "Канапе", detail: "Блины с лососем · Брускетта с бурратой" }, { title: "Горячее", detail: "Карри · Шафрановый плов" }, { title: "Бар", detail: "Игристое · Коктейли · Соки" }],
    hi: [{ title: "स्टार्टर", detail: "पनीर टिक्का · झींगा" }, { title: "मुख्य भोजन", detail: "करी · केसर पुलाव" }, { title: "पेय", detail: "मॉकटेल · जूस" }],
  },
  kids: {
    en: [{ title: "Mini pizzas", detail: "and rainbow sandwiches" }, { title: "Fruit wands", detail: "strawberry · melon · grape" }, { title: "The birthday cake", detail: "with candles and a wish" }, { title: "Pink lemonade", detail: "fizzy and very cold" }],
    ru: [{ title: "Мини-пицца", detail: "и радужные сэндвичи" }, { title: "Фруктовые шпажки", detail: "клубника · дыня · виноград" }, { title: "Праздничный торт", detail: "со свечами и желанием" }, { title: "Лимонад", detail: "розовый и с пузырьками" }],
    hi: [{ title: "मिनी पिज़्ज़ा", detail: "और सैंडविच" }, { title: "फलों की सीख", detail: "आम · अंगूर" }, { title: "जन्मदिन का केक", detail: "मोमबत्तियों के साथ" }],
  },
  party: {
    en: [{ title: "To begin", detail: "Oysters · Burrata & heirloom tomato · Gougères" }, { title: "The main affair", detail: "Slow-roast lamb · Line-caught fish · Saffron risotto" }, { title: "Something sweet", detail: "The cake · Champagne sorbet · Petits fours" }],
    ru: [{ title: "Закуски", detail: "Устрицы · Буррата · Тартар из лосося" }, { title: "Горячее", detail: "Утка с вишней · Рыба на углях" }, { title: "Десерт", detail: "Праздничный торт · Сорбет из шампанского" }],
    hi: [{ title: "शुरुआत", detail: "पनीर टिक्का · चाट" }, { title: "मुख्य भोजन", detail: "दाल मखनी · बिरयानी" }, { title: "मिठाई", detail: "केक · रसमलाई" }],
  },
};
const PLAN: Record<Exclude<Fam, "biz">, Record<Lang, { title: string; detail?: string }[]>> = {
  wedding: {
    en: [{ title: "Welcome drinks", detail: "5:00 pm" }, { title: "The ceremony", detail: "6:00 pm" }, { title: "Dinner & toasts", detail: "8:00 pm" }, { title: "Dancing", detail: "10:00 pm" }],
    ru: [{ title: "Сбор гостей", detail: "17:00" }, { title: "Церемония", detail: "18:00" }, { title: "Ужин и тосты", detail: "20:00" }, { title: "Танцы", detail: "22:00" }],
    hi: [{ title: "स्वागत", detail: "5:00" }, { title: "विवाह", detail: "6:00" }, { title: "भोज", detail: "8:00" }, { title: "संगीत", detail: "10:00" }],
  },
  kids: {
    en: [{ title: "Arrivals & games", detail: "3:00 pm" }, { title: "The big adventure", detail: "3:45 pm" }, { title: "Cake & candles", detail: "4:30 pm" }, { title: "Party bags", detail: "5:30 pm" }],
    ru: [{ title: "Сбор и игры", detail: "15:00" }, { title: "Большое приключение", detail: "15:45" }, { title: "Торт и свечи", detail: "16:30" }, { title: "Подарки гостям", detail: "17:30" }],
    hi: [{ title: "आगमन और खेल", detail: "3:00" }, { title: "बड़ा रोमांच", detail: "3:45" }, { title: "केक", detail: "4:30" }],
  },
  party: {
    en: [{ title: "Arrivals & drinks", detail: "7:00 pm" }, { title: "Dinner", detail: "8:00 pm" }, { title: "Toasts", detail: "9:30 pm" }, { title: "Music & dancing", detail: "10:00 pm" }],
    ru: [{ title: "Сбор гостей", detail: "19:00" }, { title: "Ужин", detail: "20:00" }, { title: "Тосты", detail: "21:30" }, { title: "Музыка и танцы", detail: "22:00" }],
    hi: [{ title: "आगमन", detail: "7:00" }, { title: "रात्रिभोज", detail: "8:00" }, { title: "संगीत", detail: "10:00" }],
  },
};

/** Programme rows for the website: the celebration's own events, or sensible defaults per family. */
export function scheduleOf(p: Profile): { title: string; when: string; where?: string; time?: string }[] {
  const f = famOf(p);
  if (p.events?.length) return (p.events as WeddingEvent[]).map((e) => ({ title: e.name, time: e.time ?? "", when: [e.date && e.date !== p.date ? formatDate(e.date, p.language) : "", e.time].filter(Boolean).join(" · "), where: e.venue && e.venue !== p.venue ? e.venue : undefined }));
  if (f === "biz") return agendaOf(p).map((a) => ({ title: a.title, when: a.detail, time: a.detail }));
  return PLAN[f][langOf(p)].map((a) => ({ title: a.title, when: a.detail ?? "", time: a.detail }));
}

/** The invocation a couple chose (never shown by default). */
export const invocationOf = (d?: Design) => (d?.invocation ? INVOCATIONS[d.invocation] : null);

// ── card content ──
export type Line = { text: string; path?: string };
export type CardText = {
  mode: "names" | "list" | "number" | "hashtag" | "thanks" | "greeting";
  eyebrow?: Line; name: Line; name2?: Line; line?: Line; lead?: Line; headline?: Line; body?: Line; footer?: Line; hashtag?: Line;
  date?: string; time?: string; where?: Line; city?: string; items: { title: string; detail?: string }[]; number?: number;
  invocation?: string; fam: Fam;
};

export function cardText(kind: Kind, d: Design, p: Profile): CardText {
  const fam = famOf(p);
  const L = labels(p);
  const x = d.texts ?? {};
  const [a, b] = nameParts(p);
  const pair = fam === "wedding" && isPair(p);
  const name: Line = { text: a, path: "profile.partner1" };
  const name2: Line | undefined = pair ? { text: b, path: "profile.partner2" } : undefined;
  const where: Line | undefined = p.venue || p.city ? { text: p.venue || p.city || "", path: p.venue ? "profile.venue" : "profile.city" } : undefined;
  const ev = p.events?.[d.eventIndex ?? 0];
  const T = (k: "eyebrow" | "headline" | "body" | "footer" | "hashtag", fallback?: string): Line | undefined => ((x[k] ?? fallback) ? { text: (x[k] ?? fallback)!, path: `texts.${k}` } : undefined);
  const inv = fam === "wedding" ? invocationOf(d)?.text : undefined;
  const base: CardText = { fam, mode: "names", name, name2, items: [], date: fmt(p), time: p.events?.find((e) => e.time)?.time, where, city: p.venue ? p.city : undefined, line: { text: lineFor(p) }, invocation: inv };
  const blessing = x.footer !== undefined ? T("footer") : p.blessing ? { text: p.blessing, path: "profile.blessing" } : undefined;
  const lead = { text: p.inviteLine || (fam === "wedding" && occasionOf(p) === "wedding" ? i18n(p.language).invite : occasionInvite(p)), path: "profile.inviteLine" };
  const items = (fallback: { title: string; detail?: string }[]) => (d.items?.length ? d.items : fallback);
  switch (kind) {
    case "invite": return { ...base, eyebrow: T("eyebrow", L.invited), lead, footer: blessing };
    case "save": return { ...base, eyebrow: T("eyebrow", L.save), where: p.city ? { text: p.city, path: "profile.city" } : where, city: undefined, footer: T("footer") };
    case "event": return { ...base, eyebrow: T("eyebrow", L.join), headline: T("headline", ev?.name ?? L.party), date: fmt(p, ev?.date), time: ev?.time, where: ev?.venue ? { text: ev.venue } : where };
    case "story": return { ...base, eyebrow: T("eyebrow", fam === "wedding" ? L.save : L.invited), lead: fam === "wedding" ? undefined : lead, footer: blessing ?? T("footer", L.see) };
    case "post": return { ...base, eyebrow: T("eyebrow", L.save) };
    case "welcome": return { ...base, eyebrow: T("eyebrow", L.welcome), time: undefined };
    case "program": return { ...base, mode: "list", headline: T("headline", L.program), items: items(scheduleOf(p).map((s) => ({ title: s.title, detail: s.time || s.when }))) };
    case "menu": return { ...base, mode: "list", headline: T("headline", L.menu), items: items(MENUS[fam][langOf(p)]) };
    case "table": return { ...base, mode: "number", headline: T("headline", L.table), number: d.number ?? 1 };
    case "hashtag": {
      const first = (s: string) => s.split(/\s+/)[0].replace(/[^\p{L}\p{N}]/gu, "");
      const tag = fam === "wedding" ? `#${first(a)}${langOf(p) === "ru" ? "И" : "Weds"}${first(b || "Forever")}` : fam === "biz" ? `#${a.replace(/[^\p{L}\p{N}]/gu, "")}${p.date ? p.date.slice(2, 4) : ""}` : `#${first(a)}${p.age ?? ""}`;
      return { ...base, mode: "hashtag", hashtag: { text: x.hashtag ?? tag, path: "texts.hashtag" }, body: T("body", L.share) };
    }
    case "thankyou": return { ...base, mode: "thanks", headline: { text: x.headline ?? L.thanks, path: "texts.headline" }, body: { text: x.body ?? L.thanksBody, path: "texts.body" } };
    case "greeting": return { ...base, mode: "greeting", headline: T("headline", L.greet), body: p.story ? { text: p.story, path: "profile.story" } : undefined, footer: p.blessing ? { text: p.blessing, path: "profile.blessing" } : undefined };
    default: return base;
  }
}

export const ratioOf = (k: Kind) => {
  const r = KINDS[k]?.ratio ?? "5/7";
  return r === "web" ? "5/7" : r;
};
export const ratioNum = (k: Kind) => {
  const [w, h] = ratioOf(k).split("/").map(Number);
  return w / h;
};
/** Shape bucket: tall (story/menu), wide (thank-you), square (post/table/hashtag-ish), portrait (rest). */
export const shapeOf = (k: Kind): "tall" | "wide" | "square" | "portrait" => {
  const r = ratioNum(k);
  return r < 0.6 ? "tall" : r > 1.2 ? "wide" : r > 0.78 ? "square" : "portrait";
};
/** Scale factor so long names (Александра, Rudraksh-Aarav) never overflow. */
export const fit = (s: string, at = 7, min = 0.42) => {
  const longest = Math.max(1, ...s.split(/\s+/).map((w) => [...w].length));
  return longest <= at ? 1 : Math.max(min, Math.pow(at / longest, 0.85));
};
/** Seeded PRNG so procedural art is identical on server and client. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
/** Round SVG coordinates so server and client trig agree byte-for-byte. */
export const r2 = (n: number) => Math.round(n * 100) / 100;
