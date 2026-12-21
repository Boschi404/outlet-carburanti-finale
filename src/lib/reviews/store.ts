import { promises as fs } from "node:fs";
import path from "node:path";
import { EMPTY_REVIEWS, type ReviewsState } from "./types";

const KEY = "oc:reviews:v1";
const FILE_PATH = path.join(process.cwd(), ".data", "reviews.json");

export interface ReviewsStore {
  readonly backendName: "upstash-redis" | "file";
  read(): Promise<ReviewsState>;
  write(state: ReviewsState): Promise<void>;
}

function upstash() {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

class UpstashReviewsStore implements ReviewsStore {
  public readonly backendName = "upstash-redis" as const;
  constructor(private readonly cfg: { url: string; token: string }) {}

  async read(): Promise<ReviewsState> {
    const res = await fetch(`${this.cfg.url}/get/${encodeURIComponent(KEY)}`, {
      headers: { Authorization: `Bearer ${this.cfg.token}` }, cache: "no-store",
    });
    if (!res.ok) throw new Error(`Upstash Redis GET failed: ${res.status}`);
    const json = (await res.json()) as { result?: string | null };
    if (!json.result) return { ...EMPTY_REVIEWS };
    return JSON.parse(json.result) as ReviewsState;
  }

  async write(state: ReviewsState): Promise<void> {
    const res = await fetch(`${this.cfg.url}/set/${encodeURIComponent(KEY)}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.cfg.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(JSON.stringify(state)), cache: "no-store",
    });
    if (!res.ok) throw new Error(`Upstash Redis SET failed: ${res.status}`);
  }
}

class FileReviewsStore implements ReviewsStore {
  public readonly backendName = "file" as const;
  async read(): Promise<ReviewsState> {
    try { return JSON.parse(await fs.readFile(FILE_PATH, "utf8")) as ReviewsState; }
    catch { return { ...EMPTY_REVIEWS }; }
  }
  async write(state: ReviewsState): Promise<void> {
    await fs.mkdir(path.dirname(FILE_PATH), { recursive: true });
    await fs.writeFile(FILE_PATH, JSON.stringify(state, null, 2), "utf8");
  }
}

export function getReviewsStore(): ReviewsStore {
  const cfg = upstash();
  return cfg ? new UpstashReviewsStore(cfg) : new FileReviewsStore();
}
