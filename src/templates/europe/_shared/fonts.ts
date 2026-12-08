import { Pinyon_Script, Italiana, Jost, Marcellus, Gilda_Display } from "next/font/google";
import { FONT_VARS as CF_VARS, F as CF } from "../../celebrate/_shared/fonts";

// Extra faces for the European collection (on top of the celebrate faces). preload:false — files download only
// when a template uses them. Latin-only faces fall through to a Cyrillic-capable face in each stack, so RU text
// never drops to a system font. Design-level font pairings arrive as --f-display/--f-script/--f-body and win.
const pinyon = Pinyon_Script({ subsets: ["latin"], weight: "400", preload: false, variable: "--ef-pinyon" });
const italiana = Italiana({ subsets: ["latin"], weight: "400", preload: false, variable: "--ef-italiana" });
const jost = Jost({ subsets: ["latin", "cyrillic"], preload: false, variable: "--ef-jost" });
const marcellus = Marcellus({ subsets: ["latin"], weight: "400", preload: false, variable: "--ef-marcellus" });
const gilda = Gilda_Display({ subsets: ["latin"], weight: "400", preload: false, variable: "--ef-gilda" });

/** Class string defining every --cf-* and --ef-* variable; put it on the template root. */
export const FONT_VARS = `${CF_VARS} ${[pinyon, italiana, jost, marcellus, gilda].map((f) => f.variable).join(" ")}`;

const DEVA = "var(--font-deva)";
export const F = {
  ...CF,
  pinyon: `var(--f-script, var(--ef-pinyon)), var(--cf-vibes), var(--font-script), ${DEVA}, cursive`,
  italiana: `var(--f-display, var(--ef-italiana)), var(--cf-prata), ${DEVA}, Georgia, serif`,
  marcellus: `var(--f-display, var(--ef-marcellus)), var(--cf-prata), ${DEVA}, Georgia, serif`,
  gilda: `var(--f-display, var(--ef-gilda)), var(--cf-prata), ${DEVA}, Georgia, serif`,
  jost: `var(--f-body, var(--ef-jost)), ${DEVA}, system-ui, sans-serif`,
  jostD: `var(--f-display, var(--ef-jost)), ${DEVA}, system-ui, sans-serif`,
  cinzelD: `var(--f-display, var(--cf-cinzel)), var(--cf-prata), ${DEVA}, serif`,
  cormD: `var(--f-display, var(--cf-corm)), ${DEVA}, Georgia, serif`,
  cormB: `var(--f-body, var(--cf-corm)), ${DEVA}, Georgia, serif`,
  tenorD: `var(--f-display, var(--cf-tenor)), ${DEVA}, system-ui, sans-serif`,
  fraunD: `var(--f-display, var(--cf-fraun)), var(--cf-corm), ${DEVA}, Georgia, serif`,
  caveatS: `var(--f-script, var(--cf-caveat)), ${DEVA}, cursive`,
} as const;
