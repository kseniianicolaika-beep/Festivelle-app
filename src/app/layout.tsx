import type { Metadata } from "next";
import { Abril_Fatface, Bad_Script, Bodoni_Moda, Caveat, Cinzel, Comfortaa, Cormorant_Garamond, DM_Serif_Display, EB_Garamond, Forum, Fraunces, Great_Vibes, Inter, Italiana, Josefin_Sans, Jost, Libre_Baskerville, Lora, Marcellus, Marck_Script, Montserrat, Nunito, Parisienne, Pinyon_Script, Playfair_Display, Poiret_One, Rozha_One, Space_Grotesk, Tenor_Sans, Tiro_Devanagari_Hindi, Unbounded, Yeseva_One } from "next/font/google";
import { BRAND } from "@/lib/brand";
import { Analytics } from "@/components/Analytics";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "cyrillic"] });
const cormorant = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin", "cyrillic"], weight: ["300", "400", "500", "600"], style: ["normal", "italic"] });
// The logo face (matches festivelle.love). Latin only — the wordmark is always "Festivelle".
const parisienne = Parisienne({ variable: "--font-parisienne", subsets: ["latin"], weight: "400" });
const script = Marck_Script({ variable: "--font-script", subsets: ["latin", "cyrillic"], weight: "400" });
// Template font pairings (src/lib/fonts.ts). Not preloaded — the browser fetches a face only when a template uses it.
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin", "cyrillic"], style: ["normal", "italic"], preload: false });
const badscript = Bad_Script({ variable: "--font-badscript", subsets: ["latin", "cyrillic"], weight: "400", preload: false });
const forum = Forum({ variable: "--font-forum", subsets: ["latin", "cyrillic"], weight: "400", preload: false });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin", "cyrillic"], weight: ["300", "400", "500"], preload: false });
const lora = Lora({ variable: "--font-lora", subsets: ["latin", "cyrillic"], style: ["normal", "italic"], preload: false });
const comfortaa = Comfortaa({ variable: "--font-comfortaa", subsets: ["latin", "cyrillic"], preload: false });
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin", "cyrillic"], weight: ["300", "500"], preload: false });
const rozha = Rozha_One({ variable: "--font-rozha", subsets: ["latin", "devanagari"], weight: "400", preload: false });
// The wider pairing library (2026-12). Latin-only faces sit in front of a Cyrillic cousin in each stack (fonts.ts).
const bodoni = Bodoni_Moda({ variable: "--font-bodoni", subsets: ["latin"], style: ["normal", "italic"], preload: false });
const vibes = Great_Vibes({ variable: "--font-vibes", subsets: ["latin", "cyrillic"], weight: "400", preload: false });
const jost = Jost({ variable: "--font-jost", subsets: ["latin", "cyrillic"], weight: ["300", "400", "500"], preload: false });
const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], preload: false });
const pinyon = Pinyon_Script({ variable: "--font-pinyon", subsets: ["latin"], weight: "400", preload: false });
const garamond = EB_Garamond({ variable: "--font-garamond", subsets: ["latin", "cyrillic"], style: ["normal", "italic"], preload: false });
const italiana = Italiana({ variable: "--font-italiana", subsets: ["latin"], weight: "400", preload: false });
const josefin = Josefin_Sans({ variable: "--font-josefin", subsets: ["latin"], weight: ["300", "400", "600"], preload: false });
const dmserif = DM_Serif_Display({ variable: "--font-dmserif", subsets: ["latin"], weight: "400", style: ["normal", "italic"], preload: false });
const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], preload: false });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], style: ["normal", "italic"], preload: false });
const baskerville = Libre_Baskerville({ variable: "--font-baskerville", subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], preload: false });
const marcellus = Marcellus({ variable: "--font-marcellus", subsets: ["latin"], weight: "400", preload: false });
const tenor = Tenor_Sans({ variable: "--font-tenor", subsets: ["latin", "cyrillic"], weight: "400", preload: false });
const poiret = Poiret_One({ variable: "--font-poiret", subsets: ["latin", "cyrillic"], weight: "400", preload: false });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin", "cyrillic"], preload: false });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin", "cyrillic"], preload: false });
const abril = Abril_Fatface({ variable: "--font-abril", subsets: ["latin"], weight: "400", preload: false });
const yeseva = Yeseva_One({ variable: "--font-yeseva", subsets: ["latin", "cyrillic"], weight: "400", preload: false });
const pairingFaces = [bodoni, vibes, jost, cinzel, pinyon, garamond, italiana, josefin, dmserif, grotesk, fraunces, baskerville, marcellus, tenor, poiret, caveat, nunito, abril, yeseva].map((f) => f.variable).join(" ");
const deva = Tiro_Devanagari_Hindi({ variable: "--font-deva", subsets: ["devanagari", "latin"], weight: "400" });

export const metadata: Metadata = {
  title: { default: `${BRAND.name} — ${BRAND.tagline}`, template: `%s · ${BRAND.name}` },
  description: "Conversation-first invitations, websites, video invitations and greetings for weddings, birthdays, baby showers and every celebration.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable} ${script.variable} ${parisienne.variable} ${deva.variable} ${playfair.variable} ${badscript.variable} ${forum.variable} ${montserrat.variable} ${lora.variable} ${comfortaa.variable} ${unbounded.variable} ${rozha.variable} ${pairingFaces}`}>
      <body className="min-h-dvh">{children}<Analytics /></body>
    </html>
  );
}
