"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

export function CookieBanner() {
  const t = useTranslations("cookieBanner");
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <div role="status" className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#D5DBD4] bg-white p-4 shadow-lg">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4">
        <p className="min-w-[240px] flex-1 text-sm text-[#55605A]">
          {t("text") || "Questo sito usa solo cookie tecnici necessari al funzionamento. Nessun tracciamento pubblicitario."}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => setVisible(false)} className="rounded-lg border border-[#D5DBD4] px-4 py-2.5 text-sm font-semibold min-h-11">
            {t("reject") || "Solo essenziali"}
          </button>
          <button type="button" onClick={() => setVisible(false)} className="rounded-lg bg-[#007A33] px-4 py-2.5 text-sm font-semibold text-white min-h-11">
            {t("accept") || "Va bene"}
          </button>
        </div>
      </div>
    </div>
  );
}
