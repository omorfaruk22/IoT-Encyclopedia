import { fetchJson, withRateLimit } from "../http";
import { canonicalModel, cleanText, firstString, num } from "../normalize";
import {
  ProviderError,
  ProviderNotConfiguredError,
  type NormalizedOffer,
  type ProviderAdapter,
  type ProviderHealth,
  type ProviderSearchOptions,
} from "../types";

/**
 * Nexar / Octopart GraphQL adapter.
 *
 * Auth: OAuth2 client-credentials (NEXAR_CLIENT_ID + NEXAR_CLIENT_SECRET) against
 * https://identity.nexar.com/connect/token, then GraphQL at api.nexar.com/graphql.
 * Docs: https://developer.nexar.com/graphql/
 *
 * Scope note: Octopart's terms restrict redistribution of some fields. Keep the
 * `sources` record and the retrieval timestamp — the review queue shows both, and
 * an editor decides what may be published.
 */

const TOKEN_URL = "https://identity.nexar.com/connect/token";
const GRAPHQL_URL = "https://api.nexar.com/graphql";
const RATE_PER_MINUTE = 20;

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) return cachedToken.value;
  const id = process.env.NEXAR_CLIENT_ID;
  const secret = process.env.NEXAR_CLIENT_SECRET;
  if (!id || !secret) throw new ProviderNotConfiguredError("nexar", missing(["NEXAR_CLIENT_ID", "NEXAR_CLIENT_SECRET"]));

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: id, client_secret: secret }),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new ProviderError("nexar", `Token request failed with HTTP ${response.status}`, response.status);
  }
  const payload = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!payload.access_token) throw new ProviderError("nexar", "Token response did not contain access_token");
  cachedToken = {
    value: payload.access_token,
    expiresAt: Date.now() + (payload.expires_in ?? 3600) * 1000,
  };
  return cachedToken.value;
}

function missing(keys: string[]): string[] {
  return keys.filter((key) => !process.env[key]);
}

const QUERY = `query Search($q: String!, $limit: Int!) {
  supSearchMpn(q: $q, limit: $limit) {
    results {
      part {
        id
        mpn
        name
        shortDescription
        manufacturer { name }
        datasheetUrl
        images { url }
        specs { attribute { name } displayValue }
        sellerOffers(limit: 3) {
          prices { price currency conversionRate }
          clickUrl
          seller { name }
        }
      }
    }
  }
}`;

interface NexarPart {
  id: string;
  mpn?: string;
  name?: string;
  shortDescription?: string;
  manufacturer?: { name?: string };
  datasheetUrl?: string;
  images?: { url?: string }[];
  specs?: { attribute?: { name?: string }; displayValue?: string }[];
  sellerOffers?: {
    prices?: { price?: number; currency?: string }[];
    clickUrl?: string;
    seller?: { name?: string };
  }[];
}

function normalize(part: NexarPart): NormalizedOffer {
  const manufacturer = cleanText(part.manufacturer?.name) ?? "Unknown";
  const model = canonicalModel(part.mpn ?? part.name ?? "");
  const offer = part.sellerOffers?.[0];
  const price = offer?.prices?.[0];

  return {
    provider: "nexar",
    providerProductId: part.id,
    name: cleanText(part.name) ?? model,
    model,
    manufacturer,
    description: cleanText(part.shortDescription),
    images: (part.images ?? [])
      .map((image) => image.url)
      .filter((url): url is string => Boolean(url))
      .slice(0, 4)
      .map((url) => ({
        url,
        sourceUrl: offer?.clickUrl,
        attribution: "Octopart / Nexar",
        // Nobody has confirmed this photo really shows this exact part.
        verified: false,
      })),
    datasheetUrl: part.datasheetUrl,
    productUrl: offer?.clickUrl,
    specs: (part.specs ?? [])
      .map((spec) => ({
        label: cleanText(spec.attribute?.name) ?? "",
        value: cleanText(spec.displayValue) ?? "",
      }))
      .filter((spec) => spec.label && spec.value),
    price:
      num(price?.price) != null
        ? {
            value: num(price?.price) as number,
            currency: price?.currency === "BDT" ? "BDT" : "USD",
            kind: "list",
          }
        : undefined,
    verification: "estimated",
    fetchedAt: new Date().toISOString(),
  };
}

export const nexarProvider: ProviderAdapter = {
  definition: {
    id: "nexar",
    label: "Nexar / Octopart",
    summary: "Aggregated distributor catalogue with specs, datasheets and seller prices. GraphQL, OAuth2.",
    docsUrl: "https://developer.nexar.com/graphql/",
    credentials: [
      { env: "NEXAR_CLIENT_ID", label: "Client ID", required: true },
      { env: "NEXAR_CLIENT_SECRET", label: "Client secret", required: true },
    ],
    implemented: true,
    supportsSearch: true,
    sellsPrices: true,
    authority: 60,
  },
  isConfigured: () => Boolean(process.env.NEXAR_CLIENT_ID && process.env.NEXAR_CLIENT_SECRET),
  async search(query: string, options: ProviderSearchOptions = {}): Promise<NormalizedOffer[]> {
    const token = await getToken();
    const limit = Math.min(options.limit ?? 10, 20);
    const payload = await withRateLimit("nexar", RATE_PER_MINUTE, () =>
      fetchJson<{ data?: { supSearchMpn?: { results?: { part?: NexarPart }[] } }; errors?: { message?: string }[] }>(
        GRAPHQL_URL,
        {
          provider: "nexar",
          method: "POST",
          headers: { authorization: `Bearer ${token}` },
          body: { query: QUERY, variables: { q: query, limit } },
          signal: options.signal,
        },
      ),
    );

    if (payload.errors?.length) {
      throw new ProviderError("nexar", firstString(payload.errors[0]?.message) ?? "GraphQL error");
    }

    return (payload.data?.supSearchMpn?.results ?? [])
      .map((result) => result.part)
      .filter((part): part is NexarPart => Boolean(part))
      .map(normalize);
  },
  async testConnection(): Promise<ProviderHealth> {
    const started = Date.now();
    try {
      const token = await getToken();
      const payload = await fetchJson<{ data?: { supSearchMpn?: unknown } }>(GRAPHQL_URL, {
        provider: "nexar",
        method: "POST",
        headers: { authorization: `Bearer ${token}` },
        body: { query: QUERY, variables: { q: "MPU6050", limit: 1 } },
        retries: 0,
        timeoutMs: 10_000,
      });
      const ok = Boolean(payload.data?.supSearchMpn);
      return {
        provider: "nexar",
        state: ok ? "connected" : "error",
        message: ok ? "Authenticated and answered a test query" : "Authenticated, but the test query returned nothing",
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    } catch (error) {
      return {
        provider: "nexar",
        state: "error",
        message: (error as Error).message,
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    }
  },
};
