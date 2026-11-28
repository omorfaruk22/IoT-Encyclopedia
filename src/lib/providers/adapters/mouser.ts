import { fetchJson, withRateLimit } from "../http";
import { canonicalModel, cleanText, num } from "../normalize";
import {
  ProviderNotConfiguredError,
  type NormalizedOffer,
  type ProviderAdapter,
  type ProviderHealth,
  type ProviderSearchOptions,
} from "../types";

/**
 * Mouser Search API adapter.
 *
 * Auth: a single API key passed as the `apiKey` query parameter
 * (MOUSER_API_KEY). Docs: https://www.mouser.com/api-search/
 *
 * Mouser's key is a GET parameter, so the request URL must never be logged —
 * `fetchJson` redacts it from error messages, and we only surface counts.
 */

const BASE = "https://api.mouser.com/api/v1/search/keyword";
const RATE_PER_MINUTE = 30;

interface MouserPart {
  ManufacturerPartNumber?: string;
  Manufacturer?: string;
  Description?: string;
  ImagePath?: string;
  DataSheetUrl?: string;
  ProductDetailUrl?: string;
  Availability?: string;
  PriceBreaks?: { Price?: string; Currency?: string; Quantity?: number }[];
  ProductAttributes?: { AttributeName?: string; AttributeValue?: string }[];
}

function normalize(part: MouserPart): NormalizedOffer {
  const manufacturer = cleanText(part.Manufacturer) ?? "Unknown";
  const model = canonicalModel(part.ManufacturerPartNumber ?? "");
  const price = part.PriceBreaks?.[0];

  return {
    provider: "mouser",
    providerProductId: part.ManufacturerPartNumber ?? model,
    name: cleanText(part.Description) ?? model,
    model,
    manufacturer,
    description: cleanText(part.Description),
    images: part.ImagePath
      ? [{ url: part.ImagePath, sourceUrl: part.ProductDetailUrl, attribution: "Mouser", verified: false }]
      : [],
    datasheetUrl: part.DataSheetUrl,
    productUrl: part.ProductDetailUrl,
    specs: (part.ProductAttributes ?? [])
      .map((attribute) => ({
        label: cleanText(attribute.AttributeName) ?? "",
        value: cleanText(attribute.AttributeValue) ?? "",
      }))
      .filter((spec) => spec.label && spec.value),
    price:
      num(price?.Price) != null
        ? {
            value: num(price?.Price) as number,
            currency: price?.Currency === "BDT" ? "BDT" : "USD",
            kind: "list",
          }
        : undefined,
    availability: cleanText(part.Availability),
    verification: "estimated",
    fetchedAt: new Date().toISOString(),
  };
}

function apiUrl(): string {
  const key = process.env.MOUSER_API_KEY;
  if (!key) throw new ProviderNotConfiguredError("mouser", ["MOUSER_API_KEY"]);
  return `${BASE}?apiKey=${encodeURIComponent(key)}`;
}

export const mouserProvider: ProviderAdapter = {
  definition: {
    id: "mouser",
    label: "Mouser",
    summary: "Distributor catalogue with datasheets, attributes and price breaks. REST, API-key auth.",
    docsUrl: "https://www.mouser.com/api-search/",
    credentials: [{ env: "MOUSER_API_KEY", label: "Search API key", required: true }],
    implemented: true,
    supportsSearch: true,
    sellsPrices: true,
    authority: 72,
  },
  isConfigured: () => Boolean(process.env.MOUSER_API_KEY),
  async search(query: string, options: ProviderSearchOptions = {}): Promise<NormalizedOffer[]> {
    const url = apiUrl();
    const payload = await withRateLimit("mouser", RATE_PER_MINUTE, () =>
      fetchJson<{ SearchResults?: { Parts?: MouserPart[] } }>(url, {
        provider: "mouser",
        method: "POST",
        body: {
          SearchByKeywordRequest: {
            keyword: query,
            records: Math.min(options.limit ?? 10, 50),
            startingRecord: 0,
            searchOptions: "InStock",
            searchWithYourSignUpLanguage: "false",
          },
        },
        signal: options.signal,
      }),
    );
    return (payload.SearchResults?.Parts ?? []).map(normalize).filter((offer) => offer.model);
  },
  async testConnection(): Promise<ProviderHealth> {
    const started = Date.now();
    try {
      const url = apiUrl();
      await fetchJson(url, {
        provider: "mouser",
        method: "POST",
        body: { SearchByKeywordRequest: { keyword: "MPU6050", records: 1, startingRecord: 0 } },
        retries: 0,
        timeoutMs: 10_000,
      });
      return {
        provider: "mouser",
        state: "connected",
        message: "API key accepted and a test search answered",
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    } catch (error) {
      return {
        provider: "mouser",
        state: "error",
        message: (error as Error).message,
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    }
  },
};
