"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

const LOCALES: Array<{ id: Locale; labelKey: "languageIt" | "languageEn" | "languageSl" }> = [
  { id: "it", labelKey: "languageIt" },
  { id: "en", labelKey: "languageEn" },
  { id: "sl", labelKey: "languageSl" },
];

function FlagIt() {
  return (
    <svg viewBox="0 0 30 20" aria-hidden="true" className="h-4 w-6 rounded-[2px] shadow-sm">
      <rect width="30" height="20" fill="#fff" />
      <rect width="10" height="20" fill="#009246" />
      <rect x="20" width="10" height="20" fill="#CE2B37" />
    </svg>
  );
}

function FlagGb() {
  return (
    <svg viewBox="0 0 30 20" aria-hidden="true" className="h-4 w-6 rounded-[2px] shadow-sm">
      <rect width="30" height="20" fill="#012169" />
      <path d="M0 0L30 20M30 0L0 20" stroke="#fff" strokeWidth="4" />
      <path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" strokeWidth="2" />
      <path d="M15 0V20M0 10H30" stroke="#fff" strokeWidth="6" />
      <path d="M15 0V20M0 10H30" stroke="#C8102E" strokeWidth="3" />
    </svg>
  );
}

function FlagSi() {
  return (
    <svg viewBox="0 0 30 20" aria-hidden="true" className="h-4 w-6 rounded-[2px] shadow-sm">
      <rect width="30" height="20" fill="#fff" />
      <rect y="7" width="30" height="6" fill="#000095" />
      <rect y="13" width="30" height="7" fill="#DE3830" />
      <circle cx="10" cy="10" r="3" fill="#fff" />
      <path d="M10 6l1 2h2l-1.5 1.5.5 2-2-1-2 1 .5-2L7 8h2z" fill="#000095" />
    </svg>
  );
}

const FLAGS = { it: FlagIt, en: FlagGb, sl: FlagSi } as const;

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("Common");

  return (
    <div
      className={`flex items-center gap-1 rounded-xl border border-line bg-white p-1 ${compact ? "" : "shadow-sm"}`}
      aria-label={t("switchLanguage") || "Language"}
    >
      {LOCALES.map(({ id, labelKey }) => {
        const Flag = FLAGS[id];
        const active = locale === id;
        return (
          <Link
            key={id}
            href={pathname}
            locale={id}
            aria-label={t(labelKey)}
            aria-current={active ? "true" : undefined}
            title={t(labelKey)}
            className={`flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2 transition-colors ${
              active ? "bg-green-soft ring-2 ring-green" : "hover:bg-eggshell"
            }`}
          >
            <Flag />
          </Link>
        );
      })}
    </div>
  );
}
