"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { usePathname } from "@/i18n/navigation";
import { ArrowUpRight, Fuel, Menu, Phone, Warehouse, X } from "lucide-react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";

const SITE_NAV = [
  { href: "/", key: "home" },
  { href: "/chi-siamo", key: "about" },
  { href: "/contatti", key: "contacts" },
  { href: "/informazioni", key: "info" },
  { href: "/fatturazione", key: "invoicing" },
] as const;

const DEPOT_SECTIONS = [
  { href: "#cos-e", key: "navOverview" },
  { href: "#extra-reti", key: "navExtra" },
  { href: "#operativo", key: "navOperational" },
  { href: "#contatti", key: "navContacts" },
  { href: "#orari", key: "navHours" },
] as const;

const PHONE_HREF = "tel:+39022160371";
const PHONE_LABEL = "02 2160 371";

type HeaderVariant = "site" | "deposito";

export function SiteHeader({ variant = "site" }: { variant?: HeaderVariant }) {
  const tNav = useTranslations("nav");
  const tDepot = useTranslations("deposito");
  const common = useTranslations("Common");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const onDepot = variant === "deposito";

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 4);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Sul sito il tasto porta al deposito, nella pagina deposito riporta ai distributori.
  const BranchIcon = onDepot ? Fuel : Warehouse;
  const branchHref = onDepot ? "/" : "/deposito";
  const branchLabel = onDepot ? common("distributorLink") : common("depotLink");
  const callLabel = common("callNow") || "Chiama";

  return (
    <header
      className={`sticky top-0 z-50 border-b border-line bg-white transition-shadow ${
        scrolled ? "shadow-[0_6px_24px_rgba(20,26,22,0.10)]" : ""
      }`}
    >
      <div className="h-1.5 w-full bg-[#E2BD08]" aria-hidden="true" />
      <div className="h-1 w-full bg-[#007A33]" aria-hidden="true" />

      <div className="mx-auto flex h-[68px] max-w-7xl items-center gap-2 px-3 sm:h-[80px] sm:gap-3 sm:px-6">
        <Link
          href="/hub"
          className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5"
          aria-label="Outlet Carburanti — hub"
        >
          <Image
            src="/images/logo-transparent.png"
            alt=""
            width={425}
            height={368}
            priority
            className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14"
          />
          <span className="flex flex-col leading-none whitespace-nowrap">
            <span className="font-display text-[0.92rem] font-semibold tracking-tight text-ink sm:text-xl lg:text-[1.5rem]">
              OUTLET CARBURANTI
            </span>
            <span className="mt-0.5 font-mono text-[10px] text-green sm:mt-1 sm:text-[11px]">
              SEGRATE (MI)
            </span>
          </span>
        </Link>

        <nav
          className="ml-2 hidden items-center gap-0.5 xl:ml-4 xl:flex xl:gap-1"
          aria-label={onDepot ? "Navigazione deposito" : "Navigazione principale"}
        >
          {onDepot
            ? DEPOT_SECTIONS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-eggshell xl:px-3"
                >
                  {tDepot(item.key)}
                </a>
              ))
            : SITE_NAV.map((item) => {
                const active =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors xl:px-3 ${
                      active
                        ? "bg-green-soft font-semibold text-green"
                        : "text-ink hover:bg-eggshell"
                    }`}
                  >
                    {tNav(item.key)}
                  </Link>
                );
              })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href={branchHref}
            className="hidden min-h-11 items-center gap-2 whitespace-nowrap rounded-xl border border-green/15 bg-green-soft px-3.5 py-2 text-sm font-semibold text-green transition-colors hover:bg-[#d7ebde] md:inline-flex"
          >
            <BranchIcon className="h-4 w-4" aria-hidden="true" />
            {branchLabel}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <div className="hidden sm:block">
            <LanguageSwitcher variant="dropdown" />
          </div>

          <a
            href={PHONE_HREF}
            className="hidden min-h-11 items-center gap-2 whitespace-nowrap rounded-xl bg-green px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-deep xl:inline-flex"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            {PHONE_LABEL}
          </a>

          <a
            href={PHONE_HREF}
            aria-label={`${callLabel} ${PHONE_LABEL}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-green text-white transition-colors hover:bg-green-deep xl:hidden"
          >
            <Phone className="h-[18px] w-[18px]" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-ink transition-colors hover:bg-eggshell xl:hidden"
            aria-expanded={open}
            aria-label={
              open
                ? common("closeMenu") || "Chiudi menu"
                : common("openMenu") || "Apri menu"
            }
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          className="max-h-[calc(100dvh-68px)] overflow-y-auto border-t border-line bg-white px-4 py-3 shadow-[0_16px_32px_rgba(20,26,22,0.12)] xl:hidden"
          aria-label={onDepot ? "Navigazione deposito mobile" : "Navigazione mobile"}
        >
          <div className="flex flex-col gap-0.5">
            {onDepot
              ? DEPOT_SECTIONS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center rounded-xl px-3 py-2.5 text-base font-medium text-ink transition-colors hover:bg-eggshell"
                  >
                    {tDepot(item.key)}
                  </a>
                ))
              : SITE_NAV.map((item) => {
                  const active =
                    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 items-center rounded-xl px-3 py-2.5 text-base transition-colors ${
                        active
                          ? "bg-green-soft font-semibold text-green"
                          : "font-medium text-ink hover:bg-eggshell"
                      }`}
                    >
                      {tNav(item.key)}
                    </Link>
                  );
                })}
          </div>

          <div className="mt-3 space-y-3 border-t border-line pt-3">
            <Link
              href={branchHref}
              onClick={() => setOpen(false)}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-green/15 bg-green-soft px-4 py-3 text-base font-semibold text-green transition-colors hover:bg-[#d7ebde]"
            >
              <BranchIcon className="h-4 w-4" aria-hidden="true" />
              {branchLabel}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <LanguageSwitcher variant="inline" />

            <a
              href={PHONE_HREF}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-green px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-green-deep"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {callLabel} {PHONE_LABEL}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
