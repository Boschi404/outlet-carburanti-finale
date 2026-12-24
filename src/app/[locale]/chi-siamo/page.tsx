import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowRight, ChevronDown, Compass, Euro, HeartHandshake, MapPin } from "lucide-react";
import { AnimatedTitle, Fade } from "@/components/motion/Reveal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "chiSiamo" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

const PRINCIPLE_ICONS = [Compass, Euro, HeartHandshake];

const GALLERY = [
  { src: "/images/cervi-tramonto.jpg", captionKey: "gallery1Caption", altKey: "galleryAlt1" },
  { src: "/images/umbria-sera.jpg", captionKey: "gallery2Caption", altKey: "galleryAlt2" },
  { src: "/images/hero-cervi.jpg", captionKey: "gallery3Caption", altKey: "galleryAlt3" },
  { src: "/images/umbria-piazzale.jpg", captionKey: "gallery4Caption", altKey: "galleryAlt4" },
] as const;

export default async function ChiSiamoPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("chiSiamo");

  const stats = [
    { value: "2", label: t("stat1Label") },
    { value: "1", label: t("stat2Label") },
    { value: "0", label: t("stat3Label") },
    { value: "100%", label: t("stat4Label") },
  ];

  return (
    <>
      {/* HERO */}
      <section
        className="photo-band border-b-4 border-ink text-white"
        style={{ "--band-img": "url('/images/cervi-canopy.jpg')" } as React.CSSProperties}
      >
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
          <Fade>
            <span className="inline-flex items-center gap-2 rounded-full bg-yellow px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-ink">
              {t("kicker")}
            </span>
          </Fade>
          <AnimatedTitle
            text={t("title")}
            highlight={["semplici", "plain", "enostavnimi"]}
            className="font-display mt-5 max-w-4xl text-4xl leading-[1.02] sm:text-5xl lg:text-6xl"
          />
          <Fade delay={0.4}>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
              {t("lead")}
            </p>
          </Fade>
          <Fade delay={0.55}>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/contatti"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-yellow px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-[#e0a70f]"
              >
                {t("heroCtaContacts")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/informazioni"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/60 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-white/10"
              >
                {t("heroCtaInfo")}
              </Link>
            </div>
          </Fade>

          <dl className="mt-10 grid max-w-4xl grid-cols-2 gap-x-6 gap-y-6 border-t border-white/25 pt-7 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-1">
                <dt className="text-xs font-medium leading-snug text-white/80 sm:text-sm">{stat.label}</dt>
                <dd className="font-display text-3xl font-semibold text-yellow sm:text-4xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* STORIA */}
      <section className="border-b border-line bg-white py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-green">
              {t("storyKicker")}
            </p>
            <h2 className="font-display mt-3 text-3xl leading-tight sm:text-5xl">
              {t("storyTitle")}
            </h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-muted sm:text-lg">
              <p>{t("storyP1")}</p>
              <p>{t("storyP2")}</p>
              <p>{t("storyP3")}</p>
            </div>
            <blockquote className="mt-8 border-l-4 border-yellow bg-bone px-5 py-4 font-display text-xl font-semibold leading-snug text-ink sm:text-2xl">
              &ldquo;{t("storyQuote")}&rdquo;
            </blockquote>
          </div>

          <div className="relative mx-auto w-full max-w-xl sm:mb-8 lg:mb-0 lg:max-w-none">
            <div className="relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-eggshell shadow-sm">
                <Image
                  src="/images/umbria-aerial.jpg"
                  alt={t("storyPhotoAlt")}
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-4 hidden w-40 overflow-hidden rounded-2xl border-4 border-white bg-eggshell shadow-lg sm:block lg:-left-8 lg:w-48">
                <div className="relative aspect-square">
                  <Image
                    src="/images/totem.jpg"
                    alt={t("storyTotemAlt")}
                    fill
                    sizes="192px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
            <div className="mt-10 flex items-center gap-2 text-sm font-medium text-muted sm:mt-12">
              <MapPin className="h-4 w-4 shrink-0 text-green" aria-hidden="true" />
              <span>Via Umbria 14 · Via Fratelli Cervi snc · Segrate (MI)</span>
            </div>
          </div>
        </div>
      </section>

      {/* PRINCIPI */}
      <section className="border-b border-line bg-bone py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-green">
            {t("valuesKicker")}
          </p>
          <div className="mt-3 grid gap-4 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:gap-12">
            <h2 className="font-display text-3xl leading-tight sm:text-5xl">
              {t("valuesTitle")}
            </h2>
            <p className="max-w-xl leading-relaxed text-muted lg:justify-self-end">
              {t("valuesIntro")}
            </p>
          </div>

          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {[1, 2, 3].map((n) => {
              const Icon = PRINCIPLE_ICONS[n - 1];
              return (
                <li key={n} className="border-t-2 border-ink/80 pt-6">
                  <div className="flex items-center justify-between gap-4">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span
                      className="font-display text-4xl font-semibold text-green/30"
                      aria-hidden="true"
                    >
                      0{n}
                    </span>
                  </div>
                  <h3 className="font-display mt-5 text-2xl">{t(`value${n}Title`)}</h3>
                  <p className="mt-3 leading-relaxed text-muted">{t(`value${n}Desc`)}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* GALLERIA */}
      <section className="border-b border-line bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-green">
            Segrate (MI)
          </p>
          <h2 className="font-display mt-3 text-3xl sm:text-5xl">{t("galleryTitle")}</h2>
          <p className="mt-3 max-w-2xl text-muted">{t("gallerySubtitle")}</p>

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {GALLERY.map((item) => (
              <figure
                key={item.src}
                className="group overflow-hidden rounded-2xl border border-line bg-white shadow-sm"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-eggshell">
                  <Image
                    src={item.src}
                    alt={t(item.altKey)}
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="flex items-center gap-2 px-4 py-3.5 text-sm font-semibold text-ink">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-yellow" aria-hidden="true" />
                  {t(item.captionKey)}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-b border-line bg-bone py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-green">FAQ</p>
            <h2 className="font-display mt-3 text-3xl sm:text-5xl">{t("faqTitle")}</h2>
            <p className="mt-4 max-w-md leading-relaxed text-muted">{t("faqIntro")}</p>
            <Link
              href="/informazioni"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-green"
            >
              {t("infoLink")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-line rounded-3xl border border-line bg-white px-5 sm:px-8">
            {[1, 2, 3].map((n) => (
              <details key={n} className="group py-5" open={n === 1}>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-display text-lg font-semibold sm:text-xl">
                  <span>{t(`q${n}`)}</span>
                  <ChevronDown
                    className="mt-1 h-5 w-5 shrink-0 text-green-deep transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 max-w-[60ch] leading-relaxed text-muted">{t(`a${n}`)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="relative isolate overflow-hidden rounded-3xl bg-ink px-6 py-14 text-white sm:px-12 sm:py-16">
          <Image
            src="/images/cervi-self.jpg"
            alt=""
            fill
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="-z-20 object-cover object-center"
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-ink/80" />
          <h2 className="font-display max-w-2xl text-3xl sm:text-4xl">{t("ctaTitle")}</h2>
          <p className="mt-4 max-w-xl text-white/85">{t("ctaBody")}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/contatti"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-yellow px-6 py-3 text-sm font-bold text-ink transition-colors hover:bg-[#e0a70f]"
            >
              {t("ctaButton")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/informazioni"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/60 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
            >
              {t("ctaSecondary")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
