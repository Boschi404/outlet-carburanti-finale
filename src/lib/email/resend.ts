import { Resend } from "resend";

/** Casella operativa che riceve le richieste di fatturazione. */
export const INVOICE_EMAIL_TO = "info@outletcarburanti.it";

const DEFAULT_FROM = `Outlet Carburanti <fatture@fatture.outletcarburanti.it>`;

export interface InvoiceEmailAttachment {
  filename: string;
  content: Buffer;
  contentType?: string;
}

export interface InvoiceEmailInput {
  subject: string;
  text: string;
  /** Email del cliente, usata come reply-to. */
  replyTo: string;
  attachments: InvoiceEmailAttachment[];
}

export interface InvoiceEmailResult {
  ok: boolean;
  simulated: boolean;
  id?: string;
  error?: string;
}

/**
 * Invia la richiesta via Resend. Senza RESEND_API_KEY la funzione non tocca la
 * rete: registra solo un riepilogo non sensibile e risponde come simulazione.
 * Nessun dato cliente viene scritto su database.
 */
export async function sendInvoiceEmail(
  input: InvoiceEmailInput,
): Promise<InvoiceEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.info("[invoicing:dry-run]", {
      subject: input.subject,
      to: INVOICE_EMAIL_TO,
      attachments: input.attachments.map((file) => ({
        name: file.filename,
        bytes: file.content.length,
      })),
    });
    return { ok: true, simulated: true };
  }

  try {
    const resend = new Resend(apiKey);
    const from = process.env.EMAIL_FROM?.trim() || DEFAULT_FROM;
    const to = process.env.INVOICE_EMAIL_TO?.trim() || INVOICE_EMAIL_TO;

    const { data, error } = await resend.emails.send({
      from,
      to: [to],
      replyTo: input.replyTo,
      subject: input.subject,
      text: input.text,
      attachments: input.attachments.map((file) => ({
        filename: file.filename,
        content: file.content,
        ...(file.contentType ? { contentType: file.contentType } : {}),
      })),
    });

    if (error) {
      console.error("[invoicing:resend]", error.message);
      return { ok: false, simulated: false, error: error.message };
    }

    return { ok: true, simulated: false, id: data?.id };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Errore sconosciuto durante l'invio.";
    console.error("[invoicing:resend]", message);
    return { ok: false, simulated: false, error: message };
  }
}
