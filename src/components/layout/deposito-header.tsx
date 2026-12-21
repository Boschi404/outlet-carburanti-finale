"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight, Menu, Phone, X } from "lucide-react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";

const SECTIONS = [
  { href: "#cos-e", key: "navOverview" },
  { href: "#extra-reti", key: "navExtra" },
  { href: "#operativo", key: "navOperational" },
  { href: "#contatti", key: "navContacts" },
  { href: "#orari", key: "navHours" },
] as const;

export function DepositoHeader() {
  const t = useTranslations("deposito");
  const common = useTranslations("Common");
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white">
      <div className="h-1.5 w-full bg-[#E2BD08]" aria-hidden="true" />
      <div className="h-1 w-full bg-[#007A33]" aria-hidden="true" />

      <div className="mx-auto flex h-[84px] max-w-7xl items-center gap-2 px-3 sm:h-[108px] sm:gap-3 sm:px-6">
        <Link
          href="/hub"
          className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3"
          aria-label="Outlet Carburanti — hub"
        >
          <Image
            src="/images/logo-transparent.png"
            alt=""
            width={425}
            height={368}
            priority
            className="h-14 w-14 shrink-0 object-contain sm:h-20 sm:w-20"
          />
          <span className="flex flex-col leading-none whitespace-nowrap">
            <span className="font-display text-[1rem] font-semibold tracking-tight text-[#141A16] sm:text-2xl lg:text-[1.7rem]">
              OUTLET CARBURANTI
            </span>
            <span className="mt-1 font-mono text-[11px] text-[#007A33] sm:text-xs">SEGRATE (MI)</span>
          </span>
        </Link>

        <nav className="ml-2 hidden items-center gap-1 lg:flex xl:ml-6" aria-label="Navigazione deposito">
          {SECTIONS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-[#141A16] hover:bg-[#F4F5F1]"
            >
              {t(item.key)}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href="/"
            className="hidden min-h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#007A33] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005824] md:flex"
          >
            {common("distributorLink") || "Distributore"}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <div className="hidden sm:block">
            <LanguageSwitcher compact />
          </div>
          <a
            href="tel:+39022160371"
            className="hidden min-h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#D5DBD4] px-4 py-2.5 text-sm font-semibold text-[#141A16] xl:flex"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            02 2160 371
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#D5DBD4] lg:hidden"
            aria-expanded={open}
            aria-label={open ? (common("closeMenu") || "Chiudi menu") : (common("openMenu") || "Apri menu")}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          className="border-t border-white/50 bg-white/75 px-4 py-3 shadow-lg backdrop-blur-xl lg:hidden"
          aria-label="Navigazione deposito mobile"
        >
          {SECTIONS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block min-h-11 whitespace-nowrap rounded-lg px-3 py-3 text-center text-base font-medium hover:bg-eggshell"
            >
              {t(item.key)}
            </a>
          ))}
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#007A33] px-3 py-3 text-center text-base font-semibold text-white"
          >
            {common("distributorLink") || "Distributore"}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <div className="px-3 py-2">
            <LanguageSwitcher />
          </div>
        </nav>
      )}
    </header>
  );
}
