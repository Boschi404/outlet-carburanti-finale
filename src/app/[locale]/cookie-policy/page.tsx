import { getTranslations, setRequestLocale } from "next-intl/server";
import { AnimatedTitle } from "@/components/motion/Reveal";

export default async function CookiePolicyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("cookiePolicy");
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <AnimatedTitle text={t("title")} className="font-display text-4xl sm:text-5xl" />
      <div className="mt-6 rounded-xl border-2 border-dashed border-yellow bg-yellow-soft/50 p-4 text-sm">{t("draftAlert")}</div>
      <p className="mt-8 max-w-[52ch] leading-relaxed text-muted">{t("body")}</p>
    </article>
  );
}
