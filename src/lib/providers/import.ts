import { COLLECTIONS } from "@/lib/db";
import { createSubmission, listSubmissions } from "@/lib/data/admin";
import { createImportJob, finishImportJob, listProviderConfigs } from "@/lib/data/providers";
import type { ImportJob, ImportJobItem, Sensor } from "@/lib/types";
import { canonicalModel } from "./normalize";
import { searchAcrossProviders, type SearchOutcome, type SearchSettings } from "./search";
import type { MergedProduct } from "./merge";
import type { ProviderId } from "./types";
import { db } from "@/lib/data/base";

/**
 * Bulk import.
 *
 * A job is: search across providers → merge → dedupe against what we already
 * have → write one review-queue entry per genuinely new device. Nothing is
 * published here; the importer only prepares evidence for an editor.
 *
 * Every item records why it was imported, skipped, blocked or failed, so a
 * "0 imported" result is explainable rather than mysterious.
 */

/** Serverless functions cannot run for minutes; cap what one request may import. */
export const MAX_ITEMS_PER_RUN = 40;
const WRITE_CONCURRENCY = 4;

export interface ImportOptions {
  query: string;
  providerIds?: ProviderId[];
  limit?: number;
  actor: string;
  dryRun?: boolean;
  settings?: SearchSettings;
}

export interface ImportPreviewItem {
  key: string;
  name: string;
  model: string;
  manufacturer: string;
  providers: string[];
  images: number;
  datasheet: boolean;
  blockers: string[];
  conflicts: number;
  status: ImportJobItem["status"];
  reason?: string;
}

export interface ImportResult {
  job: ImportJob | null;
  outcome: SearchOutcome;
  items: ImportPreviewItem[];
  counts: { total: number; imported: number; duplicate: number; blocked: number; failed: number };
}

