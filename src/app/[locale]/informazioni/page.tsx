import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { AnimatedTitle, Fade } from "@/components/motion/Reveal";
import { InfoPanels, type InfoPanelData } from "@/components/info/info-panels";
import { STATIONS } from "@/lib/site";
import { ArrowRight, Phone } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Info" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default async function InformazioniPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Info");

  const panels: InfoPanelData[] = [
    {
      id: "hours",
      title: t("categoryHours"),
      icon: "clock",
      tone: "hours",
      stations: [
        {
          name: t("umbriaLabel"),
          lines: [t("umbriaHours1"), t("umbriaHours2")],
        },
        {
          name: t("cerviLabel"),
          lines: [t("cerviHours1"), t("cerviHours2")],
        },
      ],
      lines: t("hoursDisclaimer") ? [t("hoursDisclaimer")] : [],
    },
    {
      id: "payments",
      title: t("categoryPayments"),
      icon: "card",
      tone: "payments",
      lines: [t("paymentsBody")],
      chips: [t("payChip1"), t("payChip2"), t("payChip3")],
      callout: { title: t("preauthTitle"), body: t("preauthBody") },
      note: t("cardNotice") || undefined,
    },
    {
      id: "invoicing",
      title: t("categoryInvoicing"),
      icon: "file",
      tone: "invoicing",
      faqs: [1, 2, 3].map((n) => ({ q: t(`invoicingQ${n}`), a: t(`invoicingA${n}`) })),
      link: { href: "/fatturazione", label: t("invoicingCta") },
    },
    {
      id: "depot",
      title: t("categoryDepot"),
      icon: "warehouse",
      tone: "depot",
      badge: t("depositBadge"),
      note: t("depositPlaceholder") || undefined,
      link: { href: "/deposito", label: t("depositLink") },
    },
  ];

  const phone = STATIONS[0];

  return (
    <>
      {/* HERO */}
      <section
        className="photo-band border-b-4 border-ink text-white"
        style={{ "--band-img": "url('/images/cervi-self.jpg')" } as React.CSSProperties}
      >
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
          <Fade>
            <span className="inline-flex items-center gap-2 rounded-full bg-yellow px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-ink">
              {t("eyebrow")}
            </span>
          </Fade>
          <AnimatedTitle
            text={t("title")}
            highlight={["pagamenti,", "payments,", "plačila,"]}
            className="font-display mt-5 max-w-4xl text-4xl leading-[1.02] sm:text-5xl lg:text-6xl"
          />
          <Fade delay={0.4}>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
              {t("subtitle")}
            </p>
          </Fade>
        </div>
      </section>

      {/* GUIDE */}
      <section className="bg-bone py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <InfoPanels panels={panels} sectionsLabel={t("sectionsLabel")} />
        </div>
      </section>

      {/* HELP CTA */}
      <section className="border-t border-line bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="wash-ink isolate overflow-hidden rounded-3xl bg-ink px-6 py-10 text-white sm:px-10 sm:py-12">
            <div className="grid gap-7 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-yellow">
                  Outlet Carburanti Srl · Segrate (MI)
                </p>
                <h2 className="font-display mt-3 text-3xl sm:text-4xl">{t("helpTitle")}</h2>
                <p className="mt-3 max-w-xl leading-relaxed text-white/80">{t("helpBody")}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/contatti"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-yellow px-6 py-3 text-sm font-bold text-ink transition-colors hover:bg-[#e0a70f]"
                >
                  {t("helpContactsCta")}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={phone.phoneHref}
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/60 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {phone.phone}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
