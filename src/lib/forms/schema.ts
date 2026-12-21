import { z } from "zod";

/* -------------------------------------------------------------------------- */
/* Limiti condivisi (client + server)                                          */
/* -------------------------------------------------------------------------- */

export const MAX_RECEIPT_FILES = 8;
/** 3,8 MB espressi in byte (3,8 * 1024 * 1024). */
export const MAX_TOTAL_BYTES = 3_981_312;
export const MAX_SINGLE_FILE_BYTES = MAX_TOTAL_BYTES;
export const MAX_NOTES_LENGTH = 1000;

export const ALLOWED_RECEIPT_MIME = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export const FUEL_VALUES = ["diesel", "petrol"] as const;
export const CUSTOMER_TYPES = ["azienda", "professionista", "privato"] as const;
export const INVOICE_TIMINGS = ["subito", "fine_mese"] as const;

export type CustomerType = (typeof CUSTOMER_TYPES)[number];
export type FuelType = (typeof FUEL_VALUES)[number];
export type InvoiceTiming = (typeof INVOICE_TIMINGS)[number];

/* -------------------------------------------------------------------------- */
/* Regex                                                                       */
/* -------------------------------------------------------------------------- */

const VAT_RE = /^\d{11}$/;
const FISCAL_CODE_RE = /^[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]$/;
const SDI_RE = /^[A-Z0-9]{7}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PLATE_RE = /^[A-Z]{2}\d{3}[A-Z]{2}$/;
const PROVINCE_RE = /^[A-Z]{2}$/;
const POSTAL_CODE_RE = /^\d{5}$/;
const PHONE_RE = /^[+()\d\s.-]{6,24}$/;

/* -------------------------------------------------------------------------- */
/* Validazione fiscale italiana                                                */
/* -------------------------------------------------------------------------- */

export function cleanVat(value: string): string {
  return value.replace(/[\s.]/g, "");
}

export function cleanFiscalCode(value: string): string {
  return value.replace(/\s/g, "").toUpperCase();
}

/**
 * Partita IVA italiana: 11 cifre, controllo mod-10 sulle prime 10 cifre.
 * Le cifre in posizione pari (1-indexed) vengono raddoppiate e, se il
 * risultato supera 9, gli viene sottratto 9.
 */
