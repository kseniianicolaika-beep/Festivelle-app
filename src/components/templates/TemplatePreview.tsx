import { sampleFor, type SampleLang, type TemplateDef } from "@/lib/catalog";
import type { Profile } from "@/lib/profile";
import { themeById } from "@/lib/themes";
import { Paper } from "@/components/designs/Paper";
import { defaultDesign, type Design, type Kind } from "@/lib/templates";

const STORY = {
  en: "We met on a monsoon evening in Goa, sheltering under the same café awning. One conversation became a hundred — and here we are.",
  ru: "Мы встретились дождливым вечером в Гоа под навесом одного кафе. Один разговор превратился в сотню — и вот мы здесь.",
};
const EVENTS = {
  en: ["Welcome evening", "Ceremony", "Dinner & dancing"],
  ru: ["Приветственный вечер", "Церемония", "Ужин и танцы"],
};

/** A template's sample celebration — names, date, venue, a little story and three events — so previews feel lived-in.
 *  Every design can be shown in English or Russian (the viewer's language), whatever its culture. */
export function sampleProfile(t: TemplateDef, lang: SampleLang = "en"): Profile {
  const s = sampleFor(t, lang);
  return {
    occasion: t.occasion,
    partner1: s.partner1,
    partner2: s.partner2,
    date: s.date,
    venue: s.venue,
    city: s.city,
    language: lang,
    age: s.age,
    story: STORY[lang],
    events: EVENTS[lang].map((name, i) => ({ name, date: s.date, time: (lang === "ru" ? ["18:00", "17:00", "20:00"] : ["6:00 pm", "5:00 pm", "8:00 pm"])[i], venue: s.venue })),
  };
}

/** The design a catalog template starts with — always carries `template` so bespoke modules render. */
export function sampleDesign(t: TemplateDef, kind: Kind, p: Profile = sampleProfile(t)): Design {
  return { ...(kind === "website" ? {} : defaultDesign(kind, p)), template: t.id, motif: t.motif, fonts: t.fonts, ...(t.reveal ? { reveal: t.reveal } : {}) };
}

/** The piece kind a template's poster shows (greetings have no "invite"). */
export const posterKind = (t: TemplateDef, kind: Kind = "invite"): Kind => (t.occasion === "greeting" && kind === "invite" ? "greeting" : kind);

// A template's invitation, rendered in its sample names (static; see Live.tsx for the playing version).
export function TemplatePreview({ t, kind = "invite", animate = false, className = "", lang = "en" }: { t: TemplateDef; kind?: Kind; animate?: boolean; className?: string; lang?: SampleLang }) {
  const k = posterKind(t, kind);
  const p = sampleProfile(t, lang);
  return (
    <div className={className}>
      <Paper kind={k} layout={t.paperLayout} design={sampleDesign(t, k, p)} profile={p} theme={themeById(t.theme)} animate={animate} />
    </div>
  );
}
