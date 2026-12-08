import type { BespokeGroup } from "../types";
import GSSite from "./goa-sunset-vows/Site";
import GSCard from "./goa-sunset-vows/Card";
import ULSite from "./udaipur-lakeside/Site";
import ULCard from "./udaipur-lakeside/Card";
import JPSite from "./jaipur-pink-city/Site";
import JPCard from "./jaipur-pink-city/Card";
import KBSite from "./kerala-backwaters/Site";
import KBCard from "./kerala-backwaters/Card";
import MDSite from "./mumbai-marine-drive/Site";
import MDCard from "./mumbai-marine-drive/Card";
import DHSite from "./delhi-haveli/Site";
import DHCard from "./delhi-haveli/Card";
import RGSite from "./rishikesh-ganga/Site";
import RGCard from "./rishikesh-ganga/Card";

// Bespoke template modules for this group. Key = catalog id (src/lib/catalog-destinations.ts).
export const GROUP: BespokeGroup = {
  "goa-sunset-vows": { site: GSSite, card: GSCard, music: "ambient-sea", opening: "The sun melts into the sea through a tiled arch" },
  "udaipur-lakeside": { site: ULSite, card: ULCard, music: "sitar-dawn", opening: "The palace's reflection ripples and the ghat lamps light" },
  "jaipur-pink-city": { site: JPSite, card: JPCard, music: "sitar-dawn", opening: "Latticed windows glow and marigold torans drop" },
  "kerala-backwaters": { site: KBSite, card: KBCard, music: "ambient-sea", opening: "The kasavu border draws and the houseboat glides in" },
  "mumbai-marine-drive": { site: MDSite, card: MDCard, music: "lofi-glow", opening: "The Queen's Necklace lights up bulb by bulb" },
  "delhi-haveli": { site: DHSite, card: DHCard, music: "strings-waltz", opening: "Carved haveli doors swing open on the courtyard" },
  "rishikesh-ganga": { site: RGSite, card: RGCard, music: "sitar-dawn", opening: "Mist lifts and diyas drift down the river" },
};
