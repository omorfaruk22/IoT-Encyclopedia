import { fetchJson } from "../http";
import { canonicalModel, cleanText, firstString, num, normalizeCurrency, productKey } from "../normalize";
import {
  ProviderError,
  ProviderNotConfiguredError,
  type NormalizedOffer,
  type ProviderAdapter,
  type ProviderHealth,
  type ProviderSearchOptions,
} from "../types";

/**
 * Generic licensed-feed adapter.
 *
 * SparkFun and Adafruit do not publish a product REST API, and scraping their
 * shop pages is not something this project will do. If you hold a licensed feed
 * (their partner data, a paid product database, or your own scraper's export),
 * point FEED_PRODUCTS_URL at it and this adapter will read it.
 *
 * Expected payload — either a bare array or `{ items: [...] }`, each item:
 *
 *   {
 *     "id": "sparkfun-11021",
 *     "name": "SparkFun UV Sensor Breakout",
 *     "model": "SEN-12705",
 *     "manufacturer": "SparkFun",
 *     "description": "…",
 *     "image": "https://…/photo.jpg",
 *     "imageSourceUrl": "https://…/product",
 *     "datasheet": "https://…/datasheet.pdf",
 *     "url": "https://…/product",
 *     "price": { "value": 12.5, "currency": "USD" },
 *     "specs": [{ "label": "Supply voltage", "value": "3.3 V" }],
 *     "license": "vendor-provided"
 *   }
 *
 * Fields it cannot find are simply absent — nothing is invented.
 */

interface FeedItem {
  id?: string | number;
  name?: string;
  model?: string;
  mpn?: string;
  manufacturer?: string;
  brand?: string;
  description?: string;
  image?: string;
  images?: string[];
  imageSourceUrl?: string;
  datasheet?: string;
  datasheetUrl?: string;
  url?: string;
  productUrl?: string;
  price?: number | { value?: number; currency?: string };
  specs?: { label?: string; value?: string }[];
  license?: string;
}

function feedUrl(): string {
  const url = process.env.FEED_PRODUCTS_URL;
  if (!url) throw new ProviderNotConfiguredError("feed", ["FEED_PRODUCTS_URL"]);
  return url;
}

function authHeaders(): Record<string, string> {
  const token = process.env.FEED_PRODUCTS_TOKEN;
  return token ? { authorization: `Bearer ${token}` } : {};
}

function normalize(item: FeedItem): NormalizedOffer {
  const manufacturer = firstString(item.manufacturer, item.brand) ?? "Unknown";
  const model = canonicalModel(firstString(item.model, item.mpn, item.name) ?? "");
  const priceValue = typeof item.price === "number" ? item.price : item.price?.value;
  const currency = typeof item.price === "object" ? normalizeCurrency(item.price?.currency) : "USD";
  const images = [item.image, ...(item.images ?? [])]
    .filter((url): url is string => typeof url === "string" && url.startsWith("http"))
    .slice(0, 4);

  return {
    provider: "feed",
    providerProductId: String(item.id ?? productKey(manufacturer, model)),
    name: firstString(item.name, model) ?? model,
    model,
    manufacturer,
    description: cleanText(item.description),
    images: images.map((url) => ({
      url,
      sourceUrl: firstString(item.imageSourceUrl, item.url, item.productUrl),
      attribution: manufacturer,
      license: item.license,
      verified: false,
    })),
    datasheetUrl: firstString(item.datasheet, item.datasheetUrl),
    productUrl: firstString(item.url, item.productUrl),
    specs: (item.specs ?? [])
      .map((spec) => ({ label: cleanText(spec.label) ?? "", value: cleanText(spec.value) ?? "" }))
      .filter((spec) => spec.label && spec.value),
    price: num(priceValue) != null ? { value: num(priceValue) as number, currency: currency ?? "USD", kind: "list" } : undefined,
    verification: "estimated",
    fetchedAt: new Date().toISOString(),
  };
}

export const feedProvider: ProviderAdapter = {
  definition: {
    id: "feed",
    label: "Licensed product feed",
    summary:
      "Reads a licensed JSON feed (SparkFun/Adafruit partner data, a paid product database, or your own export) from FEED_PRODUCTS_URL.",
    docsUrl: "https://github.com/omorfaruk22/IoT-Encyclopedia/blob/main/docs/AUDIT-2026-11-28.md",
    credentials: [
      { env: "FEED_PRODUCTS_URL", label: "Feed URL", required: true },
      { env: "FEED_PRODUCTS_TOKEN", label: "Bearer token (if the feed needs one)", required: false },
    ],
    implemented: true,
    supportsSearch: true,
    sellsPrices: true,
    authority: 55,
  },
  isConfigured: () => Boolean(process.env.FEED_PRODUCTS_URL),
  async search(query: string, options: ProviderSearchOptions = {}): Promise<NormalizedOffer[]> {
    const payload = await fetchJson<FeedItem[] | { items?: FeedItem[] }>(feedUrl(), {
      provider: "feed",
      headers: authHeaders(),
      signal: options.signal,
    });
    const items = Array.isArray(payload) ? payload : (payload.items ?? []);
    const needle = query.trim().toLowerCase();
    return items
      .map(normalize)
      .filter((offer) =>
        [offer.name, offer.model, offer.manufacturer].join(" ").toLowerCase().includes(needle),
      )
      .slice(0, options.limit ?? 10);
  },
  async testConnection(): Promise<ProviderHealth> {
    const started = Date.now();
    try {
      const payload = await fetchJson<FeedItem[] | { items?: FeedItem[] }>(feedUrl(), {
        provider: "feed",
        headers: authHeaders(),
        retries: 0,
        timeoutMs: 10_000,
      });
      const items = Array.isArray(payload) ? payload : (payload.items ?? []);
      if (!Array.isArray(items)) throw new ProviderError("feed", "Feed did not contain an array of items");
      return {
        provider: "feed",
        state: "connected",
        message: `Feed reachable — ${items.length} items`,
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    } catch (error) {
      return {
        provider: "feed",
        state: "error",
        message: (error as Error).message,
        checkedAt: new Date().toISOString(),
        latencyMs: Date.now() - started,
      };
    }
  },
};
