import { getTranslations, setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Warehouse, ArrowRight, MapPin, Phone, Mail, Clock, Building2, Fuel } from "lucide-react";
import { AnimatedTitle, Fade, Reveal } from "@/components/motion/Reveal";
import { COMPANY } from "@/lib/site";

export default async function DepositoPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <DepositoContent />;
}

function DepositoContent() {
  const t = useTranslations("deposito");
  const prices = useTranslations("Prices");

  return (
    <>
      {/* HERO — one page deposito */}
      <section
        className="photo-band border-b-4 border-ink text-white"
        style={{ "--band-img": "url('/images/umbria-sera.jpg')" } as React.CSSProperties}
      >
        <div className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-6 sm:py-20 sm:text-left">
          <Fade>
            <span className="inline-flex items-center gap-2 rounded-full bg-yellow px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-ink">
              {t("heroKicker")}
            </span>
          </Fade>
          <AnimatedTitle
            text={t("title")}
            className="font-display mt-5 text-4xl leading-tight sm:text-6xl"
          />
          <Fade delay={0.4}>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/90 sm:mx-0 sm:text-lg">
              {t("businessNote")}
            </p>
          </Fade>
          <Fade delay={0.55}>
            <div className="mt-7 flex flex-wrap justify-center gap-3 sm:justify-start">
              <a
                href="mailto:ordini@outletcarburanti.it"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-yellow px-5 py-2.5 text-sm font-bold text-ink"
              >
                {t("ordersCta")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#contatti"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/60 px-5 py-2.5 text-sm font-bold text-white"
              >
                {t("contactsCta")}
              </a>
            </div>
          </Fade>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal id="cos-e" className="scroll-mt-28 rounded-2xl border-2 border-[#007A33] bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-soft text-green-deep"><Building2 className="h-5 w-5" aria-hidden="true" /></span>
              <h2 className="font-display text-2xl">{t("whatIsTitle")}</h2>
            </div>
            <p className="mt-5 max-w-[60ch] leading-relaxed text-[#55605A]">{t("whatIsBody")}</p>
          </Reveal>

          <Reveal id="extra-reti" delay={0.1} className="scroll-mt-28 rounded-2xl border-2 border-[#E2BD08] bg-[#FBF0CF]/60 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow text-ink"><Warehouse className="h-5 w-5" aria-hidden="true" /></span>
              <h2 className="font-display text-2xl">{t("extraTitle")}</h2>
            </div>
            <p className="mt-5 max-w-[60ch] leading-relaxed text-[#55605A]">{t("extraBody")}</p>
          </Reveal>
        </div>

        <Reveal id="operativo" className="mt-6 scroll-mt-28 rounded-2xl border border-line bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-soft text-green-deep"><Fuel className="h-5 w-5" aria-hidden="true" /></span>
            <h2 className="font-display text-2xl">{t("operationalTitle")}</h2>
            <span className="ml-auto flex gap-2">
              <span className="rounded-md bg-green-soft px-2.5 py-1 text-xs font-bold text-green-deep">{prices("petrol")}</span>
              <span className="rounded-md bg-yellow-soft px-2.5 py-1 text-xs font-bold text-[#8A6A00]">{prices("diesel")}</span>
            </span>
          </div>
          <p className="mt-5 max-w-[70ch] leading-relaxed text-[#55605A]">{t("operationalBody")}</p>
        </Reveal>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Reveal id="contatti" className="scroll-mt-28 rounded-2xl border border-line bg-white p-6">
            <h2 className="font-display text-xl">{t("companyTitle")}</h2>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex items-start gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#007A33]" aria-hidden="true" /><span>{t("sedeLabel")}: {t("sedeBody")}</span></li>
              <li className="flex items-start gap-3"><Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#007A33]" aria-hidden="true" /><a href="tel:+39022160371" className="font-medium text-[#007A33]">02 2160 371</a></li>
              <li className="flex items-start gap-3"><Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#007A33]" aria-hidden="true" /><a href="mailto:ordini@outletcarburanti.it" className="font-medium text-[#007A33]">ordini@outletcarburanti.it</a></li>
              <li className="flex items-start gap-3"><Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#007A33]" aria-hidden="true" /><span>{COMPANY.legalName} · P.IVA {COMPANY.vat} · REA {COMPANY.rea}</span></li>
            </ul>
          </Reveal>

          <Reveal id="orari" delay={0.1} className="scroll-mt-28 rounded-2xl border border-line bg-white p-6">
            <h2 className="font-display text-xl">{t("hoursTitle")}</h2>
            <p className="mt-4 flex items-start gap-3 text-sm text-[#55605A]"><Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#007A33]" aria-hidden="true" />{t("hoursBody")}</p>
            <h3 className="font-display mt-6 text-lg">{t("mapTitle")}</h3>
            <p className="mt-3 text-sm text-[#55605A]">{t("mapBody")}</p>
          </Reveal>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/" className="inline-flex min-h-11 items-center rounded-xl bg-[#007A33] px-6 py-3 text-sm font-semibold text-white">
            {t("backToStation")}
          </Link>
          <Link href="/hub" className="inline-flex min-h-11 items-center rounded-xl border border-line bg-white px-6 py-3 text-sm font-semibold">
            {t("backToHub")}
          </Link>
        </div>
      </div>
    </>
  );
}
