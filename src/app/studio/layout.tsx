import { SupportHeart } from "@/components/SupportHeart";
import { UiLangProvider } from "@/components/UiLang";
import { uiLang } from "@/lib/ui-lang";

// The studio speaks the language of the festivelle.love page the visitor came from (lib/ui-lang.ts).
export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <UiLangProvider lang={await uiLang()}>
      {children}
      <SupportHeart lift />
    </UiLangProvider>
  );
}
