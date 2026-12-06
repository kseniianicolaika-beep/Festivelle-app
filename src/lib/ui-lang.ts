import { cookies, headers } from "next/headers";

// The studio's own language (buttons, AI Creator replies) — separate from the language guests read on a celebration.
// Follows the language of the festivelle.love page the visitor came from (fv-lang cookie on .festivelle.love, or
// ?lang= on /start and /auth links), then the browser. Users can switch in the studio menu (same cookie).
export type UiLang = "en" | "ru";
export const UI_LANG_COOKIE = "fv-lang";
export const isUiLang = (v: unknown): v is UiLang => v === "en" || v === "ru";

export async function uiLang(explicit?: string | null): Promise<UiLang> {
  if (isUiLang(explicit)) return explicit;
  const h = await headers();
  // Set by src/proxy.ts from ?lang= on this very request (the cookie it sets only arrives on the next one).
  const q = h.get("x-fv-lang");
  if (isUiLang(q)) return q;
  const c = (await cookies()).get(UI_LANG_COOKIE)?.value;
  if (isUiLang(c)) return c;
  const al = (h.get("accept-language") ?? "").toLowerCase();
  return al.startsWith("ru") ? "ru" : "en";
}

/** Server-side picker: const t = tr(await uiLang()); t("Save", "Сохранить"). */
export const tr = (lang: UiLang) => (en: string, ru: string) => (lang === "ru" ? ru : en);
