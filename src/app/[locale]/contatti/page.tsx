import { getTranslations, setRequestLocale } from "next-intl/server";
import { StationMapCard } from "@/components/stations/station-map-card";
import { MobileGallery } from "@/components/stations/mobile-gallery";
import { AnimatedTitle, Fade, Reveal } from "@/components/motion/Reveal";
import { STATIONS, URGENT_PHONE, COMPANY } from "@/lib/site";
import { Phone, Mail, PhoneCall, MapPin } from "lucide-react";

export default async function ContattiPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Contact");
  const c = await getTranslations("contacts");
  const info = await getTranslations("Info");
  const faqs = [1, 2, 3].map((n) => ({ q: info(`invoicingQ${n}`), a: info(`invoicingA${n}`) }));

  return (
    <>
      <section className="border-b border-line bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <AnimatedTitle text={t("title")} className="font-display text-4xl sm:text-6xl" />
          <Fade delay={0.4}><p className="mt-4 max-w-2xl text-lg text-muted">{t("subtitle")}</p></Fade>
        </div>
      </section>

      {/* Numeri di telefono ed email ridisegnati */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal className="rounded-2xl border-2 border-green bg-green-soft p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-green text-white"><Phone className="h-6 w-6" aria-hidden="true" /></span>
              <h2 className="font-display text-2xl">{t("callCardTitle")}</h2>
            </div>
            <p className="mt-4 text-sm text-muted">{t("callCardIntro")}</p>
            <div className="mt-6 divide-y divide-green/20 border-y border-green/20">
              {STATIONS.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-green-deep">{s.name}</p>
                    <p className="text-sm text-muted">{s.kind === "servito" ? "Servito" : "Self service"}</p>
                  </div>
                  <a href={s.phoneHref} className="font-display text-2xl font-semibold text-green-deep hover:underline">{s.phone}</a>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-ink px-5 py-4 text-white">
              <span className="flex items-center gap-2 text-base font-extrabold uppercase tracking-wide text-yellow sm:text-lg"><PhoneCall className="h-5 w-5 text-yellow" aria-hidden="true" /> {t("callUrgentLabel")}</span>
              <a href={URGENT_PHONE.href} className="font-display text-2xl font-semibold text-yellow hover:underline">{URGENT_PHONE.label}</a>
            </div>
            <p className="mt-3 text-sm font-semibold text-ink">{t("officeHours")}</p>
            <p className="mt-2 text-base font-extrabold text-[#8f1f0d]">{t("urgentNotice")}</p>
            <p className="mt-3 text-xs text-muted">{t("callVerifyNotice")}</p>
          </Reveal>

          <Reveal delay={0.1} className="rounded-2xl border-2 border-yellow bg-yellow-soft/60 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow text-ink"><Mail className="h-6 w-6" aria-hidden="true" /></span>
              <h2 className="font-display text-2xl">{t("emailCardTitle")}</h2>
            </div>
            <div className="mt-6 space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-muted">{t("emailGeneralLabel")}</p>
                <a href="mailto:info@outletcarburanti.it" className="font-display mt-1 block text-2xl font-semibold text-ink hover:underline">info@outletcarburanti.it</a>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-muted">{t("emailInvoicingLabel")}</p>
                <a href="mailto:fatture@outletcarburanti.it" className="font-display mt-1 block text-2xl font-semibold text-ink hover:underline">fatture@outletcarburanti.it</a>
              </div>
            </div>
            <div className="mt-8 border-t border-yellow/40 pt-5 text-sm text-muted">
              <p className="font-semibold text-ink">{COMPANY.legalName}</p>
              <p>P.IVA {COMPANY.vat} · REA {COMPANY.rea}</p>
              <p className="mt-2 flex items-center gap-2"><MapPin className="h-4 w-4 text-green-deep" aria-hidden="true" /> {COMPANY.address}</p>
            </div>
          </Reveal>
        </div>
      </section>

      <MobileGallery faqs={faqs} />

      {/* Mappe con foto della pompa di sfondo */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <Reveal><h2 className="font-display text-3xl sm:text-4xl">{c("stationsTitle")}</h2></Reveal>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {STATIONS.map((s, i) => (
            <Reveal key={s.id} delay={i * 0.1}>
            <StationMapCard
              title={s.name}
              address={s.fullAddress}
              badge={s.kind === "servito" ? "Servito" : "Self service"}
              served={s.kind === "servito"}
              phone={s.phone}
              phoneHref={s.phoneHref}
              hours={s.hours}
              photo={s.photo}
              photoAlt={`Impianto ${s.name}`}
              mapsUrl={s.maps}
              lat={s.lat}
              lng={s.lng}
              directionsLabel="Indicazioni"
            />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
