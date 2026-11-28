import { ProviderError, type ProviderId } from "./types";

/**
 * HTTP helpers shared by every provider adapter: a hard timeout, bounded
 * retries with backoff, and a per-provider token bucket so a bulk import can
 * never walk a distributor into a 429.
 *
 * Nothing here logs headers or query strings, because they carry API keys.
 */

export interface RequestOptions {
  provider: ProviderId;
  method?: "GET" | "POST";
  headers?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
  retries?: number;
  signal?: AbortSignal;
}

const DEFAULT_TIMEOUT = 12_000;
const DEFAULT_RETRIES = 1;

export class RateLimiter {
  private timestamps: number[] = [];

  constructor(
    private readonly perMinute: number,
    private readonly now: () => number = Date.now,
  ) {}

  /** Milliseconds the caller must wait before a slot is free. */
  delayFor(): number {
    if (this.perMinute <= 0) return 0;
    const window = 60_000;
    const cutoff = this.now() - window;
    this.timestamps = this.timestamps.filter((t) => t > cutoff);
    if (this.timestamps.length < this.perMinute) return 0;
    return Math.max(0, this.timestamps[0] + window - this.now()) + 5;
  }

  record(): void {
    this.timestamps.push(this.now());
  }
}

const limiters = new Map<string, RateLimiter>();

export function limiterFor(provider: ProviderId, perMinute: number): RateLimiter {
  const key = `${provider}:${perMinute}`;
  let limiter = limiters.get(key);
  if (!limiter) {
    limiter = new RateLimiter(perMinute);
    limiters.set(key, limiter);
  }
  return limiter;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

/** Removes anything that looks like a secret before an error reaches a log. */
export function redact(message: string): string {
  return message
    .replace(/([?&](?:apiKey|apikey|key|token|client_secret)=)[^&\s]+/gi, "$1***")
    .replace(/Bearer\s+[A-Za-z0-9._-]+/g, "Bearer ***");
}

export async function fetchJson<T>(url: string, options: RequestOptions): Promise<T> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT;
  const retries = options.retries ?? DEFAULT_RETRIES;
  let attempt = 0;
  let lastError: unknown;

  while (attempt <= retries) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const onAbort = () => controller.abort();
    options.signal?.addEventListener("abort", onAbort);

    try {
      const response = await fetch(url, {
        method: options.method ?? "GET",
        headers: {
          accept: "application/json",
          ...(options.body === undefined ? {} : { "content-type": "application/json" }),
          ...options.headers,
        },
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        signal: controller.signal,
        cache: "no-store",
      });

      if (!response.ok) {
        const retryable = response.status === 429 || response.status >= 500;
        const detail = redact((await response.text().catch(() => "")).slice(0, 200));
        throw new ProviderError(
          options.provider,
          `HTTP ${response.status}${detail ? `: ${detail}` : ""}`,
          response.status,
          retryable,
        );
      }

      return (await response.json()) as T;
    } catch (error) {
      lastError = error;
      const retryable =
        error instanceof ProviderError
          ? error.retryable
          : (error as { name?: string })?.name === "AbortError" ||
            (error as { name?: string })?.name === "TypeError";
      if (!retryable || attempt === retries) break;
      await sleep(400 * 2 ** attempt, options.signal);
    } finally {
      clearTimeout(timer);
      options.signal?.removeEventListener("abort", onAbort);
    }
    attempt += 1;
  }

  if (lastError instanceof ProviderError) throw lastError;
  const message = redact((lastError as Error)?.message ?? "Unknown network error");
  throw new ProviderError(options.provider, message, undefined, true);
}

/** Waits for the provider's rate-limit budget, then records the call. */
export async function withRateLimit<T>(
  provider: ProviderId,
  perMinute: number,
  task: () => Promise<T>,
): Promise<T> {
  const limiter = limiterFor(provider, perMinute);
  const delay = limiter.delayFor();
  if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
  limiter.record();
  return task();
}
