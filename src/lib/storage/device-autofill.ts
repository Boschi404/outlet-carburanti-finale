/**
 * Salvataggio locale dei dati anagrafici/fiscali del modulo fatturazione.
 * Nessun dato viene inviato al server o conservato in un database:
 * tutto resta nel localStorage del dispositivo dell'utente.
 */

const STORAGE_KEY = "oc-remember-me";

export interface SavedInvoiceDetails {
  businessOrFullName?: string;
  vatNumber?: string;
  vatOrTaxCode?: string;
  taxCode?: string;
  sdiCode?: string;
  pec?: string;
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  email?: string;
  phone?: string;
  savedAt?: string;
}

function allowedKeys(): Array<keyof SavedInvoiceDetails> {
  return [
    "businessOrFullName",
    "vatNumber",
    "vatOrTaxCode",
    "taxCode",
    "sdiCode",
    "pec",
    "address",
    "city",
    "province",
    "postalCode",
    "email",
    "phone",
  ];
}

export function loadSavedInvoiceDetails(): SavedInvoiceDetails | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return parsed as SavedInvoiceDetails;
  } catch {
    return null;
  }
}

export function saveInvoiceDetails(details: SavedInvoiceDetails): boolean {
  if (typeof window === "undefined") return false;
  try {
    const clean: SavedInvoiceDetails = {};
    for (const key of allowedKeys()) {
      const value = details[key];
      if (typeof value === "string") clean[key] = value;
    }
    clean.savedAt = new Date().toISOString();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

export function clearSavedInvoiceDetails(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage non disponibile: nessun effetto */
  }
}
