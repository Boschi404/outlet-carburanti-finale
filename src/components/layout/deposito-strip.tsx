"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Warehouse, ArrowRight } from "lucide-react";

export function DepositoStrip() {
  const t = useTranslations("deposito");
  const pathname = usePathname();

  // Sulle pagine hub e deposito il banner sarebbe ridondante.
  if (pathname.startsWith("/hub") || pathname.startsWith("/deposito")) return null;

  return (
    <div className="hidden border-b border-[#E2BD08]/40 bg-[#FBF0CF] md:block">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 text-sm sm:px-6">
        <Warehouse className="h-4 w-4 shrink-0 text-[#007A33]" aria-hidden="true" />
        <span className="font-semibold">{t("title")}</span>
        <span className="text-[#55605A]">Via Umbria 14, Segrate (MI) — 02 2160 371</span>
        <Link href="/deposito" className="ml-auto inline-flex items-center gap-1 font-semibold text-[#007A33] hover:underline">
          {t("stripCta")} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
