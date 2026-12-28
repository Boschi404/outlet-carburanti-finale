import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { StationMapCard } from "@/components/stations/station-map-card";
import { AnimatedTitle, Fade } from "@/components/motion/Reveal";
import { STATIONS, URGENT_PHONE, COMPANY } from "@/lib/site";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  Phone,
  PhoneCall,
} from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Contact" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default async function ContattiPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Contact");
  const c = await getTranslations("contacts");
  const info = await getTranslations("Info");
  const common = await getTranslations("Common");
  const footer = await getTranslations("footer");
  const faqs = [1, 2, 3].map((n) => ({ q: info(`invoicingQ${n}`), a: info(`invoicingA${n}`) }));

  const stationHours = (id: (typeof STATIONS)[number]["id"]) =>
    id === "umbria"
      ? `${info("umbriaHours1")} · ${info("umbriaHours2")}`
      : `${info("cerviHours1")} · ${info("cerviHours2")}`;

  const emailRows = [
    { label: t("emailGeneralLabel"), email: "info@outletcarburanti.it" },
    { label: t("emailInvoicingLabel"), email: "fatture@outletcarburanti.it" },
    { label: t("emailOrdersLabel"), email: "ordini@outletcarburanti.it" },
  ];

  return (
    <>
      {/* HERO */}
      <section
        className="photo-band border-b-4 border-ink text-white"
        style={{ "--band-img": "url('/images/insegna-logo.jpg')" } as React.CSSProperties}
      >
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <AnimatedTitle
            text={t("title")}
            className="font-display max-w-3xl text-4xl leading-[1.02] sm:text-5xl lg:text-6xl"
          />
          <Fade delay={0.4}>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
              {t("subtitle")}
            </p>
          </Fade>
          <Fade delay={0.55}>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="tel:+39022160371"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-yellow px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-[#e0a70f]"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {t("callCardTitle")} · 02 2160 371
              </a>
              <a
                href="mailto:info@outletcarburanti.it"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/60 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-white/10"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                {t("emailCardTitle")}
              </a>
            </div>
          </Fade>
        </div>
      </section>

      {/* CONTATTI DIRETTI */}
      <section className="border-b border-line bg-white py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-2">
          <div className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
            <div className="border-b border-green/10 bg-green-soft/50 p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green text-white shadow-sm">
                  <Phone className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl">{t("callCardTitle")}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{t("callCardIntro")}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <div className="divide-y divide-line">
                {STATIONS.map((s) => (
                  <a
                    key={s.id}
                    href={s.phoneHref}
                    className="group flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4 first:pt-1 last:pb-4"
                  >
                    <div>
                      <p className="font-semibold text-ink">{s.name}</p>
                      <p className="text-sm text-muted">
                        {s.kind === "servito" ? common("served") : common("selfService")}
                      </p>
                    </div>
                    <span className="font-display text-xl font-semibold tabular-nums text-green-deep transition-colors group-hover:text-green sm:text-2xl">
                      {s.phone}
                    </span>
                  </a>
                ))}
              </div>

              <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-ink p-5 text-white sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-yellow text-ink">
                    <PhoneCall className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-yellow">
                      {t("callUrgentLabel")}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-white/70">
                      {t("urgentNotice")}
                    </p>
                  </div>
                </div>
                <a
                  href={URGENT_PHONE.href}
                  className="font-display text-xl font-semibold tabular-nums text-yellow hover:underline sm:text-2xl"
                >
                  {URGENT_PHONE.label}
                </a>
              </div>

              <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-ink">
                <Clock className="h-4 w-4 shrink-0 text-green-deep" aria-hidden="true" />
                {t("officeHours")}
              </p>

              <div className="mt-auto pt-6">
                <p className="rounded-2xl border border-dashed border-yellow bg-yellow-soft/60 p-3.5 text-xs leading-relaxed text-ink/80">
                  {t("callVerifyNotice")}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
            <div className="border-b border-yellow/20 bg-yellow-soft/50 p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-yellow text-ink shadow-sm">
                  <Mail className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl">{t("emailCardTitle")}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{t("emailCardIntro")}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <div className="divide-y divide-line">
                {emailRows.map((row) => (
                  <a
                    key={row.email}
                    href={`mailto:${row.email}`}
                    className="group flex items-center gap-3.5 py-4 first:pt-1 last:pb-4"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-yellow/30 bg-yellow-soft/60 text-ink">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] leading-snug text-muted">{row.label}</span>
                      <span className="font-display mt-0.5 block break-all text-lg font-semibold text-ink transition-colors group-hover:text-green-deep sm:text-xl">
                        {row.email}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-green-deep"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>

              <div className="mt-auto pt-6">
                <div className="rounded-2xl bg-bone p-4 text-sm text-muted sm:p-5">
                  <p className="font-semibold text-ink">{COMPANY.legalName}</p>
                  <p className="mt-0.5">P.IVA {COMPANY.vat} · REA {COMPANY.rea}</p>
                  <p className="mt-2 flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-green-deep" aria-hidden="true" />
                    {COMPANY.address}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STAZIONI E MAPPE */}
      <section className="border-b border-line bg-bone py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-green">
            Segrate (MI)
          </p>
          <h2 className="font-display mt-3 text-3xl sm:text-5xl">{c("stationsTitle")}</h2>
          <p className="mt-3 max-w-2xl text-muted">{c("stationsDesc")}</p>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {STATIONS.map((s) => (
              <StationMapCard
                key={s.id}
                title={s.name}
                address={s.fullAddress}
                badge={s.kind === "servito" ? common("served") : common("selfService")}
                served={s.kind === "servito"}
                phone={s.phone}
                phoneHref={s.phoneHref}
                hours={stationHours(s.id)}
                photo={s.photo}
                photoAlt={t("stationPhotoAlt", { name: s.name })}
                mapsUrl={s.maps}
                lat={s.lat}
                lng={s.lng}
                directionsLabel={footer("directions")}
                mapTitle={t("stationMapTitle", { name: s.name })}
              />
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-green">FAQ</p>
            <h2 className="font-display mt-3 text-3xl sm:text-5xl">{t("faqTitle")}</h2>
            <p className="mt-4 max-w-md leading-relaxed text-muted">{t("faqIntro")}</p>
            <Link
              href="/fatturazione"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-green px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-deep"
            >
              {info("invoicingCta")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-line rounded-3xl border border-line bg-bone px-5 sm:px-8">
            {faqs.map((faq, i) => (
              <details key={i} className="group py-5" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-display text-lg font-semibold sm:text-xl">
                  <span>{faq.q}</span>
                  <ChevronDown
                    className="mt-1 h-5 w-5 shrink-0 text-green-deep transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 max-w-[60ch] leading-relaxed text-muted">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
