import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowRight, Fuel, Warehouse } from "lucide-react";
import { AnimatedTitle, Fade } from "@/components/motion/Reveal";

export default async function HubPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("hub");

  const cards = [
    {
      href: "/",
      image: "/images/hero-cervi.jpg",
      icon: Fuel,
      badge: t("distributorBadge"),
      title: t("distributor"),
      text: t("distributorText"),
      cta: t("distributorCta"),
      accent: "border-green/60",
      badgeClass: "bg-green-soft text-green-deep",
      overlayClass: "bg-gradient-to-t from-green-ink via-ink/80 to-ink/10",
      ctaClass: "bg-green-soft text-green-deep group-hover:bg-white",
    },
    {
      href: "/deposito",
      image: "/images/night.jpg",
      icon: Warehouse,
      badge: t("depotBadge"),
      title: t("depot"),
      text: t("depotText"),
      cta: t("depotCta"),
      accent: "border-yellow/70",
      badgeClass: "bg-yellow text-ink",
      overlayClass: "bg-gradient-to-t from-ink via-ink/80 to-yellow/15",
      ctaClass: "bg-yellow text-ink group-hover:bg-[#e0a70f]",
    },
  ] as const;

  return (
    <section className="wash-brand border-b border-line">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-green">
          {t("eyebrow")}
        </p>
        <AnimatedTitle
          text={t("title")}
          className="font-display mt-3 max-w-3xl text-4xl leading-tight sm:text-5xl lg:text-6xl"
        />
        <Fade delay={0.35}>
          <p className="mt-4 max-w-2xl text-lg text-muted">{t("subtitle")}</p>
        </Fade>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {cards.map((card, index) => {
            const Icon = card.icon;
            return (
              <Fade key={card.href} delay={0.2 + index * 0.1} className="h-full">
                <Link
                  href={card.href}
                  className={`group relative isolate flex min-h-[380px] h-full flex-col justify-end overflow-hidden rounded-3xl border-2 bg-ink p-6 text-white shadow-sm transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:shadow-2xl sm:min-h-[460px] sm:p-8 ${card.accent}`}
                >
                  <Image
                    src={card.image}
                    alt=""
                    fill
                    priority={index === 0}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="-z-20 object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div aria-hidden="true" className={`absolute inset-0 -z-10 ${card.overlayClass}`} />

                  <span
                    className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${card.badgeClass}`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {card.badge}
                  </span>
                  <h2 className="font-display mt-4 text-4xl sm:text-5xl">{card.title}</h2>
                  <p className="mt-2 max-w-md text-base leading-relaxed text-white/85">{card.text}</p>
                  <span
                    className={`mt-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-colors ${card.ctaClass}`}
                  >
                    {card.cta}
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </Fade>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-sm text-muted">
          <Image
            src="/images/logo-transparent.png"
            alt=""
            width={425}
            height={368}
            className="h-10 w-10 object-contain"
          />
          <span>Outlet Carburanti Srl · P.IVA 09707650967 · REA MI-2108421</span>
        </div>
      </div>
    </section>
  );
}
