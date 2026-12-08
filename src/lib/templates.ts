import type { Profile } from "./profile";
import type { MotifId, InvocationId } from "./motifs";
import { CATALOG, internationalFirst, type Culture } from "./catalog";

// ── Everything a wedding needs, as editable "pieces" ──
export const KINDS = {
  website: { name: "Event website", group: "Online", ratio: "web", blurb: "Your story, events, travel and RSVP" },
  invite: { name: "Invitation", group: "Stationery", ratio: "5/7", blurb: "The main wedding invitation" },
  save: { name: "Save the date", group: "Stationery", ratio: "5/7", blurb: "Announce the date early" },
  event: { name: "Event card", group: "Stationery", ratio: "5/7", blurb: "Haldi, mehendi, sangeet, ZAGS, banquet…" },
  story: { name: "Story / Status", group: "Social", ratio: "9/16", blurb: "Instagram story & WhatsApp status" },
  post: { name: "Square post", group: "Social", ratio: "1/1", blurb: "Instagram & Telegram announcement" },
  welcome: { name: "Welcome sign", group: "On the day", ratio: "2/3", blurb: "Large sign at the entrance" },
  program: { name: "Order of ceremony", group: "On the day", ratio: "5/7", blurb: "The rituals, explained for guests" },
  menu: { name: "Menu", group: "On the day", ratio: "4/9", blurb: "Dinner or banquet menu" },
  table: { name: "Table number", group: "On the day", ratio: "1/1", blurb: "Numbered table cards" },
  hashtag: { name: "Photo & hashtag sign", group: "On the day", ratio: "4/5", blurb: "Invite guests to share photos" },
  thankyou: { name: "Thank-you card", group: "After", ratio: "7/5", blurb: "Gratitude after the celebrations" },
  greeting: { name: "Greeting card", group: "Greetings", ratio: "5/7", blurb: "A heartfelt card to download or share" },
} as const;

// Website sections (the brief's list). Order and visibility live in the website piece's design.sections.
export const SECTIONS = {
  invitation: "Invitation message",
  story: "Our story",
  details: "Event details",
  schedule: "Schedule",
  venue: "Venue & location",
  gallery: "Photo gallery",
  rsvp: "RSVP",
  info: "Additional information",
} as const;
export type SectionId = keyof typeof SECTIONS;
export const SECTION_IDS = Object.keys(SECTIONS) as SectionId[];
export const isSection = (s: unknown): s is SectionId => typeof s === "string" && s in SECTIONS;

/** Resolved order (every known section exactly once) + hidden set. */
export function sectionLayout(d?: Design["sections"]) {
  const order = [...(d?.order ?? []).filter(isSection), ...SECTION_IDS].filter((s, i, all) => all.indexOf(s) === i);
  return { order, hidden: new Set((d?.hidden ?? []).filter(isSection)) };
}

/** Validate a sections patch from the client or chat. */
export function cleanSections(x: unknown): Design["sections"] | undefined {
  if (!x || typeof x !== "object") return undefined;
  const o = x as { order?: unknown; hidden?: unknown };
  return {
    order: Array.isArray(o.order) ? o.order.filter(isSection) : undefined,
    hidden: Array.isArray(o.hidden) ? o.hidden.filter(isSection) : [],
  };
}
export type Kind = keyof typeof KINDS;
export const isKind = (k: unknown): k is Kind => typeof k === "string" && k in KINDS;

// Paper layouts (cards, signs, social) and website layouts
export const PAPER_LAYOUTS = {
  classic: "Classic frame",
  arch: "Palace arch",
  editorial: "Editorial",
  monogram: "Monogram wreath",
  botanical: "Botanical border",
  photo: "Photograph",
  deco: "Art deco",
  jharokha: "Jharokha window",
  lace: "Heirloom lace",
  polaroid: "Polaroid scrapbook",
  confetti: "Confetti pop",
  watercolour: "Watercolour wash",
  split: "Split photograph",
  fullbleed: "Full-bleed photograph",
  letterpress: "Letterpress",
} as const;
export const SITE_LAYOUTS = {
  romance: "Romance",
  editorial: "Editorial",
  arch: "Palace arch",
  cinematic: "Cinematic",
  magazine: "Magazine",
  letter: "Love letter",
  timeline: "Timeline story",
  gallery: "Gallery first",
  deco: "Art deco",
  playful: "Playful",
} as const;
export type PaperLayout = keyof typeof PAPER_LAYOUTS;
export type SiteLayout = keyof typeof SITE_LAYOUTS;

