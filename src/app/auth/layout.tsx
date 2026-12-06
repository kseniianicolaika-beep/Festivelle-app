import { SupportHeart } from "@/components/SupportHeart";
import { UiLangProvider } from "@/components/UiLang";
import { uiLang } from "@/lib/ui-lang";

// ?lang= on auth links reaches uiLang() through the x-fv-lang header set in src/proxy.ts.
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <UiLangProvider lang={await uiLang()}>
      {children}
      <SupportHeart />
    </UiLangProvider>
  );
}
