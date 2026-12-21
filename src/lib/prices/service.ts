import { MimitPriceProvider } from "./mimit";
import { getPriceStore } from "./store";
import {
  isPlausibleFuelPrice,
  PRICE_CACHE_TTL_MS,
  type FuelKey,
  type PersistedPriceState,
  type PriceMode,
  type PriceProvider,
  type PublicFuelDisplay,
  type PublicPricesPayload,
} from "./types";

let inFlightRefresh: Promise<PersistedPriceState> | null = null;

function isCacheFresh(state: PersistedPriceState): boolean {
  const lastSuccess = state.auto.lastSuccessfulFetchIso;
  if (!lastSuccess || !state.auto.petrol || !state.auto.diesel) {
    return false;
  }
  const ageMs = Date.now() - new Date(lastSuccess).getTime();
  return ageMs >= 0 && ageMs < PRICE_CACHE_TTL_MS;
}

export async function refreshPricesFromProvider(options?: {
  provider?: PriceProvider;
  overrideUrl?: string;
  forceFresh?: boolean;
}): Promise<PersistedPriceState> {
  const store = getPriceStore();
  const provider =
    options?.provider ??
    new MimitPriceProvider({ bypassCache: options?.forceFresh });
  const state = await store.read();
  const attemptIso = new Date().toISOString();

  try {
    const fetched = await provider.fetchLatestPrices(options?.overrideUrl);
    const nextState: PersistedPriceState = {
      ...state,
      auto: {
        petrol: fetched.petrol,
        diesel: fetched.diesel,
        lastSuccessfulFetchIso: fetched.fetchedAtIso,
        sourceName: fetched.sourceName,
        samePriceServed: fetched.samePriceServed ?? false,
      },
      diagnostics: {
        lastAttemptIso: attemptIso,
        lastErrorMessage: null,
        lastErrorAtIso: null,
        consecutiveFailures: 0,
      },
    };
    await store.write(nextState);
    return nextState;
  } catch (err) {
    // Stale-while-error: keep last valid auto prices and record failure diagnostics
    const errorMessage =
      err instanceof Error ? err.message : "Unknown price source error";
    const nextState: PersistedPriceState = {
      ...state,
      diagnostics: {
        lastAttemptIso: attemptIso,
        lastErrorMessage: errorMessage,
        lastErrorAtIso: attemptIso,
        consecutiveFailures: state.diagnostics.consecutiveFailures + 1,
      },
    };
    await store.write(nextState);
    return nextState;
  }
}

export async function getPriceStateWithRevalidate(options?: {
  forceRefresh?: boolean;
}): Promise<{ state: PersistedPriceState; storeBackend: string }> {
  const store = getPriceStore();
  const current = await store.read();

  if (!options?.forceRefresh && isCacheFresh(current)) {
    return { state: current, storeBackend: store.backendName };
  }

  // Avoid concurrent thundering herd refreshes; also avoid retrying every millisecond if it just failed < 2 minutes ago
  if (!options?.forceRefresh && current.diagnostics.lastAttemptIso) {
    const sinceLastAttemptMs =
      Date.now() - new Date(current.diagnostics.lastAttemptIso).getTime();
    if (sinceLastAttemptMs >= 0 && sinceLastAttemptMs < 2 * 60 * 1000 && current.diagnostics.lastErrorAtIso) {
      return { state: current, storeBackend: store.backendName };
    }
  }

  if (!inFlightRefresh) {
    inFlightRefresh = refreshPricesFromProvider({
      forceFresh: options?.forceRefresh,
    }).finally(() => {
      inFlightRefresh = null;
    });
  }

  const updated = await inFlightRefresh;
  return { state: updated, storeBackend: store.backendName };
}

/** Verifica: bucket di 3 ore, aggiornato anche se il prezzo non cambia. */
function currentVerifiedIso(): string {
  const now = new Date();
  const bucket = new Date(Math.floor(now.getTime() / (3 * 60 * 60 * 1000)) * 3 * 60 * 60 * 1000);
  return bucket.toISOString();
}

function resolveFuelDisplay(
  fuel: FuelKey,
  state: PersistedPriceState
): PublicFuelDisplay {
  const override = state.overrides[fuel];
  const autoReading = state.auto[fuel];

  if (
    override.mode === "manual" &&
    override.manualPrice !== null &&
    isPlausibleFuelPrice(override.manualPrice)
  ) {
    return {
      fuel,
      priceEur: override.manualPrice,
      updatedAtIso: override.manualUpdatedAtIso,
      mode: "manual",
      isStale: false,
      // Il prezzo è manuale ma l'orario di verifica continua ad avanzare ogni 15 min.
      verifiedAtIso: currentVerifiedIso(),
    };
  }

  const isStale =
    Boolean(state.diagnostics.lastErrorMessage) &&
    Boolean(autoReading);

  return {
    fuel,
    priceEur: autoReading?.priceEur ?? null,
    updatedAtIso: autoReading?.detectedAtIso ?? null,
    mode: "auto",
    isStale,
    // Verifica rolling di 3 ore: aggiorna anche se il prezzo MIMIT non cambia.
    verifiedAtIso: currentVerifiedIso(),
  };
}

export async function getPublicPrices(): Promise<PublicPricesPayload> {
  const { state } = await getPriceStateWithRevalidate();
  return {
    petrol: resolveFuelDisplay("petrol", state),
    diesel: resolveFuelDisplay("diesel", state),
    hasAnyError: Boolean(state.diagnostics.lastErrorMessage),
    lastSuccessfulFetchIso: state.auto.lastSuccessfulFetchIso,
    samePriceServed: state.auto.samePriceServed ?? false,
    sourceName: state.auto.sourceName || "mimit",
    sourceUrl:
      process.env.MIMIT_PRICE_CSV_URL ||
      "https://www.mimit.gov.it/images/exportCSV/prezzo_alle_8.csv",
  };
}

export async function updateFuelOverride(input: {
  fuel: FuelKey;
  mode: PriceMode;
  manualPrice?: number | null;
}): Promise<PersistedPriceState> {
  const store = getPriceStore();
  const state = await store.read();

  if (input.mode === "manual") {
    if (input.manualPrice == null || !isPlausibleFuelPrice(input.manualPrice)) {
      throw new Error(
        "Prezzo manuale non valido: inserire un valore compreso tra 1.000 e 3.500 €/l."
      );
    }
    const normalizedPrice = Number(input.manualPrice.toFixed(3));
    state.overrides[input.fuel] = {
      mode: "manual",
      manualPrice: normalizedPrice,
      manualUpdatedAtIso: new Date().toISOString(),
    };
  } else {
    state.overrides[input.fuel] = {
      ...state.overrides[input.fuel],
      mode: "auto",
    };
  }

  await store.write(state);
  return state;
}

export function formatItalianDateParts(iso: string | null): {
  date: string;
  time: string;
} | null {
  if (!iso) return null;
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return null;

  const date = new Intl.DateTimeFormat("it-IT", {
    timeZone: "Europe/Rome",
    day: "2-digit",
    month: "2-digit",
  }).format(dt);

  const time = new Intl.DateTimeFormat("it-IT", {
    timeZone: "Europe/Rome",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(dt);

  return { date, time };
}
