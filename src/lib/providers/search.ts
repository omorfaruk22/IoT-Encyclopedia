import { withRateLimit } from "./http";
import { mergeOffers, type MergedProduct } from "./merge";
import { authorityMap, getAdapter, getProviderDefinition, isProviderId, listProviderDefinitions } from "./registry";
import type { NormalizedOffer, ProviderId } from "./types";

/**
 * Multi-provider search.
 *
 * Providers run in parallel, each with its own timeout and rate budget. One
 * provider failing never fails the search: its error is reported next to the
 * results that did arrive, and the merge engine works with whatever came back.
 */

export interface ProviderRunResult {
  provider: ProviderId;
  state: "ok" | "empty" | "skipped" | "error";
  count: number;
  latencyMs: number;
  message?: string;
}

export interface SearchOutcome {
  query: string;
  offers: NormalizedOffer[];
  products: MergedProduct[];
  providers: ProviderRunResult[];
  searchedAt: string;
}

export interface SearchSettings {
  enabled: Partial<Record<ProviderId, boolean>>;
  rateLimitPerMinute: Partial<Record<ProviderId, number>>;
}

export interface SearchInput {
  query: string;
  /** Restrict to these providers; defaults to every enabled+configured one. */
  providerIds?: ProviderId[];
  limit?: number;
  timeoutMs?: number;
  settings?: SearchSettings;
}

const DEFAULT_TIMEOUT = 15_000;

function withTimeout<T>(task: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timed out after ${ms} ms`)), ms);
    task.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/** Which providers would actually run, given environment and admin toggles. */
export function activeProviders(settings?: SearchSettings): ProviderId[] {
  return listProviderDefinitions()
    .filter((definition) => definition.implemented)
    .filter((definition) => {
      const adapter = getAdapter(definition.id);
      return Boolean(adapter?.isConfigured());
    })
    .filter((definition) => settings?.enabled[definition.id] !== false)
    .map((definition) => definition.id);
}

export async function searchAcrossProviders(input: SearchInput): Promise<SearchOutcome> {
  const query = input.query.trim();
  const limit = Math.min(input.limit ?? 8, 25);
  const timeoutMs = input.timeoutMs ?? DEFAULT_TIMEOUT;
  const requested = input.providerIds?.filter(isProviderId);
  const candidates = requested?.length ? requested : activeProviders(input.settings);
  const searchedAt = new Date().toISOString();

  if (!query) {
    return { query, offers: [], products: [], providers: [], searchedAt };
  }

  const runs = await Promise.all(
    candidates.map(async (provider): Promise<{ result: ProviderRunResult; offers: NormalizedOffer[] }> => {
      const started = Date.now();
      const definition = getProviderDefinition(provider);
      const adapter = getAdapter(provider);

      if (!definition?.implemented || !adapter) {
        return {
          offers: [],
          result: {
            provider,
            state: "skipped",
            count: 0,
            latencyMs: 0,
            message: definition?.unavailableReason ?? "No adapter is implemented for this provider",
          },
        };
      }
      if (!adapter.isConfigured()) {
        return {
          offers: [],
          result: { provider, state: "skipped", count: 0, latencyMs: 0, message: "Not connected — credentials missing" },
        };
      }

      try {
        const perMinute = input.settings?.rateLimitPerMinute[provider];
        const offers = await withTimeout(
          perMinute
            ? withRateLimit(provider, perMinute, () => adapter.search(query, { limit }))
            : adapter.search(query, { limit }),
          timeoutMs,
        );
        return {
          offers,
          result: {
            provider,
            state: offers.length ? "ok" : "empty",
            count: offers.length,
            latencyMs: Date.now() - started,
          },
        };
      } catch (error) {
        return {
          offers: [],
          result: {
            provider,
            state: "error",
            count: 0,
            latencyMs: Date.now() - started,
            message: (error as Error).message,
          },
        };
      }
    }),
  );

  const offers = runs.flatMap((run) => run.offers);
  const products = mergeOffers(offers, { authority: authorityMap(), now: searchedAt });

  return {
    query,
    offers,
    products,
    providers: runs.map((run) => run.result),
    searchedAt,
  };
}
