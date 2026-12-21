"use client";

import { useEffect, useState, type FormEvent } from "react";
import type {
  FuelKey,
  PersistedPriceState,
  PriceMode,
  PublicPricesPayload,
} from "@/lib/prices/types";

type PricesResponse = {
  state: PersistedPriceState;
  effective: PublicPricesPayload;
  storeBackend: string;
};

type Feedback = { kind: "ok" | "error"; message: string };

const FUELS: ReadonlyArray<{ key: FuelKey; label: string }> = [
  { key: "petrol", label: "Benzina" },
  { key: "diesel", label: "Gasolio" },
];

function formatTimestamp(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("it-IT", { dateStyle: "short", timeStyle: "short" });
}

/** Form di accesso, mostrato quando non è presente una sessione admin valida. */
export function AdminLoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        setError(payload.error || "Accesso non riuscito.");
        return;
      }
      window.location.reload();
    } catch {
      setError("Errore di rete. Riprova.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-md rounded-xl border border-line bg-white p-8 shadow-sm">
      <h1 className="font-display text-2xl font-semibold text-ink">
        Area riservata
      </h1>
      <p className="mt-2 text-sm text-muted">
        Inserisci la password per gestire i prezzi.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="admin-password" className="block text-sm text-ink">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            className="field min-h-11 mt-2"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
            aria-invalid={Boolean(error)}
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-ink">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="min-h-11 w-full rounded-xl bg-green px-5 font-semibold text-white shadow-sm disabled:opacity-60"
        >
          {busy ? "Accesso in corso…" : "Accedi"}
        </button>
      </form>
    </section>
  );
}

