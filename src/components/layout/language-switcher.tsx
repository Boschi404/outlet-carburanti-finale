"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronDown, Globe } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

const LOCALES: Array<{
  id: Locale;
  labelKey: "languageIt" | "languageEn" | "languageSl";
  short: string;
}> = [
  { id: "it", labelKey: "languageIt", short: "IT" },
  { id: "en", labelKey: "languageEn", short: "EN" },
  { id: "sl", labelKey: "languageSl", short: "SL" },
];

function FlagIt() {
  return (
    <svg viewBox="0 0 30 20" aria-hidden="true" className="h-4 w-6 shrink-0 rounded-[2px] shadow-sm">
      <rect width="30" height="20" fill="#fff" />
      <rect width="10" height="20" fill="#009246" />
      <rect x="20" width="10" height="20" fill="#CE2B37" />
    </svg>
  );
}

function FlagGb() {
  return (
    <svg viewBox="0 0 30 20" aria-hidden="true" className="h-4 w-6 shrink-0 rounded-[2px] shadow-sm">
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
    <svg viewBox="0 0 30 20" aria-hidden="true" className="h-4 w-6 shrink-0 rounded-[2px] shadow-sm">
      <rect width="30" height="20" fill="#fff" />
      <rect y="7" width="30" height="6" fill="#000095" />
      <rect y="13" width="30" height="7" fill="#DE3830" />
      <circle cx="10" cy="10" r="3" fill="#fff" />
      <path d="M10 6l1 2h2l-1.5 1.5.5 2-2-1-2 1 .5-2L7 8h2z" fill="#000095" />
    </svg>
  );
}

const FLAGS = { it: FlagIt, en: FlagGb, sl: FlagSi } as const;

type LanguageSwitcherProps = {
  /**
   * "dropdown": pulsante compatto (globo + codice lingua) con menu a tendina.
   * "inline": tre riquadri con bandiera e nome completo, per il menu mobile.
   */
  variant?: "dropdown" | "inline";
};

export function LanguageSwitcher({ variant = "dropdown" }: LanguageSwitcherProps) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("Common");
  const current = LOCALES.find((item) => item.id === locale) ?? LOCALES[0];
  const label = t("switchLanguage") || "Cambia lingua";
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (variant === "inline") {
    return (
      <div role="group" aria-label={label} className="grid grid-cols-3 gap-1.5">
        {LOCALES.map((item) => {
          const Flag = FLAGS[item.id];
          const active = locale === item.id;
          return (
            <Link
              key={item.id}
              href={pathname}
              locale={item.id}
              aria-current={active ? "true" : undefined}
              className={`flex min-h-[60px] flex-col items-center justify-center gap-1.5 rounded-xl border px-1.5 py-2 text-center text-xs font-semibold transition-colors ${
                active
                  ? "border-green/30 bg-green-soft text-green"
                  : "border-line bg-white text-ink hover:bg-eggshell"
              }`}
            >
              <Flag />
              <span>{t(item.labelKey)}</span>
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${label}: ${t(current.labelKey)}`}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-white px-2.5 text-sm font-semibold text-ink transition-colors hover:bg-eggshell"
      >
        <Globe className="h-4 w-4 text-green" aria-hidden="true" />
        <span className="font-mono text-xs font-semibold tracking-wide" aria-hidden="true">
          {current.short}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-muted transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="menu"
          aria-label={label}
          className="absolute right-0 top-full z-50 mt-2 w-48 rounded-xl border border-line bg-white p-1.5 shadow-[0_12px_32px_rgba(20,26,22,0.14)]"
        >
          {LOCALES.map((item) => {
            const Flag = FLAGS[item.id];
            const active = locale === item.id;
            return (
              <li key={item.id} role="none">
                <Link
                  href={pathname}
                  locale={item.id}
                  role="menuitem"
                  aria-current={active ? "true" : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-11 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors ${
                    active
                      ? "bg-green-soft font-semibold text-green"
                      : "text-ink hover:bg-eggshell"
                  }`}
                >
                  <Flag />
                  <span>{t(item.labelKey)}</span>
                  {active && <Check className="ml-auto h-4 w-4 text-green" aria-hidden="true" />}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
