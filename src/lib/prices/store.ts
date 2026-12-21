import { createInitialPriceState, type PersistedPriceState } from "./types";

const PRICE_STATE_KEY = "oc:fuel-prices:v1";

export interface PriceStore {
  readonly backendName: "upstash-redis" | "memory";
  read(): Promise<PersistedPriceState>;
  write(state: PersistedPriceState): Promise<void>;
}

class UpstashRedisPriceStore implements PriceStore {
  public readonly backendName = "upstash-redis" as const;

  constructor(
    private readonly restUrl: string,
    private readonly restToken: string
  ) {}

  async read(): Promise<PersistedPriceState> {
    const base = this.restUrl.replace(/\/+$/, "");
    const res = await fetch(`${base}/get/${encodeURIComponent(PRICE_STATE_KEY)}`, {
      headers: { Authorization: `Bearer ${this.restToken}` },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Upstash Redis GET failed: ${res.status}`);
    const json = (await res.json()) as { result?: string | null };
    if (!json.result) return createInitialPriceState();
    return JSON.parse(json.result) as PersistedPriceState;
  }

  async write(state: PersistedPriceState): Promise<void> {
    const base = this.restUrl.replace(/\/+$/, "");
    const res = await fetch(`${base}/set/${encodeURIComponent(PRICE_STATE_KEY)}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.restToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(JSON.stringify(state)),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Upstash Redis SET failed: ${res.status}`);
  }
}

let memoryState: PersistedPriceState | null = null;

class MemoryPriceStore implements PriceStore {
  public readonly backendName = "memory" as const;

  async read(): Promise<PersistedPriceState> {
    return memoryState ?? createInitialPriceState();
  }

  async write(state: PersistedPriceState): Promise<void> {
    memoryState = state;
  }
}

export function getPriceStore(): PriceStore {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (upstashUrl && upstashToken) {
    return new UpstashRedisPriceStore(upstashUrl, upstashToken);
  }
  return new MemoryPriceStore();
}
