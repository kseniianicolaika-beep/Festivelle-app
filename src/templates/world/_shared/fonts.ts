import { FONT_VARS } from "../../celebrate/_shared/fonts";
import { playFontVars } from "../../play/_shared/fonts";

// The world + destinations groups reuse the celebrate and play faces (same next/font instances — nothing declared
// twice). Every stack starts with the design-level override (--f-display / --f-script / --f-body, set by
// fontVars(design.fonts) via wVars) and ends in a Cyrillic- and Devanagari-capable face so RU / HI never fall to a
// system font.
export const WF = `${FONT_VARS} ${playFontVars}`;

const DEVA = "var(--font-deva)";
const disp = (face: string, back = "var(--cf-prata)") => `var(--f-display, ${face}), ${back}, ${DEVA}, Georgia, serif`;
const sans = (face: string, back = "var(--font-inter)") => `var(--f-display, ${face}), ${back}, ${DEVA}, system-ui, sans-serif`;
const body = (face: string, back = "var(--font-inter)") => `var(--f-body, ${face}), ${back}, ${DEVA}, system-ui, sans-serif`;
const script = (face: string) => `var(--f-script, ${face}), var(--font-script), ${DEVA}, cursive`;

/** Font stacks: display, body (b*), script. */
export const S = {
  // display serifs
  bodoni: disp("var(--cf-bodoni)"),
  prata: disp("var(--cf-prata)"),
  corm: disp("var(--cf-corm)"),
  cormG: disp("var(--font-cormorant)"),
  fraun: disp("var(--cf-fraun)"),
  cinzel: disp("var(--cf-cinzel)"),
  playfair: disp("var(--font-playfair)"),
  forum: disp("var(--font-forum)"),
  infant: disp("var(--pf-infant)", "var(--pf-kurale)"),
  kurale: disp("var(--pf-kurale)"),
  yatra: disp("var(--cf-yatra)", "var(--font-rozha)"),
  rozha: disp("var(--font-rozha)"),
  lime: disp("var(--cf-lime)", "var(--cf-poiret)"),
  // display sans
  unb: sans("var(--cf-unb)"),
  brico: sans("var(--cf-brico)", "var(--cf-unb)"),
  poiret: sans("var(--cf-poiret)"),
  mont: sans("var(--font-montserrat)"),
  fredoka: sans("var(--pf-fredoka)", "var(--pf-nunito)"),
  rubik: sans("var(--pf-rubik)"),
  shantell: sans("var(--pf-shantell)"),
  // body
  bTenor: body("var(--cf-tenor)"),
  bMont: body("var(--font-montserrat)"),
  bInter: body("var(--font-inter)"),
  bCorm: body("var(--font-cormorant)", "Georgia"),
  bLora: body("var(--font-lora)", "Georgia"),
  bNunito: body("var(--pf-nunito)"),
  bKurale: body("var(--pf-kurale)", "Georgia"),
  bExo: body("var(--pf-exo)"),
  // script
  vibes: script("var(--cf-vibes)"),
  parisienne: script("var(--font-parisienne)"),
  caveat: script("var(--cf-caveat)"),
  marck: script("var(--font-script)"),
  badscript: script("var(--font-badscript)"),
  // labels (UI furniture, not overridden)
  mono: `ui-monospace, "SFMono-Regular", Menlo, monospace`,
} as const;
