import type { CSSProperties } from "react";
import type { Theme } from "@/lib/themes";
import { designVars } from "@/lib/themes";
import { FONT_PAIRS, isFontPair } from "@/lib/fonts";
import type { Design } from "@/lib/templates";
import { customPair } from "@/templates/_kit/fonts";

/**
 * Theme + palette vars. design.fonts is honoured only when the couple picked a pairing different from the
 * catalog default (otherwise every bespoke template would be forced onto the generic pairing). When honoured,
 * --f-display / --f-script / --f-body are set and our CSS prefers them via var(--f-display, <own>).
 */
export function bxVars(theme: Theme, design: Design | undefined, catalogFonts: string): CSSProperties {
  const custom = design?.template ? customPair(design) : isFontPair(design?.fonts) && design.fonts !== catalogFonts ? design.fonts : undefined;
  const v = designVars(theme, { palette: design?.palette }) as Record<string, string>;
  // "initial" = guaranteed-invalid, so var(--f-display, own) falls back even if an ancestor set a pairing.
  if (custom) { const f = FONT_PAIRS[custom]; Object.assign(v, { "--f-display": f.display, "--f-script": f.script, "--f-body": f.body }); }
  else Object.assign(v, { "--f-display": "initial", "--f-script": "initial", "--f-body": "initial" });
  return v as CSSProperties;
}

/** Monochrome templates (Bump Portrait) have no accent of their own: a picked accent tints the caption/label tier. */
export function bpAccent(design: Design | undefined): CSSProperties {
  const a = design?.palette?.accent;
  return (a && /^#[0-9a-f]{3,8}$/i.test(a) ? { "--t-muted": a } : {}) as CSSProperties;
}
