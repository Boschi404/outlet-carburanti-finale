import { getTranslations, setRequestLocale } from "next-intl/server";
import { AnimatedTitle, Fade, Reveal } from "@/components/motion/Reveal";
import { InfoPanels, type InfoPanelData } from "@/components/info/info-panels";

export default async function InformazioniPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Info");

  const panels: InfoPanelData[] = [
    {
      id: "hours",
      title: t("categoryHours"),
      icon: "clock",
      boxClass: "border-2 border-[#007A33] bg-white text-ink",
      iconClass: "text-green-deep",
      lines: [
        `${t("umbriaLabel")}: ${t("umbriaHours1")} · ${t("umbriaHours2")}`,
        `${t("cerviLabel")}: ${t("cerviHours1")} · ${t("cerviHours2")}`,
        t("hoursDisclaimer"),
      ],
    },
    {
      id: "payments",
      title: t("categoryPayments"),
      icon: "card",
      boxClass: "border-2 border-[#E2BD08] bg-[#FBF0CF]/60 text-ink",
      iconClass: "text-ink",
      lines: [t("paymentsBody"), t("cardNotice"), t("preauthBody")],
    },
    {
      id: "invoicing",
      title: t("categoryInvoicing"),
      icon: "file",
      boxClass: "border-2 border-[#007A33] bg-ink text-white",
      iconClass: "text-yellow",
      lines: [],
      faqs: [1, 2, 3].map((n) => ({ q: t(`invoicingQ${n}`), a: t(`invoicingA${n}`) })),
      link: { href: "/fatturazione", label: t("invoicingTitle") },
    },
    {
      id: "depot",
      title: t("categoryDepot"),
      icon: "warehouse",
      boxClass: "border-2 border-[#E2BD08] border-dashed bg-[#FBF0CF]/50 text-ink",
      iconClass: "text-ink",
      lines: [t("depositPlaceholder")],
      link: { href: "/deposito", label: t("depositTitle") },
    },
  ];

  return (
    <>
      <section className="border-b border-line bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <AnimatedTitle text={t("title")} className="font-display text-4xl sm:text-6xl" />
          <Fade delay={0.4}><p className="mt-4 max-w-2xl text-lg text-muted">{t("subtitle")}</p></Fade>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <Reveal><h2 className="font-display text-3xl">{t("faqTitle")}</h2></Reveal>
        <div className="mt-8">
          <InfoPanels panels={panels} />
        </div>
      </section>
    </>
  );
}
