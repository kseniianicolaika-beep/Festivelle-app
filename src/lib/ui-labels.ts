// Russian names for the studio's catalogue labels (piece kinds, layouts, sections, occasions, motifs, design worlds).
// The source of truth stays in templates.ts / occasions.ts / motifs.ts / themes.ts (English); these maps only change
// what the studio UI shows when its language is Russian (lib/ui-lang.ts). Client- and server-safe.
import { KINDS, PAPER_LAYOUTS, SECTIONS, SITE_LAYOUTS, type Kind, type SectionId } from "./templates";
import { OCCASIONS, type OccasionId } from "./occasions";
import { MOTIFS, INVOCATIONS } from "./motifs";
import { THEMES } from "./themes";
import { pathLabel as pathLabelEn } from "./editor-options";

type Lang = "en" | "ru";

const KIND_RU: Record<Kind, { name: string; blurb: string }> = {
  website: { name: "Сайт события", blurb: "Ваша история, программа, дорога и ответы гостей" },
  invite: { name: "Приглашение", blurb: "Главное приглашение" },
  save: { name: "Save the date", blurb: "Сообщите дату заранее" },
  event: { name: "Карточка события", blurb: "Хальди, мехенди, сангит, ЗАГС, банкет…" },
  story: { name: "Сторис / статус", blurb: "Сторис в Instagram и статус в WhatsApp" },
  post: { name: "Квадратный пост", blurb: "Анонс для Instagram и Telegram" },
  welcome: { name: "Приветственный стенд", blurb: "Большая табличка у входа" },
  program: { name: "Программа церемонии", blurb: "Обряды — понятно для гостей" },
  menu: { name: "Меню", blurb: "Меню ужина или банкета" },
  table: { name: "Номер стола", blurb: "Карточки с номерами столов" },
  hashtag: { name: "Табличка с хэштегом", blurb: "Пусть гости делятся фотографиями" },
  thankyou: { name: "Открытка-благодарность", blurb: "Спасибо — уже после праздника" },
  greeting: { name: "Открытка", blurb: "Тёплая открытка — скачать или отправить" },
};

const GROUP_RU: Record<string, string> = { Stationery: "Полиграфия", Online: "Онлайн", Social: "Соцсети", Greetings: "Открытки", "On the day": "В день праздника", After: "После" };

const SECTION_RU: Record<SectionId, string> = {
  invitation: "Текст приглашения", story: "Наша история", details: "Детали события", schedule: "Программа",
  venue: "Место и как добраться", gallery: "Фотогалерея", rsvp: "Ответ гостей (RSVP)", info: "Дополнительная информация",
};

const PAPER_RU: Record<keyof typeof PAPER_LAYOUTS, string> = {
  classic: "Классическая рамка", arch: "Дворцовая арка", editorial: "Журнальный", monogram: "Венок с монограммой",
  botanical: "Ботаническая кайма", photo: "Фотография", deco: "Ар-деко", jharokha: "Окно-джарокха", lace: "Русское кружево",
  polaroid: "Альбом полароидов", confetti: "Конфетти", watercolour: "Акварель", split: "Фото пополам",
  fullbleed: "Фото во весь лист", letterpress: "Высокая печать",
};
const SITE_RU: Record<keyof typeof SITE_LAYOUTS, string> = {
  romance: "Романтика", editorial: "Журнальный", arch: "Дворцовая арка", cinematic: "Кино", magazine: "Журнал",
  letter: "Любовное письмо", timeline: "История по годам", gallery: "Сначала фото", deco: "Ар-деко", playful: "Игривый",
};

