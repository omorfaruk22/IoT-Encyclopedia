import { bundledProvider } from "./adapters/bundled";
import { digikeyProvider } from "./adapters/digikey";
import { feedProvider } from "./adapters/feed";
import { mouserProvider } from "./adapters/mouser";
import { nexarProvider } from "./adapters/nexar";
import type { ProviderAdapter, ProviderDefinition, ProviderId } from "./types";

/**
 * The provider catalogue.
 *
 * Definitions are static (labels, docs, credential names, trust ranking) so the
 * admin UI can describe a provider before any key exists. Adapters are the code
 * that talks to it; only implemented providers appear in `ADAPTERS`.
 */

const ADAPTERS: Partial<Record<ProviderId, ProviderAdapter>> = {
  bundled: bundledProvider,
  nexar: nexarProvider,
  digikey: digikeyProvider,
  mouser: mouserProvider,
  feed: feedProvider,
};

/** Declared but deliberately not implemented — no public product API exists. */
const DECLARED_ONLY: ProviderDefinition[] = [
  {
    id: "sparkfun",
    label: "SparkFun",
    summary: "Educational breakout boards. No public product REST API — import their data through the licensed feed adapter.",
    docsUrl: "https://www.sparkfun.com/",
    credentials: [],
    implemented: false,
    unavailableReason:
      "SparkFun publishes products as HTML/CSV downloads, not a rate-limited public API. Use the licensed feed adapter (FEED_PRODUCTS_URL) with their product export.",
    supportsSearch: false,
    sellsPrices: true,
    authority: 65,
  },
  {
    id: "adafruit",
    label: "Adafruit",
    summary: "Maker boards and sensors. No public product API — use the licensed feed adapter with their product export.",
    docsUrl: "https://www.adafruit.com/",
    credentials: [],
    implemented: false,
    unavailableReason:
      "Adafruit's shop has no documented product API. Use the licensed feed adapter (FEED_PRODUCTS_URL) with their export or your own licensed dataset.",
    supportsSearch: false,
    sellsPrices: true,
    authority: 65,
  },
];

export const PROVIDER_ORDER: ProviderId[] = ["bundled", "digikey", "mouser", "nexar", "feed", "sparkfun", "adafruit"];

export function listProviderDefinitions(): ProviderDefinition[] {
  const implemented = Object.values(ADAPTERS)
    .map((adapter) => adapter?.definition)
    .filter((definition): definition is ProviderDefinition => Boolean(definition));
  const byId = new Map<ProviderId, ProviderDefinition>();
  for (const definition of [...implemented, ...DECLARED_ONLY]) byId.set(definition.id, definition);
  return PROVIDER_ORDER.map((id) => byId.get(id)).filter((definition): definition is ProviderDefinition => Boolean(definition));
}

export function getProviderDefinition(id: ProviderId): ProviderDefinition | undefined {
  return listProviderDefinitions().find((definition) => definition.id === id);
}

export function getAdapter(id: ProviderId): ProviderAdapter | undefined {
  return ADAPTERS[id];
}

export function isProviderId(value: string): value is ProviderId {
  return PROVIDER_ORDER.includes(value as ProviderId);
}

/** Authority ranking used by the merge engine. */
export function authorityMap(): Partial<Record<ProviderId, number>> {
  const map: Partial<Record<ProviderId, number>> = {};
  for (const definition of listProviderDefinitions()) map[definition.id] = definition.authority;
  return map;
}

/** Credentials that are declared but missing in this environment. */
export function missingCredentials(id: ProviderId): string[] {
  const definition = getProviderDefinition(id);
  if (!definition) return [];
  return definition.credentials.filter((spec) => spec.required && !process.env[spec.env]).map((spec) => spec.env);
}
