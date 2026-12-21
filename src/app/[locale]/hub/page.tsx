import Image from "next/image";
import { setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import { Fuel, Warehouse, ArrowRight } from "lucide-react";
import { AnimatedTitle, Fade, Reveal } from "@/components/motion/Reveal";

export default async function HubPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <HubContent locale={locale} />;
}

function HubContent({ locale }: { locale: string }) {
  const t = useTranslations("hub");
  const lang = locale === "en" ? "en" : "it";
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
      <div>
        <AnimatedTitle text={t("title")} className="font-display text-4xl leading-tight sm:text-5xl lg:text-6xl" />
        <Fade delay={0.4}><p className="mt-4 max-w-2xl text-lg text-[#55605A]">{t("subtitle")}</p></Fade>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <Reveal>
        <a href={`/${lang}`} className="group lift block relative overflow-hidden rounded-2xl border-2 border-[#007A33] bg-white p-8 shadow-sm hover:shadow-lg">
          <div className="absolute inset-x-0 top-0 h-2 bg-[#007A33]" />
          <div className="flex items-center gap-3">
            <Fuel className="h-7 w-7 shrink-0 text-[#007A33]" aria-hidden="true" />
            <h2 className="font-display text-3xl">{t("distributor")}</h2>
          </div>
          <p className="mt-3 text-[#55605A]">{t("distributorText")}</p>
          <div className="mt-8 flex items-center gap-2 font-semibold text-[#007A33]">
            {t("distributor")} <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </div>
        </a>
        </Reveal>

        <Reveal delay={0.1}>
        <a href={`/${lang}/deposito`} className="group lift block relative overflow-hidden rounded-2xl border-2 border-[#E2BD08] bg-white p-8 shadow-sm hover:shadow-lg">
          <div className="absolute inset-x-0 top-0 h-2 bg-[#E2BD08]" />
          <div className="flex items-center gap-3">
            <Warehouse className="h-7 w-7 shrink-0 text-[#8A6A00]" aria-hidden="true" />
            <h2 className="font-display text-3xl">{t("depot")}</h2>
          </div>
          <p className="mt-3 text-[#55605A]">{t("depotText")}</p>
          <div className="mt-8 flex items-center gap-2 font-semibold text-[#8A6A00]">
            {t("depot")} <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </div>
        </a>
        </Reveal>
      </div>

      <div className="mt-10 flex items-center justify-center gap-4 text-sm text-[#55605A]">
        <Image src="/images/logo-transparent.png" alt="" width={425} height={368} className="h-10 w-10 object-contain" />
        <span>P.IVA 09707650967 · REA MI-2108421</span>
      </div>
    </section>
  );
}