// Per-piece design overrides. The AI can change any of these — never raw HTML — so designs stay beautiful.
export type Design = {
  theme?: string;
  motif?: MotifId;
  invocation?: InvocationId | null;
  photoKey?: string;
  eventIndex?: number; // event card: which event
  number?: number; // table number
  texts?: Partial<Record<"eyebrow" | "headline" | "body" | "footer" | "hashtag", string>>;
  items?: { title: string; detail?: string }[]; // menu courses / ceremony steps
  align?: "center" | "left";
  scale?: number; // 0.8–1.3 name size
  sections?: { order?: SectionId[]; hidden?: SectionId[] }; // website only
  gallery?: string[]; // website only: object-storage keys, in order
  fonts?: string; // font pairing id (see lib/editor-options.ts FONT_PAIRS)
  palette?: { accent?: string; ink?: string; bg?: string }; // colour overrides (hex); curated unless Luxury
  reveal?: string; // signature animation override
  template?: string; // catalog template id this piece was created from
};

export type Doc = { id: string; kind: Kind; layout: string; design: Design; position: number };

// Named templates for the gallery derive from the catalog (lib/catalog.ts): one suite → every piece kind.
type T = { id: string; name: string; nameRu?: string; culture: Culture; kind: Kind; layout: string; theme: string; motif?: MotifId; fonts?: string; template: string };

export function templatesFor(kind: Kind, occasion: string = "wedding"): T[] {
  const list = CATALOG.filter((t) => t.occasion === occasion);
  const src = list.length ? list : CATALOG.filter((t) => t.occasion === "wedding");
  return internationalFirst(src).map((t) => ({ id: `${kind}-${t.id}`, name: t.name, nameRu: t.nameRu, culture: t.culture, kind, layout: kind === "website" ? t.siteLayout : t.paperLayout, theme: t.theme, motif: t.motif, fonts: t.fonts, template: t.id }));
}

