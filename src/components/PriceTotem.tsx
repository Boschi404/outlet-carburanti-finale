import { getTranslations } from "next-intl/server";
import { formatItalianDateParts } from "@/lib/prices/service";
import type { PublicPricesPayload } from "@/lib/prices/types";

interface PriceTotemProps {
  prices: PublicPricesPayload;
}

export async function PriceTotem({ prices }: PriceTotemProps) {
  const t = await getTranslations("Prices");

  const rows = [
    {
      key: "petrol" as const,
      label: t("petrol"),
      accentClass: "bg-brand-green",
      data: prices.petrol,
    },
    {
      key: "diesel" as const,
      label: t("diesel"),
      accentClass: "bg-brand-yellow",
      data: prices.diesel,
    },
  ];

  // Data più recente tra i due carburanti, per l'intestazione del totem
  const timestamps = [prices.petrol.updatedAtIso, prices.diesel.updatedAtIso].filter(
    Boolean
  ) as string[];
  const latestIso =
    timestamps.length > 0
      ? [...timestamps].sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0]
      : null;
  const formattedLatest = formatItalianDateParts(latestIso);

  return (
    <section
      aria-label={t("eyebrow")}
      className="overflow-hidden rounded-2xl border border-white/20 bg-asphalt text-ink-on-dark shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
    >
      <div className="flex items-center justify-between border-b border-white/10 bg-totem px-5 py-3.5 sm:px-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-yellow">
            {t("eyebrow")}
          </p>
          <p className="text-sm font-semibold text-white">{t("title")}</p>
        </div>
        {formattedLatest && (
          <p className="rounded-md bg-white/10 px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-white">
            {t("updatedAt", {
              date: formattedLatest.date,
              time: formattedLatest.time,
            })}
          </p>
        )}
      </div>

      <div className="divide-y divide-white/10">
        {rows.map((row) => {
          const formatted = formatItalianDateParts(row.data.updatedAtIso);
          const formattedPrice =
            row.data.priceEur !== null
              ? row.data.priceEur.toFixed(3).replace(".", ",")
              : null;

          return (
            <div
              key={row.key}
              className="flex items-center justify-between gap-4 px-5 py-6 sm:px-6 sm:py-7"
            >
              <div className="flex items-center gap-3.5">
                <span
                  aria-hidden="true"
                  className={`h-12 w-2 rounded-full ${row.accentClass}`}
                />
                <div>
                  <h2 className="text-xl font-extrabold uppercase tracking-wide text-white sm:text-2xl">
                    {row.label}
                  </h2>
                  {row.data.mode === "manual" && (
                    <span className="mt-1.5 inline-block rounded bg-brand-yellow px-2 py-0.5 text-[11px] font-bold text-ink">
                      {t("manualBadge")}
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right">
                {formattedPrice ? (
                  <>
                    <p className="font-mono text-4xl font-extrabold tracking-tight tabular-nums text-white sm:text-5xl">
                      {formattedPrice}
                      <span className="ml-1.5 text-lg font-semibold text-brand-yellow sm:text-xl">
                        €/l
                      </span>
                    </p>
                    {formatted && (
                      <p className="mt-1 font-mono text-[11px] tabular-nums text-ink-muted-on-dark">
                        {t("updatedAt", {
                          date: formatted.date,
                          time: formatted.time,
                        })}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-sm font-semibold text-brand-yellow">
                    {t("unavailable")}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-white/10 bg-totem px-5 py-3.5 sm:px-6">
        <p className="text-xs font-semibold text-white">{t("disclaimer")}</p>
        <p className="mt-0.5 text-xs text-ink-muted-on-dark">{t("samePriceNote")}</p>
      </div>
    </section>
  );
}
