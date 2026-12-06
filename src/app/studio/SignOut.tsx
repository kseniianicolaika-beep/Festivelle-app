"use client";
import { authClient } from "@/lib/auth/client";
import { useUiLang } from "@/components/UiLang";

export function SignOut() {
  const { t } = useUiLang();
  return (
    <button onClick={async () => { await authClient.signOut(); window.location.href = "/auth/sign-in"; }} className="underline-offset-4 hover:text-wine hover:underline">
      {t("Sign out", "Выйти")}
    </button>
  );
}
