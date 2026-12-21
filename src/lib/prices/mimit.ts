import {
  isPlausibleFuelPrice,
  type PriceProvider,
  type ProviderFuelReading,
  type ProviderResult,
} from "./types";

export const MIMIT_CSV_URL =
  "https://www.mimit.gov.it/images/exportCSV/prezzo_alle_8.csv";

/** Impianti del cliente nei dati MIMIT. */
export const MIMIT_SELF_STATION_ID = "52478"; // Via Fratelli Cervi
export const MIMIT_SERVED_STATION_ID = "42723"; // Via Umbria

function romeLocalToIso(raw: string): string {
  // MIMIT: "dd/mm/yyyy hh:mm:ss" (Europe/Rome)
  const m = raw.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!m) throw new Error(`Timestamp MIMIT non riconosciuto: "${raw}"`);
  const [, dd, mm, yyyy, hh, min, ss] = m;
  const day = Number(dd), month = Number(mm), year = Number(yyyy);
  const hour = Number(hh), minute = Number(min), second = Number(ss ?? "0");
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) {
    throw new Error(`Componenti data non validi: "${raw}"`);
  }

  const utcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Rome",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(utcGuess);
  const part = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? "0");
  const romeHour = part("hour") === 24 ? 0 : part("hour");
  const offset =
    Date.UTC(part("year"), part("month") - 1, part("day"), romeHour, part("minute")) -
    utcGuess.getTime();
  return new Date(utcGuess.getTime() - offset).toISOString();
}

interface CsvRow {
  id: string;
  fuel: "Benzina" | "Gasolio";
  price: number;
  isSelf: boolean;
  rawTime: string;
}

function parseMimitCsv(csv: string): CsvRow[] {
  const lines = csv.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const headerIndex = lines.findIndex((l) => l.startsWith("idImpianto|"));
  if (headerIndex < 0) throw new Error("Header CSV MIMIT non trovato");

  const rows: CsvRow[] = [];
  for (const line of lines.slice(headerIndex + 1)) {
    const parts = line.split("|");
    if (parts.length < 5) continue;
    const [id, fuel, priceRaw, isSelfRaw, rawTime] = parts;
    if (id !== MIMIT_SELF_STATION_ID && id !== MIMIT_SERVED_STATION_ID) continue;
    const fuelNorm = fuel.trim().toLowerCase();
    if (fuelNorm !== "benzina" && fuelNorm !== "gasolio") continue;
    const price = Number(priceRaw.trim().replace(",", "."));
    if (!Number.isFinite(price)) continue;
    rows.push({
      id,
      fuel: fuelNorm === "benzina" ? "Benzina" : "Gasolio",
      price,
      isSelf: isSelfRaw.trim() === "1",
      rawTime: rawTime.trim(),
    });
  }
  return rows;
}

export function parseMimitPrices(csv: string, sourceUrl: string): ProviderResult {
  const rows = parseMimitCsv(csv);
  if (rows.length === 0) throw new Error("Nessuna riga MIMIT per gli impianti 42723/52478");

  function reading(fuel: "Benzina" | "Gasolio"): ProviderFuelReading {
    const selfRow = rows.find(
      (r) => r.id === MIMIT_SELF_STATION_ID && r.fuel === fuel && r.isSelf
    );
    if (!selfRow) throw new Error(`Riga self mancante per ${fuel} (impianto 52478)`);
    if (!isPlausibleFuelPrice(selfRow.price)) {
      throw new Error(`Prezzo MIMIT non plausibile per ${fuel}: ${selfRow.price}`);
    }
    return {
      priceEur: Number(selfRow.price.toFixed(3)),
      detectedAtIso: romeLocalToIso(selfRow.rawTime),
      rawDetectedText: selfRow.rawTime,
    };
  }

  const petrol = reading("Benzina");
  const diesel = reading("Gasolio");

  // Verifica del requisito: servito e self hanno lo stesso prezzo.
  let samePriceServed = true;
  for (const fuel of ["Benzina", "Gasolio"] as const) {
    const served = rows.find(
      (r) => r.id === MIMIT_SERVED_STATION_ID && r.fuel === fuel && !r.isSelf
    );
    const self = rows.find(
      (r) => r.id === MIMIT_SELF_STATION_ID && r.fuel === fuel && r.isSelf
    );
    if (!served || !self || Math.abs(served.price - self.price) > 0.0001) {
      samePriceServed = false;
    }
  }

  return {
    sourceName: "mimit",
    sourceUrl,
    fetchedAtIso: new Date().toISOString(),
    petrol,
    diesel,
    samePriceServed,
  };
}

export class MimitPriceProvider implements PriceProvider {
  public readonly name = "mimit";

  constructor(private readonly options: { bypassCache?: boolean } = {}) {}

  async fetchLatestPrices(overrideUrl?: string): Promise<ProviderResult> {
    const url = overrideUrl || process.env.MIMIT_PRICE_CSV_URL || MIMIT_CSV_URL;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch(url, {
        method: "GET",
        signal: controller.signal,
        headers: {
          "User-Agent": "OutletCarburantiBot/1.0 (+https://www.outletcarburanti.it)",
          Accept: "text/csv,*/*",
        },
        ...(this.options.bypassCache
          ? { cache: "no-store" as const }
          : { next: { revalidate: 900 } }), // controllo ogni 15 minuti
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} dal CSV MIMIT`);
      const csv = await res.text();
      return parseMimitPrices(csv, url);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        throw new Error("Timeout (12s) nel recupero del CSV MIMIT");
      }
      throw err instanceof Error ? err : new Error("Errore sconosciuto nel recupero prezzi MIMIT");
    } finally {
      clearTimeout(timeout);
    }
  }
}
