"use client";
import { createContext, useContext, useMemo } from "react";

// Client side of src/lib/ui-lang.ts. Wrap a page in <UiLangProvider lang={await uiLang()}> and use
//   const { lang, t } = useUiLang();  t("Save", "Сохранить")
export type UiLang = "en" | "ru";
const Ctx = createContext<UiLang>("en");

export function UiLangProvider({ lang, children }: { lang: UiLang; children: React.ReactNode }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}

export function useUiLang() {
  const lang = useContext(Ctx);
  // Memoised so `t` is stable and safe in hook dependency lists.
  return useMemo(() => ({ lang, ru: lang === "ru", t: (en: string, ru: string) => (lang === "ru" ? ru : en) }), [lang]);
}

/** Switch the studio language (cookie shared with festivelle.love where possible) and reload. */
export function setUiLang(lang: UiLang) {
  const domain = /(^|\.)festivelle\.love$/.test(location.hostname) ? "; domain=.festivelle.love" : "";
  document.cookie = `fv-lang=${lang}; path=/; max-age=31536000; samesite=lax${domain}${location.protocol === "https:" ? "; secure" : ""}`;
  location.reload();
}
