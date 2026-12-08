import type { ComponentType, ReactNode } from "react";
import type { Bespoke, BespokeGroup, CardProps, SiteProps } from "../../types";
import type { Design } from "@/lib/templates";

// Accent colour (visual editor → design.palette.accent) for the business, events and holidays groups.
// tplVars already maps it onto --t-accent, but each suite paints its names/headings with a hand-mixed metallic
// foil and some suites use gold as their accent. When an accent is chosen we re-tint those foils from
// --t-accent (keeping the shine animation) and, where gold IS the accent, point --t-gold at it too.
// With no accent chosen nothing here applies, so the default look is unchanged.
const FOILS = [
  "og-foil", "uv-gold", "ec-gold", "cn-gold",
  "evpk-foil", "evcd-foil", "evmt-foil", "evss-foil", "evmm-foil", "evfe-foil", "evpb-foil", "evkk-foil",
  "dp-foil", "mf-foil", "ed-foil", "ew-foil", "mc-foil",
].map((c) => `[data-tpl-accent] .${c}`).join(",");
const GOLD_IS_ACCENT = ["og-onyx", "ec-night", "cn-night"].map((c) => `[data-tpl-accent] .${c}`).join(",");
const CSS =
  `${FOILS}{background-image:linear-gradient(100deg,var(--t-accent) 0%,color-mix(in srgb,var(--t-accent) 45%,#fff) 30%,var(--t-accent) 55%,color-mix(in srgb,var(--t-accent) 70%,#000) 80%,var(--t-accent) 100%)!important;-webkit-background-clip:text;background-clip:text;color:transparent}` +
  `${GOLD_IS_ACCENT}{--t-gold:var(--t-accent)!important}`;

const hasAccent = (d?: Design) => !!d?.palette?.accent && /^#[0-9a-f]{3,8}$/i.test(d.palette.accent);

export function AccentScope({ design, children }: { design?: Design; children: ReactNode }) {
  if (!hasAccent(design)) return <>{children}</>;
  return (
    <div data-tpl-accent="" style={{ display: "contents" }}>
      <style href="tpl-accent-foils" precedence="default">{CSS}</style>
      {children}
    </div>
  );
}

function wrap<P extends { design?: Design }>(C: ComponentType<P>): ComponentType<P> {
  const W = (p: P) => <AccentScope design={p.design}><C {...p} /></AccentScope>;
  W.displayName = `Accent(${C.displayName ?? C.name ?? "Template"})`;
  return W;
}

/** Wrap every site + card of a group so a chosen accent colour is visible everywhere. */
export function withAccent(group: BespokeGroup): BespokeGroup {
  return Object.fromEntries(Object.entries(group).map(([id, b]) => [id, { ...b, site: wrap<SiteProps>(b.site), card: wrap<CardProps>(b.card) } satisfies Bespoke]));
}