export default function AdminPanel() {
  const [data, setData] = useState<PricesResponse | null>(null);
  const [loadError, setLoadError] = useState("");
  const [mode, setMode] = useState<Record<FuelKey, PriceMode>>({
    petrol: "auto",
    diesel: "auto",
  });
  const [manualPrice, setManualPrice] = useState<Record<FuelKey, string>>({
    petrol: "",
    diesel: "",
  });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [savingFuel, setSavingFuel] = useState<FuelKey | null>(null);
  const [busyAction, setBusyAction] = useState<"" | "refresh" | "simulate_failure" | "logout">("");

  async function load() {
    setLoadError("");
    try {
      const response = await fetch("/api/admin/prices", { cache: "no-store" });
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(payload.error || `Errore HTTP ${response.status}`);
      }
      const json = (await response.json()) as PricesResponse;
      setData(json);
      setMode({
        petrol: json.state.overrides.petrol.mode,
        diesel: json.state.overrides.diesel.mode,
      });
      setManualPrice({
        petrol:
          json.state.overrides.petrol.manualPrice != null
            ? json.state.overrides.petrol.manualPrice.toFixed(3)
            : "",
        diesel:
          json.state.overrides.diesel.manualPrice != null
            ? json.state.overrides.diesel.manualPrice.toFixed(3)
            : "",
      });
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Errore nel caricamento dei prezzi."
      );
    }
  }

  useEffect(() => {
    // Caricamento iniziale dei prezzi: l'aggiornamento dello stato avviene
    // dopo il fetch, non in modo sincrono durante il render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  async function postAction(
    body: Record<string, unknown>,
    successMessage: string
  ) {
    setFeedback(null);
    try {
      const response = await fetch("/api/admin/prices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        setFeedback({
          kind: "error",
          message: payload.error || "Operazione non riuscita.",
        });
        return;
      }
      await load();
      setFeedback({ kind: "ok", message: successMessage });
    } catch {
      setFeedback({ kind: "error", message: "Errore di rete. Riprova." });
    }
  }

  async function handleSave(fuel: FuelKey) {
    const selectedMode = mode[fuel];
    let price: number | null = null;

    if (selectedMode === "manual") {
      const raw = manualPrice[fuel].replace(",", ".").trim();
      const value = Number(raw);
      if (
        !raw ||
        !Number.isFinite(value) ||
        value < 1 ||
        value > 3.5
      ) {
        setFeedback({
          kind: "error",
          message: "Inserisci un prezzo valido tra 1.000 e 3.500 €/l (3 decimali).",
        });
        return;
      }
      price = Math.round(value * 1000) / 1000;
    }

    setSavingFuel(fuel);
    await postAction(
      { action: "update", fuel, mode: selectedMode, manualPrice: price },
      selectedMode === "manual"
        ? "Prezzo manuale salvato."
        : "Modalità automatica attivata."
    );
    setSavingFuel(null);
  }

  async function handleGlobalAction(action: "refresh" | "simulate_failure") {
    setBusyAction(action);
    await postAction(
      { action },
      action === "refresh"
        ? "Prezzi aggiornati da MIMIT."
        : "Errore fonte simulato: prezzi precedenti mantenuti (stale)."
    );
    setBusyAction("");
  }

  async function handleLogout() {
    setBusyAction("logout");
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      window.location.reload();
    }
  }

  const sourceName =
    data?.effective.sourceName || data?.state.auto.sourceName || "mimit";
  const sourceLabel = sourceName.toUpperCase();
  const samePriceServed =
    data?.effective.samePriceServed ?? data?.state.auto.samePriceServed ?? false;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">
            Gestione prezzi
          </h1>
          <p className="mt-1 text-sm text-muted">
            Benzina e Gasolio — pannello riservato
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={busyAction === "logout"}
          className="min-h-11 rounded-xl border border-line bg-white px-5 text-ink shadow-sm disabled:opacity-60"
        >
          Esci
        </button>
      </header>

      <section className="rounded-xl border border-line bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl font-semibold text-ink">
          Controllo automatico
        </h2>
        <p className="mt-2 text-sm text-muted">
          Controllo automatico ogni 15 minuti dal CSV del Ministero (MIMIT).
        </p>
        <p className="mt-1 text-sm text-muted">
          In modalità manuale l&apos;orario di verifica continua ad aggiornarsi
          ogni 15 minuti.
        </p>
      </section>

      <section className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => handleGlobalAction("refresh")}
          disabled={busyAction !== ""}
          className="min-h-11 rounded-xl bg-green px-5 font-semibold text-white shadow-sm disabled:opacity-60"
        >
          {busyAction === "refresh" ? "Aggiornamento…" : "Aggiorna ora da MIMIT"}
        </button>
        <button
          type="button"
          onClick={() => handleGlobalAction("simulate_failure")}
          disabled={busyAction !== ""}
          className="min-h-11 rounded-xl border border-line bg-white px-5 text-ink shadow-sm disabled:opacity-60"
        >
          {busyAction === "simulate_failure"
            ? "Simulazione…"
            : "Simula errore fonte"}
        </button>
      </section>

      {feedback && (
        <p
          role="status"
          className="rounded-xl border border-line bg-white p-4 text-sm text-ink shadow-sm"
        >
          {feedback.message}
        </p>
      )}

      {loadError && (
        <p role="alert" className="rounded-xl border border-line bg-white p-4 text-sm text-ink shadow-sm">
          {loadError}
        </p>
      )}

      {!data ? (
        <p className="text-sm text-muted">Caricamento dei prezzi…</p>
      ) : (
        <>
          <section className="rounded-xl border border-line bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-semibold text-ink">Fonte</h2>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Nome fonte</dt>
                <dd className="text-ink">{sourceLabel}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Stesso prezzo servito/self</dt>
                <dd className="text-ink">{samePriceServed ? "Sì" : "No"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Ultimo successo</dt>
                <dd className="text-ink">
                  {formatTimestamp(data.effective.lastSuccessfulFetchIso)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Backend</dt>
                <dd className="text-ink">{data.storeBackend}</dd>
              </div>
            </dl>
            {data.state.diagnostics.lastErrorMessage && (
              <p className="mt-3 text-sm text-ink">
                Ultimo errore: {data.state.diagnostics.lastErrorMessage}
              </p>
            )}
          </section>

          <div className="grid gap-6 md:grid-cols-2">
            {FUELS.map(({ key, label }) => {
              const display = data.effective[key];
              const selectedMode = mode[key];
              const isSaving = savingFuel === key;

              return (
                <section
                  key={key}
                  className="rounded-xl border border-line bg-white p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-xl font-semibold text-ink">
                      {label}
                    </h2>
                    <div className="flex flex-wrap justify-end gap-2">
                      <span className="rounded-xl border border-line px-3 py-1 text-xs text-ink">
                        {display.mode === "manual" ? "Manuale" : "Automatico"}
                      </span>
                      {display.isStale && (
                        <span className="rounded-xl border border-line bg-bone px-3 py-1 text-xs text-ink">
                          stale
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="mt-4 text-3xl font-semibold text-ink">
                    {display.priceEur != null
                      ? `${display.priceEur.toFixed(3)} €/l`
                      : "—"}
                  </p>

                  <dl className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted">Prezzo aggiornato</dt>
                      <dd className="text-ink">
                        {formatTimestamp(display.updatedAtIso)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted">Verifica</dt>
                      <dd className="text-ink">
                        {formatTimestamp(display.verifiedAtIso)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted">Fonte</dt>
                      <dd className="text-ink">{sourceLabel}</dd>
                    </div>
                  </dl>

                  <div className="mt-6 border-t border-line pt-5">
                    <fieldset>
                      <legend className="text-sm text-ink">Modalità</legend>
                      <div className="mt-2 flex flex-wrap gap-5">
                        <label className="flex items-center gap-2 text-sm text-ink">
                          <input
                            type="radio"
                            name={`mode-${key}`}
                            value="auto"
                            checked={selectedMode === "auto"}
                            onChange={() => setMode((prev) => ({ ...prev, [key]: "auto" }))}
                          />
                          Automatico
                        </label>
                        <label className="flex items-center gap-2 text-sm text-ink">
                          <input
                            type="radio"
                            name={`mode-${key}`}
                            value="manual"
                            checked={selectedMode === "manual"}
                            onChange={() => setMode((prev) => ({ ...prev, [key]: "manual" }))}
                          />
                          Manuale
                        </label>
                      </div>
                    </fieldset>

                    <div className="mt-4">
                      <label
                        htmlFor={`price-${key}`}
                        className="block text-sm text-ink"
                      >
                        Prezzo manuale (€/l)
                      </label>
                      <input
                        id={`price-${key}`}
                        type="number"
                        min={1}
                        max={3.5}
                        step={0.001}
                        inputMode="decimal"
                        placeholder="1.000 — 3.500"
                        className="field min-h-11 mt-2"
                        value={manualPrice[key]}
                        onChange={(event) =>
                          setManualPrice((prev) => ({
                            ...prev,
                            [key]: event.target.value,
                          }))
                        }
                        disabled={selectedMode !== "manual"}
                      />
                      <p className="mt-1 text-xs text-muted">
                        3 decimali, da 1.000 a 3.500 €/l.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSave(key)}
                      disabled={isSaving || busyAction !== ""}
                      className="min-h-11 mt-5 w-full rounded-xl bg-green px-5 font-semibold text-white shadow-sm disabled:opacity-60"
                    >
                      {isSaving ? "Salvataggio…" : "Salva"}
                    </button>
                  </div>
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
