import { F as CF, FONT_VARS } from "../../celebrate/_shared/fonts";

// Role-aware font stacks for the business, events and holidays groups (they paint with the celebrate faces).
// FONT CONVENTION (src/templates/_kit/fonts.tsx): headings read var(--f-display, own), flourishes
// var(--f-script, own), running text / small labels var(--f-body, own). With no custom pairing the
// variables are `initial`, so every stack falls back to exactly the template's own face.
export type FontRole = "display" | "script" | "body";

/** Re-wrap a stack's leading face so it follows the chosen pairing's `role`. Idempotent. */
export function role(stack: string, r: FontRole): string {
  const wrapped = /^var\(--f-(?:display|script|body), (var\(--[\w-]+\))\)/.exec(stack);
  if (wrapped) return `var(--f-${r}, ${wrapped[1]})${stack.slice(wrapped[0].length)}`;
  const bare = /^var\(--[\w-]+\)/.exec(stack);
  return bare ? `var(--f-${r}, ${bare[0]})${stack.slice(bare[0].length)}` : stack;
}

export { FONT_VARS };
export const F = {
  ...CF,
  fraun: role(CF.fraun, "display"),
  // Cinzel is used for small spaced-out labels: those follow the pairing's body face; cinzelD for headings.
  cinzel: role(CF.cinzel, "body"),
  cinzelD: role(CF.cinzel, "display"),
  // Cormorant paragraphs (story, extra info) follow the body face; F.corm (display) stays for leads/titles.
  cormB: role(CF.corm, "body"),
} as const;
