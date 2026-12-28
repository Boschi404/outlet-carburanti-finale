"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";

const STORAGE_KEY = "oc-cookie-consent";
const listeners = new Set<() => void>();
let cachedConsent: string | null = null;

function readConsent(): string | null {
  if (cachedConsent) return cachedConsent;
  try {
    cachedConsent = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    cachedConsent = null;
  }
  return cachedConsent;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function dismiss() {
  cachedConsent = new Date().toISOString();
  try {
    window.localStorage.setItem(STORAGE_KEY, cachedConsent);
  } catch {
    // Storage non disponibile: il banner resta chiuso per questa visita.
  }
  listeners.forEach((listener) => listener());
}

export function CookieBanner() {
  const t = useTranslations("cookieBanner");
  const consent = useSyncExternalStore(
    subscribe,
    readConsent,
    () => "ssr",
  );
  if (consent) return null;
  return (
    <div role="status" className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#D5DBD4] bg-white p-4 shadow-lg">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4">
        <p className="min-w-[240px] flex-1 text-sm text-[#55605A]">
          {t("text") || "Questo sito usa solo cookie tecnici necessari al funzionamento. Nessun tracciamento pubblicitario."}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={dismiss} className="rounded-lg border border-[#D5DBD4] px-4 py-2.5 text-sm font-semibold min-h-11">
            {t("reject") || "Solo essenziali"}
          </button>
          <button type="button" onClick={dismiss} className="rounded-lg bg-[#007A33] px-4 py-2.5 text-sm font-semibold text-white min-h-11">
            {t("accept") || "Va bene"}
          </button>
        </div>
      </div>
    </div>
  );
}
