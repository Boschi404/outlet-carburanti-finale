import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { AnimatedTitle, Fade, Reveal } from "@/components/motion/Reveal";
import { ChevronDown, ArrowRight } from "lucide-react";

export default async function ChiSiamoPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("chiSiamo");

  return (
    <>
      <section className="border-b border-line bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <div>
            <AnimatedTitle
              text={t("title")}
              className="font-display text-4xl leading-tight sm:text-5xl lg:text-6xl"
            />
            <Fade delay={0.4}><p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{t("lead")}</p></Fade>
          </div>
          <Reveal className="relative h-72 overflow-hidden rounded-2xl border border-line sm:h-96">
            <Image src="/images/insegna-logo.jpg" alt={t("galleryAltPylon")} fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" priority />
          </Reveal>
        </div>
      </section>

      {/* FAQ e foto affiancate */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <Reveal className="grid content-start gap-4 sm:grid-cols-2">
            <figure className="relative aspect-[4/5] overflow-hidden rounded-xl border border-line bg-eggshell">
              <Image src="/images/umbria-aerial.jpg" alt={t("galleryAltPanorama")} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover" />
            </figure>
            <figure className="relative mt-8 aspect-[4/5] overflow-hidden rounded-xl border border-line bg-eggshell">
              <Image src="/images/cervi-tramonto.jpg" alt={t("galleryAltServito")} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover" />
            </figure>
            <figure className="relative aspect-[3/2] overflow-hidden rounded-xl border border-line bg-eggshell sm:col-span-2">
              <Image src="/images/umbria-sera.jpg" alt={t("galleryAltUmbria")} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" />
            </figure>
          </Reveal>

          <div>
            <Reveal><h2 className="font-display text-3xl sm:text-4xl">Domande frequenti</h2></Reveal>
            <ol className="mt-6 divide-y divide-line border-y border-line">
              {[1, 2, 3].map((n) => (
                <Reveal as="li" key={n} delay={n * 0.08}>
                  <details className="group py-5" open={n === 1}>
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold sm:text-xl">
                      {t(`q${n}`)}
                      <ChevronDown className="h-5 w-5 shrink-0 text-green-deep transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <p className="mt-4 max-w-[55ch] leading-relaxed text-muted">{t(`a${n}`)}</p>
                  </details>
                </Reveal>
              ))}
            </ol>
            <Reveal delay={0.3} className="mt-8 rounded-2xl border-2 border-green bg-green-soft p-6">
              <h3 className="font-display text-2xl">{t("ctaTitle")}</h3>
              <p className="mt-2 text-sm text-muted">{t("ctaBody")}</p>
              <Link href="/#prezzi" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-green px-5 py-2.5 text-sm font-semibold text-white">
                {t("ctaButton")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </div>

        <Reveal className="mt-10 grid gap-4 sm:grid-cols-2">
          <figure className="relative aspect-[16/9] overflow-hidden rounded-xl border border-line bg-eggshell">
            <Image src="/images/hero-cervi.jpg" alt={t("galleryAltCervi")} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" />
          </figure>
          <figure className="relative aspect-[16/9] overflow-hidden rounded-xl border border-line bg-eggshell">
            <Image src="/images/umbria-piazzale.jpg" alt={t("galleryAltUmbria")} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" />
          </figure>
        </Reveal>
      </section>
    </>
  );
}
