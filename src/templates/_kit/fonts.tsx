import type { ReactNode } from "react";
import type { Design } from "@/lib/templates";
import { templateById } from "@/lib/catalog";
import { isFontPair, templateFontVars, type FontPairId } from "@/lib/fonts";

/**
 * FONT CONVENTION for every bespoke template (existing and new):
 *  - headings use `var(--f-display, <own display face>)`, script lines `var(--f-script, <own script>)`,
 *    running text `var(--f-body, <own body face>)`;
 *  - Paper / WeddingSite wrap each bespoke template in <TemplateFonts>, which sets those three variables only
 *    when the person picked a pairing different from the template's catalog default (else they are reset to
 *    `initial`, so the template's own faces show — its default look never changes).
 */
export function customPair(design?: Design | null): FontPairId | undefined {
  const f = design?.fonts;
  if (!isFontPair(f)) return undefined;
  const own = design?.template ? templateById(design.template)?.fonts : undefined;
  return f !== own ? f : undefined;
}

export function tplFontVars(design?: Design | null): Record<string, string> {
  return templateFontVars(design?.fonts, design?.template ? templateById(design.template)?.fonts ?? undefined : undefined);
}

/** Layout-neutral wrapper (display: contents) that hands the font variables down to a bespoke template. */
export function TemplateFonts({ design, children }: { design?: Design | null; children: ReactNode }) {
  return <div data-template-fonts="" style={{ display: "contents", ...tplFontVars(design) }}>{children}</div>;
}