const OCCASION_RU: Record<OccasionId, string> = {
  wedding: "Свадьба", engagement: "Помолвка", anniversary: "Годовщина", birthday: "День рождения", kids: "Детский праздник",
  baby_shower: "Бэби-шауэр", bridal_shower: "Девичник", rehearsal_dinner: "Ужин накануне свадьбы", gender_reveal: "Гендер-пати",
  baptism: "Крестины", corporate_party: "Корпоратив", conference: "Конференция", product_launch: "Презентация продукта",
  networking: "Нетворкинг", holiday: "Праздничная вечеринка", dinner_party: "Званый ужин", housewarming: "Новоселье",
  special: "Особый повод", greeting: "Цифровая открытка",
};

const MOTIF_RU: Record<string, string> = {
  palms: "Пальмы Гоа", azulejo: "Плитка азулежу", arch: "Могольская арка", birch: "Серебристая берёза", jasmine: "Жасмин (могра)",
  marigold: "Гирлянда бархатцев", lattice: "Решётка джали", stars: "Звёздный свет", paisley: "Пейсли (огурец)", lotus: "Лотос",
  rings: "Сплетённые кольца", doves: "Голуби и олива", khokhloma: "Хохломские ягоды", mandala: "Мандала", balloons: "Воздушные шары",
  cake: "Ярусный торт", moon: "Луна и облака", champagne: "Бокалы шампанского", ribbon: "Шёлковая лента", rattle: "Погремушка и звёзды",
  confetti: "Конфетти", fan: "Веер ар-деко", henna: "Узор хной", snowflake: "Снежинки", diya: "Лампады дия", crescent: "Полумесяц и звезда",
  sun: "Народное солнце", eucalyptus: "Веточка эвкалипта", shell: "Ракушка и волна",
};

const INVOCATION_RU: Record<string, string> = { ganesh: "Шри Ганеша", om: "Ом", ikonkar: "Ик Онкар", bismillah: "Бисмиллях", cross: "Крест", orthodox: "Православный крест" };

const THEME_RU: Record<string, [string, string]> = {
  "konkan-sunset": ["Закат Конкана", "Босиком по пляжу в золотой час"],
  azulejo: ["Азулежу", "Португальские виллы и расписная плитка старого Гоа"],
  rajwada: ["Раджвада", "Царское наследие, бархатцы и арки в свечах"],
  "belaya-noch": ["Белая ночь", "Белые ночи — берёзы, слоновая кость и петербургский свет"],
  mogra: ["Могра", "Тихий современный минимализм цвета жасмина"],
  gulmohar: ["Гульмохар", "Утро хальди — бархатцы, куркума и цвет огненного дерева"],
  noor: ["Нур", "Изумруд и золото — свет фонарей для никаха или большого вечера"],
  "sangeet-night": ["Ночь сангита", "Полночная синева, звёзды и танцы до рассвета"],
  "rose-quartz": ["Розовый кварц", "Нежный шёлк, кольцо с бриллиантом и тишина после «да»"],
  "champagne-noir": ["Шампань нуар", "Блэк-тай, свечи и пирамида бокалов"],
  "confetti-garden": ["Сад конфетти", "Солнечные лужайки, флажки и шары всех цветов"],
  "cloud-nursery": ["Облачная детская", "Нежно-голубой, мягкие облака и сонный месяц"],
  pearl: ["Жемчуг", "Слоновая кость, перламутр и тихая грация долгих лет"],
  ruby: ["Рубин", "Глубокий кларет, бархат и сорок лет преданности"],
  "deco-onyx": ["Ар-деко оникс", "Золото Гэтсби на ониксе — веера, шевроны и тост эпохи джаза"],
  terracotta: ["Терракота", "Прогретая солнцем глина, пампасная трава и длинный стол под деревьями"],
  sage: ["Шалфейный сад", "Эвкалипт, лён и мягкий утренний свет"],
  gzhel: ["Гжель", "Кобальтовые мазки на белом фарфоре — русская народная элегантность"],
  "lace-ivory": ["Вологодское кружево", "Русское кружево ручной работы, шёлк цвета слоновой кости и колокольный звон"],
  mehendi: ["Мехенди", "Зелень хны, лепестки роз и день, полный музыки"],
  diwali: ["Дивали", "Баклажановая ночь, тысяча лампад и золото"],
  "pine-frost": ["Хвоя и иней", "Ель, иней и свечи — Рождество и Новый год"],
  maslenitsa: ["Масленица", "Золотые блины, красные ленты и весеннее солнце"],
  lagoon: ["Лагуна", "Бирюзовая вода, ракушки и песок под ногами"],
  "lilac-dusk": ["Сиреневые сумерки", "Глициния, сумерки и серебро"],
  "love-letter": ["Любовное письмо", "Хлопковая бумага, шёлковая лента и почерк, который чувствуешь"],
};

