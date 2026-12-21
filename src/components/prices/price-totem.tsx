import { getTranslations } from "next-intl/server";
import { formatItalianDateParts } from "@/lib/prices/service";
import type { PublicPricesPayload } from "@/lib/prices/types";

interface PriceTotemProps {
  prices: PublicPricesPayload;
}

export async function PriceTotem({ prices }: PriceTotemProps) {
  const t = await getTranslations("Prices");
  const rows = [
    { key: "petrol" as const, label: t("petrol"), accent: "bg-green", data: prices.petrol },
    { key: "diesel" as const, label: t("diesel"), accent: "bg-yellow", data: prices.diesel },
  ];

  const verified = prices.petrol.verifiedAtIso || prices.diesel.verifiedAtIso;
  const formattedVerified = formatItalianDateParts(verified);

  return (
    <section
      aria-label={t("eyebrow") || "Prezzi esposti a Segrate"}
      className="font-totem-sans overflow-hidden rounded-2xl border-2 border-ink bg-ink text-white shadow-[6px_6px_0_0_#f4b41a] sm:rounded-3xl sm:border-[3px] sm:shadow-[10px_10px_0_0_#f4b41a]"
      data-impeccable-ignore="hard-offset-shadow"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#1B211E] px-4 py-2.5 sm:px-6 sm:py-4">
        <div className="hidden sm:block">
          <p className="font-totem-mono text-[11px] font-bold uppercase tracking-[0.14em] text-yellow">
            {t("eyebrow") || "Prezzi esposti a Segrate"}
          </p>
          <p className="text-sm font-semibold text-white sm:text-base">{t("title") || "Prezzo unico sui due impianti"}</p>
        </div>
        {formattedVerified && (
          <p className="font-totem-mono whitespace-nowrap rounded-md bg-white/10 px-2 py-1 text-xs font-medium tabular-nums text-white sm:px-2.5">
            {t("verifiedAt", { date: formattedVerified.date, time: formattedVerified.time }) ||
              `Verificato il ${formattedVerified.date} alle ${formattedVerified.time}`}
          </p>
        )}
      </div>

      <div className="divide-y divide-white/10">
        {rows.map((row) => {
          const formatted = formatItalianDateParts(
            row.data.mode === "manual" ? row.data.verifiedAtIso : row.data.updatedAtIso
          );
          const price =
            row.data.priceEur !== null
              ? row.data.priceEur.toFixed(3).replace(".", ",")
              : null;
          return (
            <div key={row.key} className="flex items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6 sm:py-7">
              <div className="flex items-center gap-3.5">
                <span aria-hidden="true" className={`h-10 w-1.5 rounded-full sm:h-12 sm:w-2 ${row.accent}`} />
                <div>
                  <h2 className="font-totem-mono text-base font-bold uppercase tracking-wider text-white sm:text-2xl">{row.label}</h2>
                  {row.data.mode === "manual" && (
                    <span className="mt-1.5 hidden rounded bg-yellow px-2 py-0.5 text-xs font-bold text-ink sm:inline-block">
                      {t("manualBadge") || "Prezzo impostato dal gestore"}
                    </span>
                  )}
                  {row.data.isStale && (
                    <span className="ml-2 mt-1.5 hidden rounded bg-orange px-2 py-0.5 text-xs font-bold text-ink sm:inline-block">
                      Ultimo valore valido
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                {price ? (
                  <>
                    <p className="price-big text-3xl text-white sm:text-5xl">
                      {price}
                      <span className="font-totem-mono ml-1 text-sm font-semibold text-yellow sm:ml-1.5 sm:text-xl">€/l</span>
                    </p>
                    {formatted && (
                      <p className="font-totem-mono mt-1 hidden text-xs tabular-nums text-white/60 sm:block">
                        {row.data.mode === "manual" ? "Verificato" : "Rilevato"} alle {formatted.time}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="font-totem-mono text-sm font-bold text-yellow">{t("unavailable") || "Non disponibile"}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-white/10 bg-[#1B211E] px-4 py-2 sm:px-6 sm:py-4">
        <p className="hidden text-xs font-semibold text-white sm:block">
          {t("disclaimer") || "Prezzo indicativo, fa fede il prezzo esposto alla pompa."}
        </p>
        <p className="text-xs text-white/60 sm:mt-1">{t("source") || "Fonte: MIMIT"}</p>
      </div>
    </section>
  );
}
