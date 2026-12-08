import type { BespokeGroup } from "../types";
import PSSite from "./parisian-salon/Site";
import PSCard from "./parisian-salon/Card";
import TVSite from "./tuscan-villa/Site";
import TVCard from "./tuscan-villa/Card";
import ABSite from "./aegean-blue/Site";
import ABCard from "./aegean-blue/Card";
import RLSite from "./riviera-lake/Site";
import RLCard from "./riviera-lake/Card";
import PLSite from "./provence-lavender/Site";
import PLCard from "./provence-lavender/Card";
import EGSite from "./english-garden/Site";
import EGCard from "./english-garden/Card";
import NMSite from "./nordic-minimal/Site";
import NMCard from "./nordic-minimal/Card";
import VBSite from "./vienna-ball/Site";
import VBCard from "./vienna-ball/Card";
import CHSite from "./castle-highlands/Site";
import CHCard from "./castle-highlands/Card";
import BMSite from "./barcelona-modern/Site";
import BMCard from "./barcelona-modern/Card";
import MLSite from "./mono-line/Site";
import MLCard from "./mono-line/Card";
import CASite from "./crystal-anniversary/Site";
import CACard from "./crystal-anniversary/Card";
import BBSite from "./bridal-brunch/Site";
import BBCard from "./bridal-brunch/Card";

// European-inspired suites (src/lib/catalog-europe.ts). Shared skeleton: ./_shared/kit.tsx (EuSite / EuCard),
// words: ./_shared/words.ts, extra faces: ./_shared/fonts.ts. CSS classes are prefixed eu<xx>- per suite.
export const GROUP: BespokeGroup = {
  "parisian-salon": { site: PSSite, card: PSCard, music: "piano-romance", opening: "A wax-sealed letter; the seal lifts and the gilded salon doors part" },
  "tuscan-villa": { site: TVSite, card: TVCard, music: "strings-waltz", opening: "Night lifts to dawn; the sun rises over the cypress hill and olive branches unfurl" },
  "aegean-blue": { site: ABSite, card: ABCard, music: "ambient-sea", opening: "Cobalt louvred shutters swing open on the caldera and the sea" },
  "riviera-lake": { site: RLSite, card: RLCard, music: "piano-romance", opening: "A wooden launch glides across the dark lake; the villa windows light up" },
  "provence-lavender": { site: PLSite, card: PLCard, music: "music-box", opening: "Lavender rows draw themselves to the horizon; a pale sun rises" },
  "english-garden": { site: EGSite, card: EGCard, music: "music-box", opening: "White trellis gates swing open; climbing roses bloom one by one" },
  "nordic-minimal": { site: NMSite, card: NMCard, music: "lofi-glow", opening: "A hairline rule draws across white space; birch trunks rise and the fjord draws itself" },
  "vienna-ball": { site: VBSite, card: VBCard, music: "strings-waltz", opening: "Velvet curtains part beneath a swagged pelmet as the chandelier lights crystal by crystal" },
  "castle-highlands": { site: CHSite, card: CHCard, music: "strings-waltz", opening: "Highland mist parts and lifts off the loch to reveal the castle" },
  "barcelona-modern": { site: BMSite, card: BMCard, music: "celebration-swing", opening: "Mosaic tiles flip into place one colour at a time, then ripple away to the spinning mosaic sun" },
  "mono-line": { site: MLSite, card: MLCard, music: "lofi-glow", opening: "One looping line writes itself; two faces draw in a single stroke, the accent sun rises, the date appears" },
  "crystal-anniversary": { site: CASite, card: CACard, music: "piano-romance", opening: "A beam of light strikes the crystal; facets flash in turn, then a white flare reveals the names" },
  "bridal-brunch": { site: BBSite, card: BBCard, music: "celebration-swing", opening: "A striped awning unrolls over the brunch table as lemons and blossoms tumble in" },
};
