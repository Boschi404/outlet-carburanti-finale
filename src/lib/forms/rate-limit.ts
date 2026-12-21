/**
 * Rate limit in memoria, best effort.
 *
 * Non è condiviso tra istanze serverless e non sopravvive a un riavvio:
 * serve solo a scoraggiare invii ripetuti dallo stesso IP. Per la produzione
 * va sostituito con un backend distribuito (es. Upstash Redis).
 */

export const INVOICE_RATE_LIMIT_MAX = 5;
export const INVOICE_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

interface InvoiceBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, InvoiceBucket>();

export interface InvoiceRateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkInvoiceRateLimit(
  ip: string,
  suffix = "invoicing",
): InvoiceRateLimitResult {
  const now = Date.now();
  const key = `${suffix}:${ip || "unknown"}`;

  // Pulizia occasionsale dei bucket scaduti per non trattenere memoria.
  if (buckets.size > 512) {
    for (const [bucketKey, value] of buckets) {
      if (value.resetAt <= now) buckets.delete(bucketKey);
    }
  }

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, {
      count: 1,
      resetAt: now + INVOICE_RATE_LIMIT_WINDOW_MS,
    });
    return {
      allowed: true,
      remaining: INVOICE_RATE_LIMIT_MAX - 1,
      retryAfterSeconds: Math.ceil(INVOICE_RATE_LIMIT_WINDOW_MS / 1000),
    };
  }

  if (existing.count >= INVOICE_RATE_LIMIT_MAX) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((existing.resetAt - now) / 1000),
      ),
    };
  }

  existing.count += 1;
  buckets.set(key, existing);
  return {
    allowed: true,
    remaining: Math.max(0, INVOICE_RATE_LIMIT_MAX - existing.count),
    retryAfterSeconds: Math.max(
      1,
      Math.ceil((existing.resetAt - now) / 1000),
    ),
  };
}

export function getInvoiceClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}
