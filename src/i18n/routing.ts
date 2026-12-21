import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["it", "en", "sl"],
  defaultLocale: "it",
  localePrefix: "always",
  // Sito di default in italiano: nessuna negoziazione tramite Accept-Language.
  // L'inglese si raggiunge solo con lo switch esplicito o con /en.
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];
