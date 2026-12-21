import { NextResponse } from "next/server";
import { sendInvoiceEmail, INVOICE_EMAIL_TO } from "@/lib/email/resend";
import {
  ALLOWED_RECEIPT_MIME,
  MAX_TOTAL_BYTES,
  newCustomerSchema,
  validateReceiptFiles,
  type FuelType,
} from "@/lib/forms/schema";
import {
  checkInvoiceRateLimit,
  getInvoiceClientIp,
} from "@/lib/forms/rate-limit";

export const runtime = "nodejs";

/** Margine per multipart, campi di testo e header HTTP. */
const MAX_REQUEST_BYTES = MAX_TOTAL_BYTES + 256 * 1024;

const FUEL_LABELS: Record<FuelType, string> = {
  diesel: "Gasolio",
  petrol: "Benzina",
};

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function isUploadedFile(value: FormDataEntryValue | null): value is File {
  return (
    value !== null &&
    typeof value !== "string" &&
    typeof (value as File).arrayBuffer === "function"
  );
}

function fieldErrorsFrom(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string[]> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    (errors[key] ??= []).push(issue.message);
  }
  return errors;
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Richiesta troppo grande." },
      { status: 413 },
    );
  }

  // Honeypot: risposta di successo finta, senza consumare il rate limit.
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Richiesta non valida." },
      { status: 400 },
    );
  }

  if (field(formData, "website").trim() !== "") {
    return NextResponse.json({ ok: true, simulated: true });
  }

  const ip = getInvoiceClientIp(request.headers);
  const rateLimit = checkInvoiceRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Troppe richieste da questo dispositivo. Riprova tra qualche minuto.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      },
    );
  }

  const vehicles = [];
  for (let index = 0; index < 4; index += 1) {
    const plate = field(formData, `plate${index}`).trim();
    const fuel = field(formData, `fuel${index}`).trim();
    if (!plate && !fuel) continue;
    vehicles.push({ plate, fuel });
  }

  const payload = {
    customerType: field(formData, "customerType"),
    businessOrFullName: field(formData, "businessOrFullName"),
    vatNumber: field(formData, "vatNumber"),
    taxCode: field(formData, "taxCode"),
    sdiCode: field(formData, "sdiCode"),
    pec: field(formData, "pec"),
    address: field(formData, "address"),
    city: field(formData, "city"),
    province: field(formData, "province"),
    postalCode: field(formData, "postalCode"),
    email: field(formData, "email"),
    phone: field(formData, "phone"),
    vehicles,
    notes: field(formData, "notes"),
    privacy: field(formData, "privacy") === "true",
  };

  const parsed = newCustomerSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Controlla i campi evidenziati e riprova.",
        fieldErrors: fieldErrorsFrom(parsed.error.issues),
      },
      { status: 400 },
    );
  }

  const rawFiles = formData
    .getAll("receipts")
    .filter(isUploadedFile)
    .filter((file) => file.size > 0);
  const fileCheck = validateReceiptFiles(rawFiles, 0);
  if (!fileCheck.ok) {
    return NextResponse.json(
      { ok: false, error: fileCheck.message },
      { status: 400 },
    );
  }

  const attachments = [];
  for (const file of rawFiles) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const safeName = file.name.replace(/[^\w.\-() ]/g, "_").slice(0, 160) || "scontrino";
    attachments.push({
      filename: safeName,
      content: buffer,
      contentType: ALLOWED_RECEIPT_MIME.includes(
        file.type as (typeof ALLOWED_RECEIPT_MIME)[number],
      )
        ? file.type
        : undefined,
    });
  }

  const data = parsed.data;
  const vehicleLines = data.vehicles
    .map(
      (vehicle) =>
        `  - ${vehicle.plate.replace(/\s/g, "").toUpperCase()} — ${
          FUEL_LABELS[vehicle.fuel] ?? vehicle.fuel
        }`,
    )
    .join("\n");

  const text = [
    "NUOVA RICHIESTA DI FATTURAZIONE ELETTRONICA — Outlet Carburanti Srl",
    "",
    `Tipologia cliente: ${data.customerType}`,
    `Ragione sociale / Nome e cognome: ${data.businessOrFullName}`,
    `Partita IVA: ${data.vatNumber || "—"}`,
    `Codice fiscale: ${data.taxCode || "—"}`,
    `Codice SDI: ${data.sdiCode || "—"}`,
    `PEC: ${data.pec || "—"}`,
    `Indirizzo: ${data.address}`,
    `Città: ${data.city}`,
    `Provincia: ${data.province.toUpperCase()}`,
    `CAP: ${data.postalCode}`,
    `Email: ${data.email}`,
    `Telefono: ${data.phone}`,
    "",
    "Veicoli:",
    vehicleLines,
    "",
    `Note: ${data.notes || "—"}`,
    `Scontrini allegati: ${attachments.length}`,
    "",
    `Destinatario: ${INVOICE_EMAIL_TO}`,
  ].join("\n");

  const result = await sendInvoiceEmail({
    subject: `Nuova registrazione fatturazione — ${data.businessOrFullName}`,
    text,
    replyTo: data.email,
    attachments,
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error ?? "Invio non riuscito." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, simulated: result.simulated });
}