export function isValidVatNumber(raw: string): boolean {
  const vat = cleanVat(raw);
  if (!VAT_RE.test(vat)) return false;

  let sum = 0;
  for (let i = 0; i < 10; i += 1) {
    const digit = vat.charCodeAt(i) - 48;
    if (i % 2 === 1) {
      const doubled = digit * 2;
      sum += doubled > 9 ? doubled - 9 : doubled;
    } else {
      sum += digit;
    }
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit === vat.charCodeAt(10) - 48;
}

/** Tabella di omocodia: cifra -> lettera (art. 6 DM 23/12/1976). */
const OMOCODIA_TO_DIGIT: Record<string, string> = {
  L: "0",
  M: "1",
  N: "2",
  P: "3",
  Q: "4",
  R: "5",
  S: "6",
  T: "7",
  U: "8",
  V: "9",
};

/** Posizioni (0-indexed) delle 7 cifre sostituibili per omocodia. */
const OMOCODIA_POSITIONS = [6, 7, 9, 10, 12, 13, 14];

/** Riporta un codice fiscale omocodico alla sua forma numerica. */
export function normalizeFiscalCode(raw: string): string {
  const code = cleanFiscalCode(raw);
  if (code.length !== 16) return code;
  const chars = code.split("");
  for (const position of OMOCODIA_POSITIONS) {
    const digit = OMOCODIA_TO_DIGIT[chars[position]];
    if (digit) chars[position] = digit;
  }
  return chars.join("");
}

/** Valori non sequenziali per le posizioni dispari (1-indexed). */
const ODD_CHAR_VALUES: Record<string, number> = {
  "0": 1, "1": 0, "2": 5, "3": 7, "4": 9, "5": 13, "6": 15, "7": 17, "8": 19, "9": 21,
  A: 1, B: 0, C: 5, D: 7, E: 9, F: 13, G: 15, H: 17, I: 19, J: 21,
  K: 2, L: 4, M: 18, N: 20, O: 11, P: 3, Q: 6, R: 8, S: 12,
  T: 14, U: 16, V: 10, W: 22, X: 25, Y: 24, Z: 23,
};

/** Valori sequenziali per le posizioni pari (1-indexed). */
const EVEN_CHAR_VALUES: Record<string, number> = {
  "0": 0, "1": 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9,
  A: 0, B: 1, C: 2, D: 3, E: 4, F: 5, G: 6, H: 7, I: 8, J: 9,
  K: 10, L: 11, M: 12, N: 13, O: 14, P: 15, Q: 16, R: 17, S: 18,
  T: 19, U: 20, V: 21, W: 22, X: 23, Y: 24, Z: 25,
};

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function computeFiscalCodeCheckChar(first15: string): string {
  let sum = 0;
  for (let i = 0; i < 15; i += 1) {
    const table = i % 2 === 0 ? ODD_CHAR_VALUES : EVEN_CHAR_VALUES;
    const value = table[first15[i]];
    if (value === undefined) return "";
    sum += value;
  }
  return ALPHABET[sum % 26];
}

/**
 * Codice fiscale italiano: 16 caratteri, omocodia ammessa, giorno 01-31 e
 * carattere di controllo (CIN) ricalcolato.
 */
export function isValidFiscalCode(raw: string): boolean {
  const code = normalizeFiscalCode(raw);
  if (!FISCAL_CODE_RE.test(code)) return false;
  const day = Number(code.slice(9, 11));
  if (day < 1 || day > 31) return false;
  return computeFiscalCodeCheckChar(code.slice(0, 15)) === code[15];
}

export function isValidSdiCode(raw: string): boolean {
  return SDI_RE.test(raw.trim().toUpperCase());
}

export function isValidEmail(raw: string): boolean {
  return EMAIL_RE.test(raw.trim());
}

export function isValidPlate(raw: string): boolean {
  return PLATE_RE.test(raw.replace(/\s/g, "").toUpperCase());
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/* -------------------------------------------------------------------------- */
/* Schemi condivisi                                                            */
/* -------------------------------------------------------------------------- */

const emailField = z
  .string()
  .trim()
  .refine((value) => isValidEmail(value), "Inserisci un indirizzo email valido.");

const notesField = z
  .string()
  .trim()
  .max(
    MAX_NOTES_LENGTH,
    `Le note non possono superare ${MAX_NOTES_LENGTH} caratteri.`,
  );

const plateField = z
  .string()
  .trim()
  .refine(
    (value) => isValidPlate(value),
    "Targa non valida (formato atteso: AB123CD).",
  );

const fuelField = z.enum(FUEL_VALUES);

const privacyField = z
  .boolean()
  .refine(
    (value) => value === true,
    "Devi leggere e accettare l'informativa privacy.",
  );

export const vehicleSchema = z.object({
  plate: plateField,
  fuel: fuelField,
});

export const newCustomerSchema = z
  .object({
    customerType: z.enum(CUSTOMER_TYPES),
    businessOrFullName: z
      .string()
      .trim()
      .min(2, "Inserisci la ragione sociale o il nome e cognome."),
    vatNumber: z.string().trim(),
    taxCode: z.string().trim(),
    sdiCode: z.string().trim(),
    pec: z.string().trim(),
    address: z
      .string()
      .trim()
      .min(3, "Inserisci l'indirizzo di fatturazione."),
    city: z.string().trim().min(2, "Inserisci la città."),
    province: z.string().trim().refine(
      (value) => PROVINCE_RE.test(value.toUpperCase()),
      "La provincia deve avere 2 lettere (es. MI).",
    ),
    postalCode: z.string().trim().refine(
      (value) => POSTAL_CODE_RE.test(value),
      "Il CAP deve avere 5 cifre.",
    ),
    email: emailField,
    phone: z.string().trim().refine(
      (value) => PHONE_RE.test(value) && value.replace(/\D/g, "").length >= 6,
      "Inserisci un numero di telefono valido.",
    ),
    vehicles: z
      .array(vehicleSchema)
      .min(1, "Inserisci almeno un veicolo.")
      .max(4, "Puoi inserire al massimo 4 veicoli."),
    notes: notesField,
    privacy: privacyField,
  })
  .superRefine((data, ctx) => {
    const isPrivate = data.customerType === "privato";
    const vat = cleanVat(data.vatNumber);
    const fiscalCode = cleanFiscalCode(data.taxCode);
    const sdi = data.sdiCode.trim().toUpperCase();
    const pec = data.pec.trim();

    if (!isPrivate) {
      if (!isValidVatNumber(vat)) {
        ctx.addIssue({
          code: "custom",
          path: ["vatNumber"],
          message: "Partita IVA non valida: servono 11 cifre con checksum corretto.",
        });
      }
    } else if (vat && !isValidVatNumber(vat)) {
      ctx.addIssue({
        code: "custom",
        path: ["vatNumber"],
        message: "Partita IVA non valida: servono 11 cifre con checksum corretto.",
      });
    }

    if (isPrivate) {
      if (!isValidFiscalCode(fiscalCode)) {
        ctx.addIssue({
          code: "custom",
          path: ["taxCode"],
          message: "Codice fiscale non valido: servono 16 caratteri corretti.",
        });
      }
    } else if (fiscalCode && !isValidFiscalCode(fiscalCode)) {
      ctx.addIssue({
        code: "custom",
        path: ["taxCode"],
        message: "Codice fiscale non valido: servono 16 caratteri corretti.",
      });
    }

    const hasSdi = sdi.length > 0;
    const hasPec = pec.length > 0;

    if (!hasSdi && !hasPec) {
      ctx.addIssue({
        code: "custom",
        path: ["sdiCode"],
        message: "Inserisci il codice SDI (7 caratteri) oppure la PEC.",
      });
      ctx.addIssue({
        code: "custom",
        path: ["pec"],
        message: "Inserisci il codice SDI (7 caratteri) oppure la PEC.",
      });
    } else {
      if (hasSdi && !isValidSdiCode(sdi)) {
        ctx.addIssue({
          code: "custom",
          path: ["sdiCode"],
          message: "Il codice SDI deve avere 7 caratteri alfanumerici.",
        });
      }
      if (hasPec && !isValidEmail(pec)) {
        ctx.addIssue({
          code: "custom",
          path: ["pec"],
          message: "Inserisci un indirizzo PEC valido.",
        });
      }
    }
  });

export const existingCustomerSchema = z.object({
  businessOrFullName: z
    .string()
    .trim()
    .min(2, "Inserisci la ragione sociale o il nome e cognome."),
  vatOrTaxCode: z.string().trim().refine(
    (value) =>
      isValidVatNumber(cleanVat(value)) ||
      isValidFiscalCode(cleanFiscalCode(value)),
    "Inserisci una Partita IVA (11 cifre) o un Codice Fiscale (16 caratteri) valido.",
  ),
  email: emailField,
  plate: plateField,
  fuel: fuelField,
  timing: z.enum(INVOICE_TIMINGS),
  notes: notesField,
  privacy: privacyField,
});

export type NewCustomerValues = z.input<typeof newCustomerSchema>;
export type ExistingCustomerValues = z.input<typeof existingCustomerSchema>;

/* -------------------------------------------------------------------------- */
/* Validazione allegati (condivisa)                                            */
/* -------------------------------------------------------------------------- */

export interface ReceiptFileLike {
  name: string;
  size: number;
  type: string;
}

export type FileValidationResult =
  | { ok: true }
  | { ok: false; code: string; message: string };

export function validateReceiptFiles(
  files: readonly ReceiptFileLike[],
  minFiles = 0,
): FileValidationResult {
  if (files.length < minFiles) {
    return {
      ok: false,
      code: "missing",
      message: "Allega almeno uno scontrino (foto o PDF).",
    };
  }
  if (files.length > MAX_RECEIPT_FILES) {
    return {
      ok: false,
      code: "tooManyFiles",
      message: `Puoi allegare al massimo ${MAX_RECEIPT_FILES} file.`,
    };
  }

  let total = 0;
  for (const file of files) {
    if (!ALLOWED_RECEIPT_MIME.includes(file.type as (typeof ALLOWED_RECEIPT_MIME)[number])) {
      return {
        ok: false,
        code: "fileTypeInvalid",
        message: `${file.name}: formato non supportato. Usa JPG, PNG, WEBP o PDF.`,
      };
    }
    if (file.size <= 0) {
      return {
        ok: false,
        code: "empty",
        message: `${file.name}: il file è vuoto.`,
      };
    }
    if (file.size > MAX_SINGLE_FILE_BYTES) {
      return {
        ok: false,
        code: "fileTooBig",
        message: `${file.name}: supera il limite di ${formatBytes(MAX_SINGLE_FILE_BYTES)} per file.`,
      };
    }
    total += file.size;
  }

  if (total > MAX_TOTAL_BYTES) {
    return {
      ok: false,
      code: "totalTooBig",
      message: `Il totale degli allegati supera ${formatBytes(MAX_TOTAL_BYTES)}. Riduci le foto o invia in due volte.`,
    };
  }

  return { ok: true };
}
