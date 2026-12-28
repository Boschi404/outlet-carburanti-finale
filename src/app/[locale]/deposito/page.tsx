import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { AnimatedTitle, Fade, Reveal } from "@/components/motion/Reveal";
import { COMPANY, STATIONS } from "@/lib/site";
import {
  ArrowRight,
  Building2,
  Check,
  Clock,
  Fuel,
  Mail,
  MapPin,
  Phone,
  Quote,
  Warehouse,
} from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "deposito" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default async function DepositoPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("deposito");
  const station = STATIONS[0];
  const quoteMailto = `mailto:ordini@outletcarburanti.it?subject=${encodeURIComponent(
    t("quoteSubject"),
  )}`;

  const stats = [
    { value: t("stat1Value"), label: t("stat1Label") },
    { value: t("stat2Value"), label: t("stat2Label") },
    { value: t("stat3Value"), label: t("stat3Label") },
  ];
  const products = [t("product1"), t("product2")];
  const services = [t("service1"), t("service2"), t("service3"), t("service4")];
  const paragraphs = [t("p2"), t("p3"), t("p4"), t("p5"), t("p6"), t("p7")];
  const hours = [
    { label: t("hoursWeekLabel"), value: t("hoursWeekValue") },
    { label: t("hoursSatLabel"), value: t("hoursSatValue") },
    { label: t("hoursSunLabel"), value: t("hoursSunValue") },
  ];

  return (
    <>
      {/* HERO */}
      <section className="wash-ink border-b-4 border-ink bg-ink text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
          <AnimatedTitle
            text={t("heroTitle")}
            highlight={["deposito", "depot", "skladišče"]}
            className="font-display max-w-4xl text-4xl leading-[1.02] sm:text-5xl lg:text-6xl"
          />
          <Fade delay={0.4}>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
              {t("heroSubtitle")}
            </p>
          </Fade>
          <Fade delay={0.55}>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={quoteMailto}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-yellow px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-[#e0a70f]"
              >
                {t("heroCta")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#sede"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/60 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-white/10"
              >
                {t("heroSecondaryCta")}
              </a>
            </div>
          </Fade>
          <Fade delay={0.65}>
            <dl className="mt-10 grid max-w-4xl grid-cols-1 gap-x-6 gap-y-6 border-t border-white/25 pt-7 sm:grid-cols-3">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse gap-1">
                  <dt className="text-xs font-medium leading-snug text-white/80 sm:text-sm">
                    {stat.label}
                  </dt>
                  <dd className="font-display text-3xl font-semibold text-yellow sm:text-4xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Fade>
        </div>
      </section>

      {/* STORIA E PROFILO */}
      <section id="deposito" className="scroll-mt-28 border-b border-line bg-white py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-16">
          <Reveal>
            <h2 className="font-display text-3xl leading-tight sm:text-5xl">
              {t("overviewTitle")}
            </h2>
            <p className="mt-6 max-w-[54ch] text-lg font-medium leading-relaxed text-ink sm:text-xl">
              {t("lead")}
            </p>
            <div className="mt-6 max-w-[56ch] space-y-5 text-base leading-relaxed text-muted sm:text-lg">
              {paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lg:sticky lg:top-28">
            <figure className="rounded-[14px] bg-bone p-6 sm:p-8">
              <Quote className="h-8 w-8 text-yellow" aria-hidden="true" />
              <blockquote className="font-display mt-4 text-xl font-semibold leading-snug text-ink text-pretty sm:text-2xl">
                {t("closing")}
              </blockquote>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* PRODOTTI E SERVIZI */}
      <section id="servizi" className="scroll-mt-28 border-b border-line bg-bone py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <h2 className="font-display text-3xl leading-tight sm:text-5xl">
              {t("servicesTitle")}
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <Reveal className="rounded-[14px] border border-line bg-white p-6 sm:p-8">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-soft text-green-deep">
                  <Fuel className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="font-display text-2xl sm:text-3xl">{t("productsTitle")}</h3>
              </div>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {products.map((product) => (
                  <li key={product} className="flex min-h-14 items-center gap-3 py-3.5">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-green" aria-hidden="true" />
                    <span className="font-display text-xl font-semibold text-ink sm:text-2xl">
                      {product}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal
              delay={0.1}
              className="rounded-[14px] border border-line bg-white p-6 sm:p-8"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-yellow text-ink">
                  <Warehouse className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="font-display text-2xl sm:text-3xl">{t("servicesListTitle")}</h3>
              </div>
              <ul className="mt-6 space-y-4">
                {services.map((service) => (
                  <li
                    key={service}
                    className="flex items-start gap-3 text-base leading-snug text-ink sm:text-lg"
                  >
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-green-deep" aria-hidden="true" />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal
            delay={0.15}
            className="mt-6 rounded-[14px] border border-line bg-white p-6 sm:p-8"
          >
            <div className="grid gap-5 md:grid-cols-[auto_minmax(0,1fr)] md:gap-8">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-soft text-green-deep">
                <Building2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-2xl sm:text-3xl">{t("supplyTitle")}</h3>
                <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-muted sm:text-lg">
                  {t("supplyBody")}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SEDE, ORARI E CONTATTI */}
      <section id="sede" className="scroll-mt-28 border-b border-line bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <h2 className="font-display text-3xl leading-tight sm:text-5xl">
              {t("locationTitle")}
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <Reveal className="rounded-[14px] bg-bone p-6 sm:p-8">
              <p className="flex items-start gap-3 font-display text-xl font-semibold leading-snug sm:text-2xl">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-green-deep" aria-hidden="true" />
                <span>{t("address")}</span>
              </p>
              <dl className="mt-7 divide-y divide-line border-y border-line text-base">
                {hours.map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3.5"
                  >
                    <dt className="flex items-center gap-2 text-muted">
                      <Clock className="h-4 w-4 shrink-0 text-green-deep" aria-hidden="true" />
                      {row.label}
                    </dt>
                    <dd className="font-semibold tabular-nums text-ink">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal delay={0.1} className="rounded-[14px] bg-bone p-6 sm:p-8">
              <h3 className="font-display text-2xl sm:text-3xl">{t("contactsTitle")}</h3>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                <li>
                  <a
                    href={station.phoneHref}
                    className="group flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4"
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold text-muted">
                      <Phone className="h-4 w-4 text-green-deep" aria-hidden="true" />
                      {t("phoneLabel")}
                    </span>
                    <span className="font-display text-xl font-semibold tabular-nums text-ink underline-offset-4 transition-colors group-hover:text-green-deep group-hover:underline sm:text-2xl">
                      {station.phone}
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:ordini@outletcarburanti.it"
                    className="group flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4"
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold text-muted">
                      <Mail className="h-4 w-4 text-green-deep" aria-hidden="true" />
                      {t("emailLabel")}
                    </span>
                    <span className="font-display text-lg font-semibold text-ink underline-offset-4 transition-colors group-hover:text-green-deep group-hover:underline sm:text-xl">
                      ordini@outletcarburanti.it
                    </span>
                  </a>
                </li>
              </ul>
              <p className="mt-6 text-sm leading-relaxed text-muted">
                {COMPANY.legalName} · P.IVA {COMPANY.vat} · REA {COMPANY.rea}
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* RICHIESTA DI QUOTAZIONE */}
      <section id="quotazione" className="scroll-mt-28 bg-bone py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal className="wash-ink isolate overflow-hidden rounded-3xl bg-ink px-6 py-10 text-white sm:px-10 sm:py-14">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div>
                <h2 className="font-display text-3xl leading-tight sm:text-4xl">
                  {t("quoteTitle")}
                </h2>
                <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-white/85 sm:text-lg">
                  {t("quoteBody")}
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <a
                  href={quoteMailto}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-yellow px-6 py-3 text-sm font-bold text-ink transition-colors hover:bg-[#e0a70f]"
                >
                  {t("quoteCta")}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* LINK DI RITORNO */}
      <div className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-3 px-4 py-8 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-xl bg-green px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-deep"
          >
            {t("backToStation")}
          </Link>
          <Link
            href="/hub"
            className="inline-flex min-h-11 items-center rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-green"
          >
            {t("backToHub")}
          </Link>
        </div>
      </div>
    </>
  );
}
