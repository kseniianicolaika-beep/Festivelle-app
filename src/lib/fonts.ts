// ONE font-pairing id space (design.fonts). The visual editor re-exports this from lib/editor-options.ts.
// Faces are declared in app/layout.tsx via next/font (CSS variables, extra faces preload:false).
// Every stack ends in a Cyrillic-capable face: when a display face is Latin-only (Bodoni, Cinzel, Italiana…),
// Russian text falls through to a close Cyrillic cousin (Playfair, Forum, Yeseva…). Devanagari text falls back
// to Tiro / Rozha automatically (.display adds --font-deva).
// Order = order shown in the pickers: international pairings first, regional ones (Royal, Devanagari) last.
const CY_SERIF = "var(--font-playfair), var(--font-cormorant), Georgia, serif";
const CY_SANS = "var(--font-montserrat), var(--font-inter), system-ui, sans-serif";
const CY_SCRIPT = "var(--font-script), cursive";

export const FONT_PAIRS = {
  classic: { name: "Classic serif", ru: "Классика", display: "var(--font-cormorant), Georgia, serif", script: "var(--font-script), cursive", body: "var(--font-inter), system-ui, sans-serif" },
  editorial: { name: "Editorial", ru: "Журнальный", display: "var(--font-playfair), Georgia, serif", script: "var(--font-playfair), Georgia, serif", body: "var(--font-cormorant), Georgia, serif" },
  didone: { name: "Didone & Great Vibes", ru: "Дидона и каллиграфия", display: `var(--font-bodoni), ${CY_SERIF}`, script: `var(--font-vibes), ${CY_SCRIPT}`, body: `var(--font-jost), ${CY_SANS}` },
  roman: { name: "Roman capitals", ru: "Римские капители", display: `var(--font-cinzel), var(--font-forum), ${CY_SERIF}`, script: `var(--font-pinyon), var(--font-vibes), ${CY_SCRIPT}`, body: "var(--font-garamond), var(--font-cormorant), Georgia, serif" },
  vibes: { name: "Elegant script", ru: "Изящная пропись", display: `var(--font-vibes), ${CY_SCRIPT}`, script: `var(--font-vibes), ${CY_SCRIPT}`, body: "var(--font-cormorant), Georgia, serif" },
  copperplate: { name: "Copperplate", ru: "Каллиграфия", display: `var(--font-pinyon), var(--font-vibes), ${CY_SCRIPT}`, script: `var(--font-pinyon), var(--font-vibes), ${CY_SCRIPT}`, body: "var(--font-baskerville), var(--font-lora), Georgia, serif" },
  italiana: { name: "Italiana & Josefin", ru: "Итальянский", display: `var(--font-italiana), var(--font-forum), ${CY_SERIF}`, script: `var(--font-parisienne), ${CY_SCRIPT}`, body: `var(--font-josefin), ${CY_SANS}` },
  contemporary: { name: "DM Serif & Space Grotesk", ru: "Современный", display: `var(--font-dmserif), ${CY_SERIF}`, script: "var(--font-caveat), cursive", body: `var(--font-grotesk), ${CY_SANS}` },
  fraunces: { name: "Soft serif (Fraunces)", ru: "Мягкая антиква", display: "var(--font-fraunces), var(--font-lora), Georgia, serif", script: "var(--font-caveat), cursive", body: "var(--font-garamond), var(--font-cormorant), Georgia, serif" },
  garamond: { name: "Garamond", ru: "Гарамон", display: "var(--font-garamond), Georgia, serif", script: `var(--font-pinyon), var(--font-vibes), ${CY_SCRIPT}`, body: "var(--font-garamond), Georgia, serif" },
  baskerville: { name: "Baskerville", ru: "Баскервиль", display: "var(--font-baskerville), var(--font-lora), Georgia, serif", script: `var(--font-vibes), ${CY_SCRIPT}`, body: "var(--font-lora), Georgia, serif" },
  marcellus: { name: "Marcellus & Tenor", ru: "Марцелл и Тенор", display: `var(--font-marcellus), var(--font-forum), ${CY_SERIF}`, script: `var(--font-vibes), ${CY_SCRIPT}`, body: `var(--font-tenor), ${CY_SANS}` },
  nouveau: { name: "Art nouveau", ru: "Модерн", display: `var(--font-poiret), ${CY_SANS}`, script: `var(--font-vibes), ${CY_SCRIPT}`, body: `var(--font-josefin), ${CY_SANS}` },
  deco: { name: "Art deco", ru: "Ар-деко", display: "var(--font-forum), Georgia, serif", script: "var(--font-script), cursive", body: "var(--font-montserrat), sans-serif" },
  poster: { name: "Bold poster", ru: "Плакатный", display: "var(--font-abril), var(--font-yeseva), Georgia, serif", script: `var(--font-vibes), ${CY_SCRIPT}`, body: `var(--font-montserrat), ${CY_SANS}` },
  handwritten: { name: "Handwritten", ru: "Рукописный", display: "var(--font-caveat), cursive", script: "var(--font-caveat), cursive", body: "var(--font-nunito), system-ui, sans-serif" },
  modern: { name: "Modern sans", ru: "Модерн-гротеск", display: "var(--font-montserrat), var(--font-inter), Arial, sans-serif", script: "var(--font-cormorant), Georgia, serif", body: "var(--font-montserrat), var(--font-inter), sans-serif" },
  glam: { name: "Glam", ru: "Гламур", display: "var(--font-unbounded), sans-serif", script: "var(--font-playfair), Georgia, serif", body: "var(--font-montserrat), sans-serif" },
  playful: { name: "Playful", ru: "Игривый", display: "var(--font-comfortaa), sans-serif", script: "var(--font-badscript), cursive", body: "var(--font-comfortaa), sans-serif" },
  lora: { name: "Lora & Bad Script", ru: "Лора и Bad Script", display: "var(--font-lora), Georgia, serif", script: "var(--font-badscript), cursive", body: "var(--font-lora), Georgia, serif" },
  playfair: { name: "Playfair & Bad Script", ru: "Playfair и Bad Script", display: "var(--font-playfair), Georgia, serif", script: "var(--font-badscript), cursive", body: "var(--font-inter), sans-serif" },
  script: { name: "Romantic script", ru: "Романтическая пропись", display: "var(--font-script), var(--font-cormorant), cursive", script: "var(--font-script), cursive", body: "var(--font-cormorant), Georgia, serif" },
  royal: { name: "Royal (Indian)", ru: "Королевский (индийский)", display: "var(--font-rozha), var(--font-playfair), Georgia, serif", script: "var(--font-cormorant), Georgia, serif", body: "var(--font-inter), sans-serif" },
  devanagari: { name: "Devanagari", ru: "Деванагари", display: "var(--font-deva), var(--font-cormorant), serif", script: "var(--font-deva), var(--font-script), serif", body: "var(--font-deva), var(--font-inter), serif" },
} as const;
export type FontPairId = keyof typeof FONT_PAIRS;
export type FontPair = FontPairId;
export const isFontPair = (f: unknown): f is FontPairId => typeof f === "string" && Object.prototype.hasOwnProperty.call(FONT_PAIRS, f);
export const fontPairName = (id: FontPairId, lang: string = "en") => (lang === "ru" ? FONT_PAIRS[id].ru : FONT_PAIRS[id].name);

/** CSS variables consumed by .display / .script / .tbody (globals.css) and by every bespoke template's stacks. */
export function fontVars(id?: string): Record<string, string> {
  if (!isFontPair(id) || id === "classic") return {};
  const f = FONT_PAIRS[id];
  return { "--f-display": f.display, "--f-script": f.script, "--f-body": f.body };
}

/**
 * Bespoke templates: a pairing applies only when the person picked one different from the template's own
 * (catalog `fonts`). Otherwise the vars are reset to `initial` (guaranteed-invalid), so every
 * `var(--f-display, <template face>)` falls back to the template's own typography.
 */
export function templateFontVars(fonts: string | undefined, templateDefault: string | undefined): Record<string, string> {
  if (isFontPair(fonts) && fonts !== templateDefault) {
    const f = FONT_PAIRS[fonts];
    return { "--f-display": f.display, "--f-script": f.script, "--f-body": f.body };
  }
  return { "--f-display": "initial", "--f-script": "initial", "--f-body": "initial" };
}
