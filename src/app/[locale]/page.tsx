import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { AnimatedTitle, Fade, Reveal } from "@/components/motion/Reveal";
import { PriceTotem } from "@/components/prices/price-totem";
import { StationMapCard } from "@/components/stations/station-map-card";
import { getPublicPrices } from "@/lib/prices/service";
import { getPublicReviews } from "@/lib/reviews/service";
import { ReviewsSummaryBlock } from "@/components/reviews/reviews-summary";
import { STATIONS } from "@/lib/site";
import { CalendarCheck, BadgeEuro, UserCheck, FileText, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

const STRENGTH_ICONS = [CalendarCheck, BadgeEuro, UserCheck, FileText];

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");
  const common = await getTranslations("Common");
  const contact = await getTranslations("Contact");
  const footer = await getTranslations("footer");
  const prices = await getPublicPrices();
  const reviews = await getPublicReviews();

  return (
    <>
      {/* HERO — base bozza 3, titolo e animazioni bozza 4 */}
      <section
        className="photo-band border-b-4 border-ink text-white"
        style={{ "--band-img": "url('/images/hero-cervi.jpg')" } as React.CSSProperties}
      >
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:gap-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:items-start lg:py-24">
          <div className="order-1 text-center sm:text-left lg:col-start-1 lg:row-start-1">
            <AnimatedTitle
              text={t("heroTitle")}
              highlight={["risparmio.", "savings."]}
              className="font-display text-[2.1rem] leading-[0.98] sm:text-[4.2rem] lg:text-[5rem]"
            />
          </div>

          <div id="prezzi" className="order-2 scroll-mt-28 sm:scroll-mt-36 lg:col-start-2 lg:row-span-3 lg:row-start-1">
            <PriceTotem prices={prices} />
          </div>

          <div className="order-3 mt-1 text-center sm:mt-2 sm:text-left lg:col-start-1 lg:row-start-2">
            <ReviewsSummaryBlock summary={reviews} />
          </div>

          <div className="order-4 text-center sm:text-left lg:col-start-1 lg:row-start-3">
            <Fade delay={0.45}>
              <p className="mt-3 max-w-xl text-sm leading-snug text-white/90 sm:mt-6 sm:text-lg sm:leading-relaxed">{t("heroBody")}</p>
            </Fade>
            <Fade delay={0.6}>
              <div className="mt-5 flex flex-wrap justify-center gap-2 sm:mt-8 sm:justify-start sm:gap-3">
                <Link href="/fatturazione" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-yellow px-4 py-2 text-xs font-bold text-ink sm:min-h-12 sm:px-6 sm:py-3 sm:text-sm">
                  {t("heroPrimaryCta")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/contatti" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/60 px-4 py-2 text-xs font-bold text-white hover:bg-white/10 sm:min-h-12 sm:px-6 sm:py-3 sm:text-sm">
                  {t("heroSecondaryCta")}
                </Link>
              </div>
            </Fade>
            <Fade delay={0.72}>
              <div className="mt-4 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs font-medium text-white/80 sm:mt-8 sm:justify-start sm:gap-4 sm:text-sm">
                <span>{common("self247")}</span>
                <span className="hidden sm:inline" aria-hidden="true">&middot;</span>
                <span>{common("served")} + {common("selfService")}</span>
                <span className="hidden sm:inline" aria-hidden="true">&middot;</span>
                <span>{t("heroSamePrice")}</span>
              </div>
            </Fade>
          </div>
        </div>
      </section>

      {/* I NOSTRI PUNTI DI FORZA — bozza 1 */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <Reveal>
          <h2 className="font-display text-3xl sm:text-5xl">{t("strengthsTitle")}</h2>
        </Reveal>
        <ul className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => {
            const Icon = STRENGTH_ICONS[n - 1];
            return (
              <Reveal as="li" key={n} delay={n * 0.07} className="flex gap-5 border-l-4 border-green pl-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-soft text-green-deep">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-xs font-semibold text-muted">0{n}</p>
                  <h3 className="font-display mt-1 text-xl font-semibold">{t(`strength${n}Title`)}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{t(`strength${n}Desc`)}</p>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </section>

      {/* DOVE SIAMO — mappe con foto della pompa (bozza 3) */}
      <section id="dove-siamo" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6">
        <Reveal>
          <h2 className="font-display text-3xl sm:text-5xl">{t("stationsTitle")}</h2>
          <p className="mt-3 text-muted">{t("stationsSubtitle")}</p>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {STATIONS.map((s, i) => (
            <Reveal key={s.id} delay={i * 0.1}>
            <StationMapCard
              title={s.name}
              address={s.fullAddress}
              badge={s.kind === "servito" ? t("umbriaBadge") : t("cerviBadge")}
              served={s.kind === "servito"}
              phone={s.phone}
              phoneHref={s.phoneHref}
              hours={s.hours}
              photo={s.photo}
              photoAlt={`Impianto ${s.name}`}
              mapsUrl={s.maps}
              lat={s.lat}
              lng={s.lng}
              directionsLabel={footer("directions")}
              mapPrivacyNote={contact("mapPrivacyNote")}
              loadMapLabel={contact("loadMap")}
              hideMapLabel={contact("hideMap")}
              openExternalMapLabel={contact("openExternalMap")}
            />
            </Reveal>
          ))}
        </div>
      </section>

      {/* BANNER FATTURAZIONE — immagine bozza 3 */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="relative isolate overflow-hidden rounded-3xl bg-ink px-6 py-14 text-white sm:px-12">
          <Image src="/images/umbria-sera.jpg" alt="" fill sizes="(max-width: 1152px) 100vw, 1152px" className="-z-20 object-cover object-center" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-ink/75" />
          <Reveal>
            <h2 className="font-display max-w-2xl text-3xl sm:text-4xl">{t("invoicingBannerTitle")}</h2>
            <p className="mt-4 max-w-xl text-white/85">{t("invoicingBannerBody")}</p>
            <Link href="/fatturazione" className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl bg-yellow px-6 py-3 text-sm font-bold text-ink">
              {t("invoicingBannerCta")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
