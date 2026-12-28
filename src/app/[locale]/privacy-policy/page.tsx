import { getTranslations, setRequestLocale } from "next-intl/server";
import { AnimatedTitle } from "@/components/motion/Reveal";

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <AnimatedTitle text={t("title")} className="font-display text-4xl sm:text-5xl" />
      <p className="mt-3 text-sm text-muted">{t("updatedAt")}</p>
      <div className="mt-6 rounded-xl border-2 border-dashed border-yellow bg-yellow-soft/50 p-4 text-sm">
        <p className="max-w-[52ch]">{t("draftAlert")}</p>
      </div>
      <div className="mt-10 space-y-8">
        {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => (
          <section key={n}>
            <h2 className="font-display text-xl">{t(`s${n}Title`)}</h2>
            <p className="mt-2 max-w-[52ch] leading-relaxed text-muted">{t(`s${n}Body`)}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
