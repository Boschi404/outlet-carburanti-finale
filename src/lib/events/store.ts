import { promises as fs } from "node:fs";
import path from "node:path";
import { createInitialEventsState, type PersistedEventsState } from "./types";

const KEY = "oc:events:v1";
const FILE_PATH = path.join(process.cwd(), ".data", "events.json");

export interface EventsStore {
  readonly backendName: "upstash-redis" | "file";
  read(): Promise<PersistedEventsState>;
  write(state: PersistedEventsState): Promise<void>;
}

function upstash(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

class UpstashEventsStore implements EventsStore {
  public readonly backendName = "upstash-redis" as const;
  constructor(private readonly cfg: { url: string; token: string }) {}

  async read(): Promise<PersistedEventsState> {
    const res = await fetch(`${this.cfg.url}/get/${encodeURIComponent(KEY)}`, {
      headers: { Authorization: `Bearer ${this.cfg.token}` },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Upstash Redis GET failed: ${res.status}`);
    const json = (await res.json()) as { result?: string | null };
    if (!json.result) return createInitialEventsState();
    return JSON.parse(json.result) as PersistedEventsState;
  }

  async write(state: PersistedEventsState): Promise<void> {
    const res = await fetch(`${this.cfg.url}/set/${encodeURIComponent(KEY)}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.cfg.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(JSON.stringify(state)),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Upstash Redis SET failed: ${res.status}`);
  }
}

class FileEventsStore implements EventsStore {
  public readonly backendName = "file" as const;

  async read(): Promise<PersistedEventsState> {
    try {
      const raw = await fs.readFile(FILE_PATH, "utf8");
      return JSON.parse(raw) as PersistedEventsState;
    } catch {
      return createInitialEventsState();
    }
  }

  async write(state: PersistedEventsState): Promise<void> {
    await fs.mkdir(path.dirname(FILE_PATH), { recursive: true });
    await fs.writeFile(FILE_PATH, JSON.stringify(state, null, 2), "utf8");
  }
}

export function getEventsStore(): EventsStore {
  const cfg = upstash();
  return cfg ? new UpstashEventsStore(cfg) : new FileEventsStore();
}