// Sensible, culturally aware default content for each new piece.
export function defaultDesign(kind: Kind, p: Profile): Design {
  const ru = p.language === "ru";
  const hi = p.language === "hi";
  // Non-wedding celebrations get party wording, never wedding defaults.
  const occ = p.occasion ?? "wedding";
  if (occ !== "wedding" && occ !== "engagement") {
    const first = (p.partner1 ?? "").split(" ")[0] || "Us";
    switch (kind) {
      case "menu":
        return {
          texts: { headline: ru ? "Меню" : hi ? "भोजन" : "Menu" },
          items: ru
            ? [{ title: "Закуски", detail: "Канапе · Самоса · Фрукты" }, { title: "Горячее", detail: "Паста · Бирьяни · Мини-бургеры" }, { title: "Сладкое", detail: "Праздничный торт · Капкейки" }]
            : [{ title: "Little bites", detail: "Samosas · Sliders · Fruit skewers" }, { title: "The feast", detail: "Biryani · Pasta · Grilled paneer" }, { title: "Something sweet", detail: "The cake · Cupcakes · Ice cream" }],
        };
      case "program":
        return {
          texts: { headline: ru ? "Программа" : hi ? "कार्यक्रम" : "The plan" },
          items: ru
            ? [{ title: "Встреча гостей" }, { title: "Игры и сюрпризы" }, { title: "Торт и свечи" }, { title: "Танцы" }]
            : [{ title: "Welcome", detail: "Drinks & hellos" }, { title: "Games & surprises" }, { title: "Cake & candles" }, { title: "Dancing" }],
        };
      case "hashtag":
        return { texts: { hashtag: `#${first}${occ === "birthday" || occ === "kids" ? "Turns" + (p.age ?? "") : occ === "baby_shower" ? "BabyShower" : occ === "anniversary" ? "Forever" : "Celebrates"}`, body: ru ? "Делитесь снимками с нашим хэштегом" : "Share your moments with us" } };
      case "thankyou":
        return { texts: { headline: ru ? "Спасибо" : hi ? "धन्यवाद" : "Thank you", body: ru ? "за то, что разделили с нами этот праздник" : hi ? "हमारे साथ यह खुशी मनाने के लिए" : "for celebrating with us — it meant the world" } };
    }
  }
  switch (kind) {
    case "menu":
      return {
        texts: { headline: ru ? "Меню" : hi ? "भोजन" : "Menu" },
        // Neutral, international defaults; Indian / Russian / fusion couples get a menu from their own table.
        items: p.culture === "indian" || p.culture === "fusion"
          ? ru
            ? [{ title: "Закуски", detail: "Канапе с лососем · Тикка из панира" }, { title: "Горячее", detail: "Рыбное карри · Дал махани · Шафрановый плов" }, { title: "Десерт", detail: "Свадебный торт · Гулаб джамун" }]
            : [{ title: "To begin", detail: "Paneer tikka · Prawn rissoles" }, { title: "The feast", detail: "Fish curry · Dal makhani · Saffron pulao" }, { title: "Something sweet", detail: "Wedding cake · Gulab jamun" }]
          : p.culture === "russian"
            ? ru
              ? [{ title: "Закуски", detail: "Блины с икрой · Канапе с лососем" }, { title: "Горячее", detail: "Бефстроганов · Судак с овощами" }, { title: "Десерт", detail: "Свадебный торт · Медовик" }]
              : [{ title: "To begin", detail: "Blini with caviar · Smoked salmon canapés" }, { title: "The feast", detail: "Beef stroganoff · Pike-perch with vegetables" }, { title: "Something sweet", detail: "Wedding cake · Medovik honey cake" }]
            : ru
              ? [{ title: "Закуски", detail: "Буррата с томатами · Тартар из лосося" }, { title: "Горячее", detail: "Курица с травами · Ризотто с белыми грибами" }, { title: "Десерт", detail: "Свадебный торт · Лимонный тарт" }]
              : [{ title: "To begin", detail: "Burrata & heirloom tomatoes · Salmon tartare" }, { title: "The feast", detail: "Herb-roasted chicken · Wild mushroom risotto" }, { title: "Something sweet", detail: "Wedding cake · Lemon tart" }],
      };
    case "program":
      return {
        texts: { headline: ru ? "Программа церемонии" : "Order of ceremony" },
        items:
          p.culture === "russian"
            ? [{ title: "Выкуп невесты", detail: "Игры и смех у дверей" }, { title: "Регистрация", detail: "Обмен кольцами" }, { title: "Каравай", detail: "Хлеб и соль от родителей" }, { title: "Банкет", detail: "Тосты, танцы и «Горько!»" }]
            : ru
              ? [{ title: "Выход жениха и невесты" }, { title: "Клятвы и кольца" }, { title: "Первый поцелуй" }, { title: "Поздравления" }]
            : p.culture === "indian" || p.culture === "fusion"
              ? [{ title: "Baraat", detail: "The groom arrives with music and dancing" }, { title: "Jaimala", detail: "Exchange of flower garlands" }, { title: "Pheras", detail: "Seven vows around the sacred fire" }, { title: "Vidaai", detail: "A tender farewell to the bride's family" }]
              : [{ title: "Processional" }, { title: "Vows & rings" }, { title: "First kiss" }, { title: "Recessional" }],
      };
    case "table":
      return { number: 1 };
    case "hashtag":
      return { texts: { hashtag: `#${(p.partner1 ?? "Love").split(" ")[0]}${ru ? "И" : "Weds"}${(p.partner2 ?? "Forever").split(" ")[0]}`, body: ru ? "Делитесь снимками с нашим хэштегом" : "Share your moments with us" } };
    case "thankyou":
      return { texts: { headline: ru ? "Спасибо" : hi ? "धन्यवाद" : "Thank you", body: ru ? "за то, что были с нами в самый счастливый день" : "for celebrating the beginning of our forever with us" } };
    case "event":
      return { eventIndex: 0 };
    case "greeting": {
      const g = (p.tradition ?? "").toLowerCase();
      const head = ru
        ? /birth|рожд/.test(g) ? "С днём рождения" : /thank|спас/.test(g) ? "Спасибо" : /new year|нов/.test(g) ? "С Новым годом" : "С любовью"
        : hi
          ? /birth/.test(g) ? "जन्मदिन मुबारक" : /diwali/.test(g) ? "शुभ दीपावली" : "शुभकामनाएँ"
          : /birth/.test(g) ? "Happy birthday" : /anniv/.test(g) ? "Happy anniversary" : /thank/.test(g) ? "Thank you" : /baby|born/.test(g) ? "Welcome, little one" : /diwali/.test(g) ? "Happy Diwali" : /new year/.test(g) ? "Happy New Year" : /christmas/.test(g) ? "Merry Christmas" : /eid/.test(g) ? "Eid Mubarak" : /congrat/.test(g) ? "Congratulations" : "With love";
      return { texts: { headline: head } };
    }
    default:
      return {};
  }
}
