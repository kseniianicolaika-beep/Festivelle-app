import type { BespokeGroup } from "../types";
import MSSite from "./milestone-soiree/Site";
import MSCard from "./milestone-soiree/Card";
import BBSite from "./bloom-birthday/Site";
import BBCard from "./bloom-birthday/Card";
import LESite from "./little-explorers/Site";
import LECard from "./little-explorers/Card";
import FGSite from "./fairy-garden/Site";
import FGCard from "./fairy-garden/Card";
import CASite from "./carousel/Site";
import CACard from "./carousel/Card";
import JSSite from "./jazz-supper/Site";
import JSCard from "./jazz-supper/Card";
import GOSite from "./gallery-opening/Site";
import GOCard from "./gallery-opening/Card";
import BSSite from "./boardroom-summit/Site";
import BSCard from "./boardroom-summit/Card";
import AASite from "./annual-awards/Site";
import AACard from "./annual-awards/Card";
import LLSite from "./launch-lab/Site";
import LLCard from "./launch-lab/Card";
import RMSite from "./rooftop-mixer/Site";
import RMCard from "./rooftop-mixer/Card";

// Bespoke template modules for this group. Key = catalog id (src/lib/catalog-world.ts, catalog-business.ts, catalog-social.ts).
export const GROUP: BespokeGroup = {
  "milestone-soiree": { site: MSSite, card: MSCard, music: "celebration-swing", opening: "Gold foil sweeps across the number as the coupes fizz" },
  "bloom-birthday": { site: BBSite, card: BBCard, music: "piano-romance", opening: "Flowers are pressed onto the paper one by one" },
  "little-explorers": { site: LESite, card: LECard, music: "music-box", opening: "The compass spins, the route draws and the balloons lift off" },
  "fairy-garden": { site: FGSite, card: FGCard, music: "music-box", opening: "Toadstools rise and fireflies light one by one" },
  carousel: { site: CASite, card: CACard, music: "strings-waltz", opening: "The canopy drops and the horses rise and fall" },
  "jazz-supper": { site: JSSite, card: JSCard, music: "celebration-swing", opening: "A spotlight finds the saxophone and the keys ripple" },
  "gallery-opening": { site: GOSite, card: GOCard, music: "lofi-glow", opening: "Track lights click on and the canvas slides onto the wall" },
  "boardroom-summit": { site: BSSite, card: BSCard, music: "lofi-glow", opening: "Grid lines draw and the agenda ticks into place" },
  "annual-awards": { site: AASite, card: AACard, music: "celebration-swing", opening: "Spotlights cross and the trophy catches the light" },
  "launch-lab": { site: LLSite, card: LLCard, music: "lofi-glow", opening: "The gradient mesh blooms and the countdown flips" },
  "rooftop-mixer": { site: RMSite, card: RMCard, music: "lofi-glow", opening: "Windows light up and the festoon bulbs swing on" },
};