const PATH_RU: Record<string, string> = {
  "profile.partner1": "первое имя", "profile.partner2": "второе имя", "profile.venue": "место", "profile.city": "город",
  "profile.story": "историю", "profile.inviteLine": "текст приглашения", "profile.blessing": "заключительную строку", "profile.tradition": "строку о традиции",
  "texts.eyebrow": "верхнюю строку", "texts.headline": "заголовок", "texts.body": "текст", "texts.footer": "нижнюю строку", "texts.hashtag": "хэштег", number: "номер стола",
};

const ru = (l?: string): l is "ru" => l === "ru";

export const kindName = (k: Kind, l?: Lang) => (ru(l) ? KIND_RU[k].name : KINDS[k].name);
export const kindBlurb = (k: Kind, l?: Lang) => (ru(l) ? KIND_RU[k].blurb : KINDS[k].blurb);
export const kindGroup = (g: string, l?: Lang) => (ru(l) ? GROUP_RU[g] ?? g : g);
export const sectionName = (s: SectionId, l?: Lang) => (ru(l) ? SECTION_RU[s] : SECTIONS[s]);
export const occasionName = (o: OccasionId, l?: Lang) => (ru(l) ? OCCASION_RU[o] : OCCASIONS[o].name);
export const motifName = (id: string, l?: Lang) => (ru(l) && MOTIF_RU[id]) || MOTIFS.find((m) => m.id === id)?.name || id;
export const invocationLabel = (id: string, l?: Lang) => (ru(l) && INVOCATION_RU[id]) || (INVOCATIONS as Record<string, { label: string }>)[id]?.label || id;
export const themeName = (id: string, l?: Lang) => (ru(l) && THEME_RU[id]?.[0]) || THEMES.find((t) => t.id === id)?.name || id;
export const themeMood = (id: string, l?: Lang) => (ru(l) && THEME_RU[id]?.[1]) || THEMES.find((t) => t.id === id)?.mood || "";

/** Layout names for a piece: website layouts or paper layouts, in the UI language. */
export function layoutNames(kind: Kind | undefined, l?: Lang): Record<string, string> {
  const web = kind === "website";
  if (!ru(l)) return web ? { ...SITE_LAYOUTS } : { ...PAPER_LAYOUTS };
  return web ? { ...SITE_RU } : { ...PAPER_RU };
}
export const layoutName = (kind: Kind | undefined, key: string, l?: Lang) => layoutNames(kind, l)[key] ?? key;