async function settingsFromDb(): Promise<SearchSettings> {
  const configs = await listProviderConfigs();
  const settings: SearchSettings = { enabled: {}, rateLimitPerMinute: {} };
  for (const config of configs) {
    const id = config.providerId as ProviderId;
    settings.enabled[id] = config.enabled;
    if (config.rateLimitPerMinute > 0) settings.rateLimitPerMinute[id] = config.rateLimitPerMinute;
  }
  return settings;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

async function existingIndex(): Promise<CatalogueIndex> {
  const [sensors, pending] = await Promise.all([
    db<Sensor>(COLLECTIONS.sensors).findMany({}, { limit: 5_000 }),
    listSubmissions("pending", 5_000),
  ]);
  return {
    models: new Set(sensors.map((sensor) => canonicalModel(sensor.model))),
    slugs: new Set(sensors.map((sensor) => sensor.slug)),
    pendingKeys: new Set(pending.map((submission) => submission.dedupeKey)),
  };
}

/** The payload an editor sees in the review queue. Provenance is never dropped. */
export function submissionPayload(product: MergedProduct): Record<string, unknown> {
  return {
    name: product.name,
    model: product.model,
    manufacturer: product.manufacturer,
    description: product.description,
    categorySlug: product.categorySlug,
    slug: slugify(product.model || product.name),
    datasheetUrl: product.datasheetUrl,
    productUrl: product.productUrl,
    images: product.images.map((image) => ({
      url: image.url,
      alt: `${product.manufacturer} ${product.model}`,
      kind: "product",
      sourceUrl: image.sourceUrl,
      credit: image.attribution,
      license: image.license,
      verified: image.verified,
      provider: image.provider,
    })),
    specifications: product.specs.map((spec) => ({ label: spec.label, value: spec.value, source: spec.provider })),
    prices: product.prices.map((price) => ({
      value: price.value,
      currency: price.currency,
      kind: price.kind,
      provider: price.provider,
      productUrl: price.productUrl,
      fetchedAt: price.fetchedAt,
    })),
    providers: product.providers,
    sources: product.sources,
    conflicts: product.conflicts,
    verification: product.verification,
    blockers: product.blockers,
    /** Nothing in this payload has been checked by a human yet. */
    importNotice: "Collected automatically. Verify the datasheet and the photo before publishing.",
  };
}

export type CatalogueIndex = { models: Set<string>; slugs: Set<string>; pendingKeys: Set<string> };

export function decide(product: MergedProduct, index: CatalogueIndex): {
  status: ImportJobItem["status"];
  reason?: string;
} {
  const slug = slugify(product.model || product.name);
  if (index.models.has(canonicalModel(product.model)) || index.slugs.has(slug)) {
    return { status: "duplicate", reason: "already in the catalogue" };
  }
  if (index.pendingKeys.has(`provider:${product.key}`)) {
    return { status: "duplicate", reason: "already waiting in the review queue" };
  }
  if (product.blockers.includes("missing_image")) {
    return { status: "blocked", reason: "missing_image" };
  }
  if (product.blockers.includes("spec_conflict")) {
    return { status: "blocked", reason: "spec_conflict" };
  }
  return { status: "imported" };
}

export async function runImport(options: ImportOptions): Promise<ImportResult> {
  const limit = Math.min(options.limit ?? 12, MAX_ITEMS_PER_RUN);
  const settings = options.settings ?? (await settingsFromDb());

  const outcome = await searchAcrossProviders({
    query: options.query,
    providerIds: options.providerIds,
    limit,
    settings,
  });

  const index = await existingIndex();
  const preview: ImportPreviewItem[] = outcome.products.slice(0, limit).map((product) => {
    const decision = decide(product, index);
    return {
      key: product.key,
      name: product.name,
      model: product.model,
      manufacturer: product.manufacturer,
      providers: product.providers,
      images: product.images.length,
      datasheet: Boolean(product.datasheetUrl),
      blockers: product.blockers,
      conflicts: product.conflicts.length,
      status: decision.status,
      reason: decision.reason,
    };
  });

  const counts = {
    total: preview.length,
    imported: preview.filter((item) => item.status === "imported").length,
    duplicate: preview.filter((item) => item.status === "duplicate").length,
    blocked: preview.filter((item) => item.status === "blocked").length,
    failed: preview.filter((item) => item.status === "failed").length,
  };

  if (options.dryRun) {
    return { job: null, outcome, items: preview, counts };
  }

  const job = await createImportJob({
    query: options.query,
    providers: [...new Set(outcome.products.flatMap((product) => product.providers))],
    createdBy: options.actor,
    total: preview.length,
  });

  const items: ImportJobItem[] = [];
  const products = outcome.products.slice(0, limit);

  for (let offset = 0; offset < products.length; offset += WRITE_CONCURRENCY) {
    const chunk = products.slice(offset, offset + WRITE_CONCURRENCY);
    const written = await Promise.all(
      chunk.map(async (product): Promise<ImportJobItem> => {
        const decision = decide(product, index);
        const base: ImportJobItem = {
          key: product.key,
          name: product.name,
          model: product.model,
          manufacturer: product.manufacturer,
          providers: product.providers,
          imageUrl: product.images[0]?.url,
          status: decision.status,
          reason: decision.reason,
        };
        if (decision.status !== "imported") return base;

        try {
          const submission = await createSubmission({
            sourceId: `provider:${product.providers.join("+")}`,
            sourceName: `Import — ${product.providers.join(" + ")}`,
            type: "sensor",
            dedupeKey: `provider:${product.key}`,
            payload: submissionPayload(product),
            summary: `${product.model} — ${product.manufacturer} · ${product.providers.length} provider${
              product.providers.length > 1 ? "s" : ""
            }${product.images.length ? ` · ${product.images.length} image` : " · no image"}`,
            status: "pending",
          });
          return { ...base, status: "imported", submissionId: submission._id };
        } catch (error) {
          return { ...base, status: "failed", reason: (error as Error).message.slice(0, 200) };
        }
      }),
    );
    items.push(...written);
  }

  const finalCounts = {
    total: items.length,
    imported: items.filter((item) => item.status === "imported").length,
    duplicate: items.filter((item) => item.status === "duplicate").length,
    blocked: items.filter((item) => item.status === "blocked").length,
    failed: items.filter((item) => item.status === "failed").length,
  };

  await finishImportJob(job._id, {
    status: outcome.providers.every((provider) => provider.state === "error") ? "failed" : "completed",
    imported: finalCounts.imported,
    duplicate: finalCounts.duplicate,
    blocked: finalCounts.blocked,
    failed: finalCounts.failed,
    items,
    error: outcome.providers.find((provider) => provider.state === "error")?.message,
  });

  return { job, outcome, items: preview, counts: finalCounts };
}
