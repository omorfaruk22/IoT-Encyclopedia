/**
 * Provider unit tests.
 *
 * These are pure-function tests: normalisation, merge/conflict resolution,
 * duplicate classification and the offline "bundled" search. No credentials,
 * no network, so they run anywhere — including CI and this sandbox.
 *
 *   npm run test:providers
 */
import { canonicalModel, normalizeCurrency, num, productKey } from "../src/lib/providers/normalize";
import { mergeOffers } from "../src/lib/providers/merge";
import { bundledProvider } from "../src/lib/providers/adapters/bundled";
import { decide } from "../src/lib/providers/import";
import { activeProviders, searchAcrossProviders } from "../src/lib/providers/search";
import { listProviderDefinitions, missingCredentials } from "../src/lib/providers/registry";
import type { NormalizedOffer } from "../src/lib/providers/types";

let passed = 0;
let failed = 0;

function check(condition: boolean, label: string, detail?: string) {
  if (condition) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

function offer(overrides: Partial<NormalizedOffer> & Pick<NormalizedOffer, "provider" | "model">): NormalizedOffer {
  return {
    providerProductId: `${overrides.provider}-${overrides.model}`,
    name: overrides.model,
    manufacturer: "Acme",
    images: [],
    specs: [],
    verification: "estimated",
    fetchedAt: new Date().toISOString(),
    ...overrides,
  } as NormalizedOffer;
}

async function main() {
  console.log("Normalisation");
  check(canonicalModel("  dht22  ") === "DHT22", "uppercases and trims a model number");
  check(canonicalModel("LM358DR-TR") === "LM358DR", "strips a packaging suffix");
  check(productKey("Bosch Sensortec", "BME 280") === "boschsensortec:bme280", "builds a stable product key");
  check(productKey("Bosch", "BME280") !== productKey("Bosch Sensortec", "BME280"), "different makers never collide");
  check(normalizeCurrency("৳") === "BDT" && normalizeCurrency("usd") === "USD", "maps currency spellings");
  check(num("$12.50") === 12.5, "parses a formatted price");
  check(num("n/a") === undefined, "refuses to invent a number");

  console.log("\nMerge engine");
  const merged = mergeOffers(
    [
      offer({
        provider: "nexar",
        model: "MPU-6050",
        name: "MPU-6050 Six-Axis IMU",
        manufacturer: "TDK InvenSense",
        images: [{ url: "https://img.example/mpu.jpg", verified: false }],
        specs: [
          { label: "Operating Voltage", value: "2.375–3.46 V" },
          { label: "Interface", value: "I²C" },
        ],
        price: { value: 3.2, currency: "USD", kind: "list" },
        verification: "estimated",
      }),
      offer({
        provider: "digikey",
        model: "MPU6050",
        name: "IMU 6-axis",
        manufacturer: "TDK InvenSense",
        images: [],
        specs: [
          { label: "Operating Voltage", value: "3.3 V" },
          { label: "Package", value: "QFN-24" },
        ],
        price: { value: 2.95, currency: "USD", kind: "list" },
        verification: "estimated",
      }),
    ],
    { authority: { nexar: 60, digikey: 75 } },
  );

  check(merged.length === 1, "merges two spellings of the same part into one product", `got ${merged.length}`);
  const product = merged[0];
  check(product?.model === "MPU6050", "canonical model wins for display", product?.model);
  check(product?.providers.length === 2, "both providers are recorded");
  check(product?.images.length === 1, "images are unioned, not overwritten");
  check(product?.prices.length === 2, "both prices survive with their provider", String(product?.prices.length));
  const voltage = product?.conflicts.find((conflict) => conflict.field === "Operating Voltage");
  check(Boolean(voltage), "conflicting voltage is reported, not silently picked");
  check(voltage?.values.length === 2, "the conflict keeps every value");
  check(voltage?.resolved === "3.3 V", "higher-authority provider resolves the field", voltage?.resolved);
  check(product?.specs.some((spec) => spec.label === "Package"), "non-conflicting fields from both sides are kept");
  check(product?.blockers.includes("spec_conflict") === false, "merged part is not blocked when it has an image");

  const imageLess = mergeOffers([offer({ provider: "mouser", model: "SGP30" })], {});
  check(imageLess[0]?.blockers.includes("missing_image") === true, "a product without a photo is blocked");

  console.log("\nImport classification");
  const index = { models: new Set(["DHT22"]), slugs: new Set(["dht22"]), pendingKeys: new Set<string>() };
  const fresh = mergeOffers(
    [
      offer({
        provider: "digikey",
        model: "SCD41",
        manufacturer: "Sensirion",
        images: [{ url: "https://img.example/scd41.jpg", verified: false }],
      }),
    ],
    {},
  )[0];
  check(decide(fresh, index).status === "imported", "new part with a photo is importable");
  check(decide(imageLess[0], index).status === "blocked", "new part without a photo is blocked");
  check(decide(imageLess[0], index).reason === "missing_image", "blocked reason names the image");
  const existing = mergeOffers(
    [
      offer({
        provider: "digikey",
        model: "DHT22",
        manufacturer: "Acme",
        images: [{ url: "https://img.example/dht22.jpg", verified: false }],
      }),
    ],
    {},
  )[0];
  check(decide(existing, index).status === "duplicate", "existing model is a duplicate");
  const queued = { ...index, pendingKeys: new Set([`provider:${fresh.key}`]) };
  check(decide(fresh, queued).reason === "already waiting in the review queue", "pending review entry is not imported twice");

  console.log("\nProviders");
  const definitions = listProviderDefinitions();
  check(definitions.length >= 6, "provider catalogue is declared", String(definitions.length));
  check(definitions.some((definition) => definition.id === "sparkfun" && !definition.implemented), "SparkFun is declared without an adapter");
  check(missingCredentials("digikey").includes("DIGIKEY_CLIENT_ID"), "missing DigiKey credentials are reported by name");
  check(activeProviders().includes("bundled"), "bundled provider is always active");
  check(!activeProviders().includes("digikey"), "an unconfigured provider is not searched");

  const offline = await searchAcrossProviders({ query: "bme280", limit: 5 });
  check(offline.products.length >= 1, "offline search returns merged products", String(offline.products.length));
  check(offline.products[0]?.manufacturer === "Bosch Sensortec", "bundled search resolves the manufacturer name", offline.products[0]?.manufacturer);
  check(offline.providers.some((run) => run.provider === "digikey" && run.state === "skipped") === false, "unconfigured providers are not even attempted");

  const unknown = await bundledProvider.search("zzzz-not-a-sensor");
  check(unknown.length === 0, "bundled search returns nothing for nonsense");
  const catalogued = await bundledProvider.search("bme280");
  check(Boolean(catalogued[0]?.datasheetUrl?.startsWith("http")), "bundled offers keep their datasheet link");
  check(Boolean(catalogued[0]?.images.every((image) => image.verified)), "bundled images are marked verified (hand-picked)");

  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
