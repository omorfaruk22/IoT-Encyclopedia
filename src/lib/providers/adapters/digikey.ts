import { fetchJson, withRateLimit } from "../http";
import { canonicalModel, cleanText, num } from "../normalize";
import {
  ProviderError,
  ProviderNotConfiguredError,
  type NormalizedOffer,
  type ProviderAdapter,
  type ProviderHealth,
  type ProviderSearchOptions,
} from "../types";

/**
 * DigiKey Product Search v4 adapter.
 *
 * Auth: OAuth2 client-credentials (DIGIKEY_CLIENT_ID + DIGIKEY_CLIENT_SECRET),
 * token endpoint at /v1/oauth2/token. Every call also needs the account's
 * customer id in the `X-DIGIKEY-Client-Id` header.
 * Docs: https://developer.digikey.com/products/product-search
 */

const TOKEN_URL = "https://api.digikey.com/v1/oauth2/token";
const SEARCH_URL = "https://api.digikey.com/products/v4/search/keyword";
const RATE_PER_MINUTE = 60;

let cachedToken: { value: string; expiresAt: number } | null = null;

function credentials() {
  return {
    clientId: process.env.DIGIKEY_CLIENT_ID,
    clientSecret: process.env.DIGIKEY_CLIENT_SECRET,
  };
}

async function getToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) return cachedToken.value;
  const { clientId, clientSecret } = credentials();
  if (!clientId || !clientSecret) {
    throw new ProviderNotConfiguredError("digikey", ["DIGIKEY_CLIENT_ID", "DIGIKEY_CLIENT_SECRET"].filter((k) => !process.env[k]));
  }

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new ProviderError("digikey", `Token request failed with HTTP ${response.status}`, response.status);
  }
  const payload = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!payload.access_token) throw new ProviderError("digikey", "Token response did not contain access_token");
  cachedToken = { value: payload.access_token, expiresAt: Date.now() + (payload.expires_in ?? 600) * 1000 };
  return cachedToken.value;
}

interface DigiKeyProduct {
  product?: {
    productVariations?: unknown[];
    manufacturerProductNumber?: string;
    manufacturer?: { name?: string };
    description?: { productDescription?: string };
    datasheetUrl?: string;
    primaryPhoto?: string;
    productUrl?: string;
    unitPrice?: number;
    quantityAvailable?: number;
    parameters?: { parameterText?: string; valueText?: string }[];
  };
  ProductVariations?: unknown[];
}

function normalize(item: DigiKeyProduct): NormalizedOffer {
  const product = item.product ?? (item as unknown as DigiKeyProduct["product"]);
  const manufacturer = cleanText(product?.manufacturer?.name) ?? "Unknown";
  const model = canonicalModel(product?.manufacturerProductNumber ?? "");
  const photo = product?.primaryPhoto;

  return {
    provider: "digikey",
    providerProductId: product?.manufacturerProductNumber ?? model,
    name: cleanText(product?.description?.productDescription) ?? model,
    model,
    manufacturer,
    description: cleanText(product?.description?.productDescription),
    images: photo
      ? [{ url: photo, sourceUrl: product?.productUrl, attribution: "DigiKey", verified: false }]
      : [],
    datasheetUrl: product?.datasheetUrl,
    productUrl: product?.productUrl,
    specs: (product?.parameters ?? [])
      .map((parameter) => ({
        label: cleanText(parameter.parameterText) ?? "",
        value: cleanText(parameter.valueText) ?? "",
      }))
      .filter((spec) => spec.label && spec.value),
    price:
      num(product?.unitPrice) != null
        ? { value: num(product?.unitPrice) as number, currency: "USD", kind: "list", inStock: (product?.quantityAvailable ?? 0) > 0 }
        : undefined,
    availability: product?.quantityAvailable != null ? `${product.quantityAvailable} in stock` : undefined,
    verification: "estimated",
    fetchedAt: new Date().toISOString(),
  };
}

export const digikeyProvider: ProviderAdapter = {
  definition: {
    id: "digikey",
    label: "DigiKey",
    summary: "Authoritative distributor catalogue: MPNs, datasheets, parameters and list prices. REST v4, OAuth2.",
    docsUrl: "https://developer.digikey.com/products/product-search",
    credentials: [
      { env: "DIGIKEY_CLIENT_ID", label: "Client ID", required: true },
      { env: "DIGIKEY_CLIENT_SECRET", label: "Client secret", required: true },
    ],
    implemented: true,
    supportsSearch: true,
    sellsPrices: true,
    authority: 75,
  },
  isConfigured: () => Boolean(credentials().clientId && credentials().clientSecret),
  async search(query: string, options: ProviderSearchOptions = {}): Promise<NormalizedOffer[]> {
    const token = await getToken();
    const { clientId } = credentials();
    const payload = await withRateLimit("digikey", RATE_PER_MINUTE, () =>
      fetchJson<{ Products?: DigiKeyProduct[] }>(SEARCH_URL, {
        provider: "digikey",
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
          "x-digikey-client-id": clientId ?? "",
          "x-digikey-locale-site": "US",
          "x-digikey-locale-currency": "USD",
          "x-digikey-locale-language": "en",
        },
        body: { keywords: query, recordCount: Math.min(options.limit ?? 10, 25) },
        signal: options.signal,
      }),
    );

    return (payload.Products ?? []).map(normalize).filter((offer) => offer.model);
  },
  async testConnection(): Promise<ProviderHealth> {
    const started = Date.now();
    try {
      const token = await getToken();
      const { clientId } = credentials();
      await fetchJson(SEARCH_URL, {
        provider: "digikey",
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
          "x-digikey-client-id": clientId ?? "",
          "x-digikey-locale-site": "US",
          "x-digikey-locale-currency": "USD",
          "x-digikey-locale-language": "en",
        },
        body: { keywords: "MPU6050", recordCount: 1 },
        retries: 0,
        timeoutMs: 10_000,
      });
      return {
        provider: "digikey",
        state: "connected",
        message: "Authenticated and answered a test search",
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    } catch (error) {
      return {
        provider: "digikey",
        state: "error",
        message: (error as Error).message,
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    }
  },
};