// Default package features and hosting labels (lib/pricing.ts DEFAULT_PRICING), as the website words them in Russian
// (Festivelle/src/lib/site.ts). Text an admin has edited in /admin/pricing has no entry and stays as written.
const PRICING_RU: Record<string, string> = {
  "Your wedding website with its own link to share": "Свадебный сайт со своей ссылкой",
  "Up to 12 photos": "До 12 фото",
  "Guests reply online, and you see answers live": "Гости отвечают онлайн, ответы видны сразу",
  "Invitation and save-the-date in the same design": "Приглашение и save-the-date в одном стиле",
  "Everything in Essential": "Всё из Essential",
  "Every page of the website, up to 60 photos": "Все страницы сайта, до 60 фото",
  "Menus, place cards, signs and thank-you cards: all 12 designs": "Меню, рассадка, таблички и благодарности: все 12 дизайнов",
  "Email invitations, a guest helper, and guests can add photos": "Email-приглашения, помощник для гостей, гости добавляют фото",
  "No Festivelle credit on your site": "Без подписи Festivelle на сайте",
  "Everything in Signature": "Всё из Signature",
  "Up to 300 photos": "До 300 фото",
  "Your own web address (like annaandmark.com), connected for you": "Свой адрес сайта (например, annaandmark.com), подключим за вас",
  "A keepsake archive after the day": "Архив на память после праздника",
  "Your celebration page with its own link": "Страница праздника со своей ссылкой",
  "Up to 8 photos": "До 8 фото",
  "Guests reply online": "Гости отвечают онлайн",
  "Every page section, up to 40 photos": "Все разделы, до 40 фото",
  "Invitation, story and thank-you cards": "Приглашение, сторис и благодарности",
  "Email invitations, and guests can add photos": "Email-приглашения, гости добавляют фото",
  "No Festivelle credit on your page": "Без подписи Festivelle",
  "Up to 150 photos": "До 150 фото",
  "Every design in the suite": "Все дизайны набора",
  "Your own web address, connected for you": "Свой адрес сайта, подключим за вас",
  "Your event page with its own link": "Страница события со своей ссылкой",
  "Invitation and a social post in the same design": "Приглашение и пост для соцсетей в одном стиле",
  "Registration with live replies": "Регистрация с ответами в реальном времени",
  "Email invitations": "Email-приглашения",
  "Everything in Event": "Всё из Event",
  "Agenda, speakers and sponsors sections": "Программа, спикеры и спонсоры",
  "Badges, signage and menus: all 12 designs": "Бейджи, таблички и меню: все 12 дизайнов",
  "Reminders to guests who haven't replied": "Напоминания тем, кто не ответил",
  "Everything in Professional": "Всё из Professional",
  "Your brand colours and fonts": "Фирменные цвета и шрифты",
  "Priority help from our concierge": "Приоритетная помощь консьержа",
  "No watermark": "Без водяного знака",
  "HD download and a link to share": "HD-файл и ссылка, чтобы поделиться",
  "Everything in Card": "Всё из Card",
  "Photo collage": "Фотоколлаж",
  "An animated page to share": "Анимированная страница",
  "Everything in Keepsake card": "Всё из Keepsake card",
  "A matching video greeting preview": "Видео-поздравление в том же стиле",
  "15-second animated invitation": "15-секундное анимированное приглашение",
  "Names, date & venue": "Имена, дата и место",
  "Vertical 9:16": "Вертикальное 9:16",
  "Your photograph, slow-zoom": "Ваше фото с плавным приближением",
  "Falling petals, two scenes": "Лепестки, две сцены",
  "Vertical & widescreen": "Вертикальное и широкое",
  "Wax-seal envelope opening": "Открытие конверта с сургучом",
  "Gold-foil shimmer, four scenes": "Золотое сияние, четыре сцены",
  "3 more months": "Ещё 3 месяца",
  "6 more months": "Ещё 6 месяцев",
  "12 more months": "Ещё 12 месяцев",
  "Keepsake — forever": "Keepsake — навсегда",
};
export const pricingText = (s: string, l?: Lang) => (ru(l) && PRICING_RU[s]) || s;

/** "texts.headline" → "headline" / "заголовок". */
export function pathLabel(path: string, l?: Lang) {
  if (!ru(l)) return pathLabelEn(path);
  if (PATH_RU[path]) return PATH_RU[path];
  const it = path.match(/^items\.(\d+)\.(title|detail)$/);
  if (it) return `${it[2] === "title" ? "название" : "описание"} пункта ${Number(it[1]) + 1}`;
  if (path.startsWith("section:")) { const s = path.slice(8) as SectionId; return `раздел «${SECTION_RU[s] ?? s}»`; }
  if (path.startsWith("photo")) return "фото";
  return path.replace(/^(texts|profile)\./, "");
}
