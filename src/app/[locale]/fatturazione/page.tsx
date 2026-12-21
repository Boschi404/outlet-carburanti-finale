import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { InvoiceForms } from "@/components/invoicing/invoice-forms";
import { AnimatedTitle, Fade, Reveal } from "@/components/motion/Reveal";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Invoicing" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default async function InvoicingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Invoicing");

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 max-w-3xl">
        <Fade>
          <p
            className="font-mono text-xs font-bold uppercase tracking-wider text-[#007A33]"
            data-impeccable-ignore="hero-eyebrow-chip"
          >
            Outlet Carburanti Srl · Segrate (MI)
          </p>
        </Fade>
        <AnimatedTitle
          text={t("title")}
          className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl"
        />
        <Fade delay={0.4}>
          <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-[#3E4A42]">
            {t("subtitle")}
          </p>
        </Fade>
      </div>

      <div
        className="grid gap-8 lg:grid-cols-12"
        data-impeccable-ignore="first-viewport-column-overflow"
      >
        <div className="lg:col-span-8">
          <Suspense
            fallback={
              <div className="rounded-xl border border-line bg-white p-8 text-center text-muted">
                …
              </div>
            }
          >
            <InvoiceForms />
          </Suspense>
        </div>

        <Reveal className="self-start lg:sticky lg:top-28 lg:col-span-4">
          <aside className="rounded-xl border border-line bg-white p-6">
            <div className="flex items-center gap-2 border-b border-line pb-3">
              <ShieldCheck className="h-5 w-5 text-[#007A33]" aria-hidden="true" />
              <h2 className="text-base font-extrabold text-ink">{t("gdprTitle")}</h2>
            </div>
            <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#3E4A42]">
              <p>
                <strong>{t("gdprOwnerLabel")}</strong> {t("gdprOwner")}
              </p>
              <p>
                <strong>{t("gdprDatabaseLabel")}</strong> {t("gdprDatabase")}
              </p>
              <p>
                <strong>{t("gdprAntiSpamLabel")}</strong> {t("gdprAntiSpam")}
              </p>
              <p>
                <strong>{t("gdprRetentionLabel")}</strong> {t("gdprRetention")}
              </p>
              <p className="pt-1">
                <Link
                  href="/privacy-policy"
                  className="font-bold text-[#007A33] underline"
                >
                  {t("privacyLinkText")} →
                </Link>
              </p>
            </div>
          </aside>
        </Reveal>
      </div>

      <div className="mt-10">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-5 py-3 text-sm font-semibold text-ink hover:border-green"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {locale === "en" ? "Back to home" : "Torna alla home"}
        </Link>
      </div>
    </section>
  );
}
