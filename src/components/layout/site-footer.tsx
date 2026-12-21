import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { FacebookIcon, InstagramIcon } from "@/components/layout/brand-icons";
import { COMPANY, STATIONS, URGENT_PHONE } from "@/lib/site";
import { Clock, MapPin } from "lucide-react";

function SectionTitle({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-yellow" aria-hidden="true" />
      <h2 className="font-mono text-[11px] font-bold uppercase tracking-widest text-white">
        {children}
      </h2>
    </div>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center text-sm text-white underline-offset-4 hover:underline hover:decoration-white/50"
    >
      {children}
    </Link>
  );
}

function TextLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} className={`inline-flex min-h-11 items-center text-white underline-offset-4 hover:underline hover:decoration-white/50 ${className}`}>
      {children}
    </a>
  );
}

export function SiteFooter() {
  const t = useTranslations("footer");
  const nav = useTranslations("nav");
  const common = useTranslations("Common");

  return (
    <footer
      className="relative mt-10 overflow-hidden text-white"
      style={{
        backgroundImage:
          "linear-gradient(100deg, rgba(0,66,31,.84) 0%, rgba(0,90,38,.82) 50%, rgba(107,81,0,.88) 100%), url('/images/umbria-sera.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="h-1 w-full bg-yellow" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-2 gap-x-8 gap-y-8 px-4 py-9 sm:px-6 lg:grid-cols-12 lg:gap-x-10 lg:py-11">
        {/* Brand e società */}
        <div className="col-span-2 lg:col-span-4">
          <div className="flex items-center gap-3">
            <Image
              src="/images/logo-transparent.png"
              alt=""
              width={425}
              height={368}
              className="h-12 w-12 shrink-0 object-contain"
            />
            <span className="font-display text-lg font-bold leading-tight tracking-tight">
              OUTLET CARBURANTI
            </span>
          </div>
          <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-white">
            Segrate (MI)
          </p>

          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white">
            {t("brandLine")}
          </p>

          <p className="mt-5 font-mono text-[10px] uppercase tracking-widest text-white">
            {t("follow")}
          </p>
          <div className="mt-1 flex items-center gap-2">
            <a
              href={COMPANY.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 transition-colors hover:border-white hover:bg-white hover:text-ink"
            >
              <FacebookIcon size={17} />
            </a>
            <a
              href={COMPANY.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 transition-colors hover:border-white hover:bg-white hover:text-ink"
            >
              <InstagramIcon size={17} />
            </a>
          </div>

          <div className="mt-5 border-t border-white/20 pt-3 text-xs leading-relaxed text-white">
            <p className="font-semibold">{t("companyLine")}</p>
            <p>{t("vatLine")}</p>
            <p>{t("registeredLine")}</p>
            <p className="mt-2">{t("noTrackers")}</p>
          </div>
        </div>

        {/* Contatti */}
        <div className="lg:col-span-3">
          <SectionTitle>{t("contactsTitle")}</SectionTitle>
          <ul className="mt-2 divide-y divide-white/15">
            {STATIONS.map((s) => (
              <li key={s.id} className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 py-1.5">
                <span className="text-xs text-white">{s.name}</span>
                <TextLink href={s.phoneHref} className="text-sm font-semibold">
                  {s.phone}
                </TextLink>
              </li>
            ))}
          </ul>

          <div className="mt-4 border-t border-white/20 pt-3">
            <p className="font-mono text-[10px] uppercase tracking-widest text-white">{t("urgent")}</p>
            <TextLink href={URGENT_PHONE.href} className="text-sm font-bold">
              {URGENT_PHONE.label}
            </TextLink>
            <p className="text-xs text-white">{t("urgentHint")}</p>
          </div>

          <div className="mt-4 border-t border-white/20 pt-3">
            <p className="font-mono text-[10px] uppercase tracking-widest text-white">{t("emailLabel")}</p>
            <ul className="mt-1">
              {COMPANY.emails.map((email) => (
                <li key={email}>
                  <TextLink href={`mailto:${email}`} className="break-all text-sm">
                    {email}
                  </TextLink>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Pagine e normativa */}
        <div className="lg:col-span-2">
          <SectionTitle>{t("linksTitle")}</SectionTitle>
          <ul className="mt-2 grid gap-x-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <li><NavLink href="/">{nav("home")}</NavLink></li>
            <li><NavLink href="/chi-siamo">{nav("about")}</NavLink></li>
            <li><NavLink href="/contatti">{nav("contacts")}</NavLink></li>
            <li><NavLink href="/informazioni">{nav("info")}</NavLink></li>
            <li><NavLink href="/fatturazione">{nav("invoicing")}</NavLink></li>
            <li><NavLink href="/deposito">{t("depot")}</NavLink></li>
            <li><NavLink href="/hub">{t("hub")}</NavLink></li>
          </ul>

          <SectionTitle className="mt-5">{t("legalNav")}</SectionTitle>
          <ul className="mt-2 grid gap-x-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <li><NavLink href="/privacy-policy">{t("privacy")}</NavLink></li>
            <li><NavLink href="/cookie-policy">{t("cookie")}</NavLink></li>
          </ul>
        </div>

        {/* Impianti */}
        <div className="col-span-2 lg:col-span-3">
          <SectionTitle>{t("stationsTitle")}</SectionTitle>
          <ul className="mt-2 divide-y divide-white/15">
            {STATIONS.map((s) => (
              <li key={s.id} className="py-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="font-display text-sm font-semibold">{s.name}</p>
                  <p className="text-[10px] uppercase tracking-wide text-white">
                    {s.kind === "servito" ? common("served") : common("selfService")}
                  </p>
                </div>
                <p className="mt-0.5 text-xs text-white">{s.fullAddress}</p>
                <p className="mt-1 flex items-start gap-1.5 text-xs text-white">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {s.hours}
                </p>
                <a
                  href={s.maps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-white underline-offset-4 hover:underline"
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {t("directions")}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-white">{t("priceNote")}</p>
          <p className="mt-1 text-xs text-white">
            {common("allDays")} · {common("served")} + {common("selfService")}
          </p>
        </div>
      </div>

      <div className="relative flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-white/20 px-4 py-3 text-xs text-white">
        <span>© {new Date().getFullYear()} {t("companyLine")}</span>
        <span>{t("rights")}</span>
      </div>
    </footer>
  );
}
