import { getTranslations } from "next-intl/server";
import { Star } from "lucide-react";
import type { ReviewsSummary } from "@/lib/reviews/types";

/** Media arrotondata per eccesso a una cifra decimale (4,57 -> 4,6). */
function roundUpAverage(value: number): string {
  return (Math.ceil(value * 10) / 10).toFixed(1).replace(/,0$/, "");
}

export async function ReviewsSummaryBlock({ summary }: { summary: ReviewsSummary }) {
  const t = await getTranslations("reviews");
  const average = summary.weightedAverage;
  const shown = average === null ? null : roundUpAverage(average);
  const rounded = shown ? Number(shown) : 0;
  const full = Math.floor(rounded);

  return (
    <div className="flex flex-col items-center gap-1 sm:items-start">
      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => (
            <Star
              key={i}
              className={`h-8 w-8 ${
                i < full || (i === full && rounded - full > 0)
                  ? i === full && rounded - full > 0
                    ? "fill-yellow/70 text-yellow"
                    : "fill-yellow text-yellow"
                  : "text-white/50"
              }`}
            />
          ))}
        </span>
        <span className="font-display text-4xl font-bold leading-none text-white">{shown ?? "[DA FORNIRE]"}</span>
        <span className="sr-only">{t("averageLabel")}: {shown ?? t("noReviews")} / 5</span>
      </div>
      <p className="text-xs font-medium text-white/80">
        {t("basedOn", { n: summary.total })}
      </p>
    </div>
  );
}
