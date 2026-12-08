"use client";
import Link from "next/link";
import type { Workspace } from "@/lib/workspace";
import { WorkspaceSwitcher } from "@/components/WorkspaceSwitcher";
import { Wordmark } from "@/components/brand/Wordmark";
import { SignOut } from "./SignOut";
import { setUiLang, useUiLang } from "@/components/UiLang";

const TABS = [
  { id: "weddings", href: "/studio", label: "Celebrations", ru: "Праздники" },
  { id: "calendar", href: "/studio/calendar", label: "What’s next", ru: "Что впереди" },
  { id: "saved", href: "/studio/saved", label: "Saved templates", ru: "Сохранённые шаблоны" },
  { id: "library", href: "/studio/library", label: "Library", ru: "Медиатека" },
  { id: "contacts", href: "/studio/contacts", label: "Contacts", ru: "Контакты" },
  { id: "settings", href: "/studio/settings", label: "Workspace", ru: "Пространство" },
  { id: "billing", href: "/studio/billing", label: "Billing", ru: "Оплата" },
  { id: "partners", href: "/studio/vendors", label: "Vendors", ru: "Подрядчики" },
] as const;

// EN / RU switch for the studio itself (buttons, AI Creator). Guests' language is set per celebration.
export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, t } = useUiLang();
  return (
    <div role="group" aria-label={t("Studio language", "Язык студии")} className={`flex rounded-full border border-line-strong p-0.5 text-[10.5px] tracking-[.14em] ${className}`}>
      {(["en", "ru"] as const).map((l) => (
        <button key={l} type="button" onClick={() => l !== lang && setUiLang(l)} aria-pressed={l === lang} className={`rounded-full px-2 py-0.5 transition ${l === lang ? "bg-wine text-[#fbeee6]" : "text-muted hover:text-ink"}`}>{l.toUpperCase()}</button>
      ))}
    </div>
  );
}

// The studio's quiet masthead: wordmark + workspace on the left, a hairline tab rail, account on the right.
export function StudioNav({ current, list, email, admin, active }: { current: Workspace; list: Workspace[]; email: string; admin: boolean; active: (typeof TABS)[number]["id"] }) {
  const { ru, t } = useUiLang();
  return (
    <nav className="relative z-30 mx-auto max-w-[1320px] px-5 pt-5 md:px-10">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-4">
          <Link href="/studio" className="hidden shrink-0 sm:block" aria-label={t("Studio home", "Главная студии")}><Wordmark /></Link>
          <span className="hidden h-6 w-px bg-line-strong sm:block" />
          <WorkspaceSwitcher current={current} list={list} />
        </div>
        <div className="flex items-center gap-3 text-[13px] text-muted">
          {admin && <Link href="/admin" className="rounded-full border border-wine/30 px-3 py-1 text-[10px] tracking-[.24em] text-wine transition hover:bg-wine hover:text-[#fbeee6]">ADMIN</Link>}
          <LangSwitch />
          <span className="hidden max-w-[220px] truncate lg:inline">{email}</span>
          <SignOut />
        </div>
      </div>
      <div className="scroll-hide mt-5 flex gap-7 overflow-x-auto border-b border-line-strong">
        {TABS.map((tab) => (
          <Link key={tab.id} href={tab.href} className={`relative whitespace-nowrap pb-3 text-[13.5px] transition ${active === tab.id ? "text-ink" : "text-muted hover:text-ink"}`}>
            {ru ? tab.ru : tab.label}
            {active === tab.id && <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-wine" />}
          </Link>
        ))}
      </div>
    </nav>
  );
}
