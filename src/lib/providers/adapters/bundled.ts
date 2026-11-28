import { MANUFACTURER_SEEDS, SENSOR_SEEDS } from "@/content";
import { cleanText, normalizeCurrency } from "../normalize";
import type { NormalizedOffer, ProviderAdapter, ProviderHealth, ProviderSearchOptions } from "../types";

/**
 * The "bundled" provider exposes the catalogue that ships with this repository
 * through the same interface as a distributor API.
 *
 * Why it exists: the import pipeline must be testable without credentials and
 * without egress. It also gives editors a way to re-import a record that was
 * edited by hand. It never claims to be anything but local — the provider id is
 * `bundled`, so provenance in the review queue is unambiguous.
 */

const MANUFACTURER_NAMES = new Map(MANUFACTURER_SEEDS.map((maker) => [maker.slug, maker.name]));

const definition = {
  id: "bundled" as const,
  label: "Bundled catalogue",
  summary: "The datasheet-backed records committed in this repository (src/content/sensors). Always available.",
  docsUrl: "https://github.com/omorfaruk22/IoT-Encyclopedia/tree/main/src/content/sensors",
  credentials: [],
  implemented: true,
  supportsSearch: true,
  sellsPrices: true,
  authority: 70,
};

function toOffer(seed: (typeof SENSOR_SEEDS)[number]): NormalizedOffer {
  const specs = (seed.specificationTable ?? []).slice(0, 24).map((item) => ({ label: item.label, value: item.value }));
  const bdt = seed.pricing?.bdt;
  const price =
    bdt && bdt.avg != null
      ? {
          value: bdt.avg,
          currency: normalizeCurrency(bdt.currency) ?? ("BDT" as const),
          kind: "market" as const,
        }
      : undefined;

  return {
    provider: "bundled",
    providerProductId: seed.slug,
    name: seed.name,
    model: seed.model,
    manufacturer:
      seed.manufacturerName ?? MANUFACTURER_NAMES.get(seed.manufacturerSlug) ?? seed.manufacturerSlug,
    description: cleanText(seed.description),
    categorySlug: seed.categorySlug,
    images: (seed.images ?? []).map((image) => ({
      url: image.url,
      sourceUrl: image.sourceUrl,
      attribution: image.credit,
      license: image.license,
      // Hand-picked for this model at build time, so the match is trusted.
      verified: true,
    })),
    datasheetUrl: seed.datasheetUrl,
    productUrl: undefined,
    specs,
    price,
    verification: seed.verification,
    fetchedAt: new Date().toISOString(),
  };
}

export const bundledProvider: ProviderAdapter = {
  definition,
  isConfigured: () => true,
  async search(query: string, options: ProviderSearchOptions = {}): Promise<NormalizedOffer[]> {
    const needle = query.trim().toLowerCase();
    const limit = options.limit ?? 10;
    if (!needle) return [];
    return SENSOR_SEEDS.filter((seed) =>
      [seed.name, seed.model, seed.slug, seed.categorySlug, ...(seed.tags ?? [])]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    )
      .slice(0, limit)
      .map(toOffer);
  },
  async testConnection(): Promise<ProviderHealth> {
    return {
      provider: "bundled",
      state: "connected",
      message: `${SENSOR_SEEDS.length} records available locally`,
      checkedAt: new Date().toISOString(),
      latencyMs: 0,
    };
  },
};
