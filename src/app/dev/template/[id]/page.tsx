import { notFound } from "next/navigation";
import { templateById } from "@/lib/catalog";
import { themeById } from "@/lib/themes";
import { isKind, type Kind } from "@/lib/templates";
import { sampleProfile } from "@/components/templates/TemplatePreview";
import { WeddingSite } from "@/components/WeddingSite";
import { Paper } from "@/components/designs/Paper";

// DEV ONLY: render any catalog template with its sample names for visual review/screenshots.
// /dev/template/<id>?kind=website|invite|save|story|thankyou|greeting&compact=1&lang=en|ru (sample + guest words)&font=<pair id>
export default async function DevTemplate({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ kind?: string; compact?: string; photo?: string; lang?: string; font?: string }> }) {
  if (process.env.NODE_ENV === "production" && process.env.DEV_PREVIEW !== "1") notFound();
  const t = templateById((await params).id);
  if (!t) notFound();
  const sp = await searchParams;
  const kind: Kind = isKind(sp.kind) ? sp.kind : "website";
  const p = sampleProfile(t, sp.lang === "ru" ? "ru" : "en");
  const theme = themeById(t.theme);
  const design = { template: t.id, motif: t.motif, fonts: sp.font || t.fonts }; // &font=<pair id> previews a custom font
  const photo = sp.photo ?? "https://images.unsplash.com/photo-1519741497674-611481863552?w=1600&q=80";
  if (kind === "website") return <WeddingSite profile={p} theme={theme} design={design} layout={t.siteLayout} heroUrl={photo} compact={sp.compact === "1"}><div className="rounded-2xl border p-6 text-center">[RSVP form]</div></WeddingSite>;
  return (
    <main className="grid min-h-dvh place-items-center bg-neutral-200 p-8">
      <div className="w-[min(92vw,520px)]"><Paper kind={kind} layout={t.paperLayout} profile={p} theme={theme} design={design} photoUrl={photo} /></div>
    </main>
  );
}
