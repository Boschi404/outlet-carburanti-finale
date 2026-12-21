"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { usePathname } from "@/i18n/navigation";
import { Phone, Menu, X, Fuel, Warehouse } from "lucide-react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";

const NAV = [
  { href: "/", key: "home" },
  { href: "/chi-siamo", key: "about" },
  { href: "/contatti", key: "contacts" },
  { href: "/informazioni", key: "info" },
  { href: "/fatturazione", key: "invoicing" },
] as const;

export function SiteHeader() {
  const t = useTranslations("nav");
  const common = useTranslations("Common");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Nella pagina deposito il tasto porta ai distributori, e viceversa.
  const onDepot = pathname.startsWith("/deposito");
  const BranchIcon = onDepot ? Fuel : Warehouse;
  const branchHref = onDepot ? "/" : "/deposito";
  const branchLabel = onDepot ? common("distributorLink") : common("depotLink");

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

        <nav className="ml-2 hidden items-center gap-0.5 lg:flex xl:ml-6 xl:gap-1" aria-label="Navigazione principale">
          {NAV.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors xl:px-3 ${
                  active ? "bg-[#ECEEE8] text-[#007A33]" : "text-[#141A16] hover:bg-[#F4F5F1]"
                }`}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href={branchHref}
            className="hidden min-h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#D5DBD4] px-3 py-2 text-sm font-medium text-[#141A16] hover:bg-[#F4F5F1] md:flex"
          >
            <BranchIcon className="h-4 w-4 text-[#007A33]" aria-hidden="true" />
            {branchLabel || (onDepot ? "Distributore" : "Deposito")}
          </Link>
          <div className="hidden sm:block">
            <LanguageSwitcher compact />
          </div>
          <a
            href="tel:+39022160371"
            className="hidden min-h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#007A33] px-4 py-2.5 text-sm font-semibold text-white xl:flex"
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
          aria-label="Navigazione mobile"
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block whitespace-nowrap rounded-lg px-3 py-3 text-center text-base font-medium text-[#141A16] hover:bg-[#F4F5F1]"
            >
              {t(item.key)}
            </Link>
          ))}
          <Link
            href={branchHref}
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 py-3 text-center text-base font-medium"
          >
            <BranchIcon className="h-4 w-4" aria-hidden="true" /> {branchLabel || (onDepot ? "Distributore" : "Deposito")}
          </Link>
          <div className="px-3 py-2">
            <LanguageSwitcher />
          </div>
          <a
            href="tel:+39022160371"
            className="flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-3 text-base font-medium text-[#007A33]"
          >
            <Phone className="h-4 w-4" aria-hidden="true" /> 02 2160 371
          </a>
        </nav>
      )}
    </header>
  );
}
