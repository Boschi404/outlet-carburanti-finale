export type FuelKey = "petrol" | "diesel";
export type PriceMode = "auto" | "manual";

export const MIN_PLAUSIBLE_PRICE_EUR = 1.0;
export const MAX_PLAUSIBLE_PRICE_EUR = 3.5;
export const PRICE_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

export interface ProviderFuelReading {
  priceEur: number;
  detectedAtIso: string;
  rawDetectedText: string;
}

export interface ProviderResult {
  sourceName: string;
  sourceUrl: string;
  fetchedAtIso: string;
  petrol: ProviderFuelReading;
  diesel: ProviderFuelReading;
  /** MIMIT: servito e self hanno lo stesso prezzo per entrambi i carburanti. */
  samePriceServed?: boolean;
}

export interface PriceProvider {
  readonly name: string;
  fetchLatestPrices(overrideUrl?: string): Promise<ProviderResult>;
}

export interface FuelOverrideConfig {
  mode: PriceMode;
  manualPrice: number | null;
  manualUpdatedAtIso: string | null;
}

export interface PersistedPriceState {
  auto: {
    petrol: ProviderFuelReading | null;
    diesel: ProviderFuelReading | null;
    lastSuccessfulFetchIso: string | null;
    sourceName: string;
    samePriceServed?: boolean;
  };
  overrides: {
    petrol: FuelOverrideConfig;
    diesel: FuelOverrideConfig;
  };
  diagnostics: {
    lastAttemptIso: string | null;
    lastErrorMessage: string | null;
    lastErrorAtIso: string | null;
    consecutiveFailures: number;
  };
}

export interface PublicFuelDisplay {
  fuel: FuelKey;
  priceEur: number | null;
  updatedAtIso: string | null;
  mode: PriceMode;
  isStale: boolean;
  /** Manuale: timestamp di verifica che avanza ogni 15 minuti. */
  verifiedAtIso: string | null;
}

export interface PublicPricesPayload {
  petrol: PublicFuelDisplay;
  diesel: PublicFuelDisplay;
  hasAnyError: boolean;
  lastSuccessfulFetchIso: string | null;
  samePriceServed: boolean;
  sourceName: string;
  sourceUrl: string;
}

export function isPlausibleFuelPrice(value: number): boolean {
  return (
    Number.isFinite(value) &&
    value >= MIN_PLAUSIBLE_PRICE_EUR &&
    value <= MAX_PLAUSIBLE_PRICE_EUR
  );
}

export function createInitialPriceState(): PersistedPriceState {
  return {
    auto: {
      petrol: null,
      diesel: null,
      lastSuccessfulFetchIso: null,
      sourceName: "mimit",
    },
    overrides: {
      petrol: { mode: "auto", manualPrice: null, manualUpdatedAtIso: null },
      diesel: { mode: "auto", manualPrice: null, manualUpdatedAtIso: null },
    },
    diagnostics: {
      lastAttemptIso: null,
      lastErrorMessage: null,
      lastErrorAtIso: null,
      consecutiveFailures: 0,
    },
  };
}
