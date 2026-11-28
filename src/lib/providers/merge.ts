import { canonicalModel, dedupeSpecs, productKey } from "./normalize";
import type { ImageCandidate, NormalizedOffer, OfferPrice, OfferSpec, ProviderId } from "./types";

/**
 * Merge engine.
 *
 * Several providers describe the same part in different words. We do not let one
 * overwrite another: fields are filled by authority order, every value keeps the
 * provider that supplied it, and disagreements are surfaced as conflicts instead
 * of being silently resolved.
 */

export interface MergedSpec extends OfferSpec {
  provider: ProviderId;
}

export interface MergedConflict {
  field: string;
  values: { provider: ProviderId; value: string }[];
  resolved: string;
  reason: string;
}

export interface MergedImage extends ImageCandidate {
  provider: ProviderId;
}

export interface MergedPrice extends OfferPrice {
  provider: ProviderId;
  productUrl?: string;
  fetchedAt: string;
}

export interface MergedProduct {
  key: string;
  name: string;
  model: string;
  manufacturer: string;
  description?: string;
  categorySlug?: string;
  datasheetUrl?: string;
  productUrl?: string;
  images: MergedImage[];
  specs: MergedSpec[];
  prices: MergedPrice[];
  providers: ProviderId[];
  sources: { provider: ProviderId; productId: string; url?: string; fetchedAt: string }[];
  conflicts: MergedConflict[];
  /** Highest verification any contributing provider actually supports. */
  verification: NormalizedOffer["verification"];
  /** Nothing may be published while this is non-empty. */
  blockers: string[];
}

const VERIFICATION_RANK = { unverified: 0, estimated: 1, verified: 2 } as const;

export interface MergeOptions {
  /** Provider → authority score. Higher wins contested fields. */
  authority?: Partial<Record<ProviderId, number>>;
  now?: string;
}

function rank(offer: NormalizedOffer, authority: MergeOptions["authority"]): number {
  const trust = authority?.[offer.provider] ?? 50;
  const verified = VERIFICATION_RANK[offer.verification] ?? 0;
  const withImage = offer.images.length > 0 ? 1 : 0;
  const withDatasheet = offer.datasheetUrl ? 1 : 0;
  return trust * 10 + verified * 100 + withImage * 20 + withDatasheet * 10;
}

function pickText(
  offers: NormalizedOffer[],
  getter: (offer: NormalizedOffer) => string | undefined,
): string | undefined {
  for (const offer of offers) {
    const value = getter(offer);
    if (value) return value;
  }
  return undefined;
}

/** Groups offers by product key and merges each group. */
export function mergeOffers(offers: NormalizedOffer[], options: MergeOptions = {}): MergedProduct[] {
  const groups = new Map<string, NormalizedOffer[]>();
  const now = options.now ?? new Date().toISOString();

  for (const offer of offers) {
    if (!offer.model && !offer.name) continue;
    const key = productKey(offer.manufacturer, offer.model || offer.name);
    const bucket = groups.get(key);
    if (bucket) bucket.push(offer);
    else groups.set(key, [offer]);
  }

  const merged: MergedProduct[] = [];
  for (const [key, group] of groups) {
    const ordered = [...group].sort((a, b) => rank(b, options.authority) - rank(a, options.authority));
    const primary = ordered[0];

    const specMap = new Map<string, { provider: ProviderId; value: string; label: string }[]>();
    for (const offer of ordered) {
      for (const spec of dedupeSpecs(offer.specs)) {
        const field = spec.label.toLowerCase();
        const list = specMap.get(field) ?? [];
        list.push({ provider: offer.provider, value: spec.value, label: spec.label });
        specMap.set(field, list);
      }
    }

    const specs: MergedSpec[] = [];
    const conflicts: MergedConflict[] = [];
    for (const [, values] of specMap) {
      const normalizedValues = new Set(values.map((entry) => entry.value.toLowerCase().replace(/\s+/g, " ")));
      specs.push({ label: values[0].label, value: values[0].value, provider: values[0].provider });
      if (normalizedValues.size > 1) {
        conflicts.push({
          field: values[0].label,
          values: values.map((entry) => ({ provider: entry.provider, value: entry.value })),
          resolved: values[0].value,
          reason: "highest-authority provider wins; alternatives kept for review",
        });
      }
    }

    const imageSeen = new Set<string>();
    const images: MergedImage[] = [];
    for (const offer of ordered) {
      for (const image of offer.images) {
        if (!image.url || imageSeen.has(image.url)) continue;
        imageSeen.add(image.url);
        images.push({ ...image, provider: offer.provider });
      }
    }

    const prices: MergedPrice[] = [];
    for (const offer of ordered) {
      if (!offer.price) continue;
      prices.push({
        ...offer.price,
        provider: offer.provider,
        productUrl: offer.productUrl,
        fetchedAt: offer.fetchedAt,
      });
    }

    const verification = ordered.reduce<NormalizedOffer["verification"]>(
      (best, offer) =>
        (VERIFICATION_RANK[offer.verification] ?? 0) > (VERIFICATION_RANK[best] ?? 0) ? offer.verification : best,
      "unverified",
    );

    const blockers: string[] = [];
    if (images.length === 0) blockers.push("missing_image");
    if (conflicts.some((conflict) => ["voltage", "range", "accuracy"].includes(conflict.field.toLowerCase()))) {
      blockers.push("spec_conflict");
    }

    merged.push({
      key,
      name: pickText(ordered, (offer) => offer.name) ?? primary.model,
      model: canonicalModel(pickText(ordered, (offer) => offer.model) ?? primary.name),
      manufacturer: pickText(ordered, (offer) => offer.manufacturer) ?? "Unknown",
      description: pickText(ordered, (offer) => offer.description),
      categorySlug: pickText(ordered, (offer) => offer.categorySlug),
      datasheetUrl: pickText(ordered, (offer) => offer.datasheetUrl),
      productUrl: pickText(ordered, (offer) => offer.productUrl),
      images,
      specs,
      prices,
      providers: [...new Set(ordered.map((offer) => offer.provider))],
      sources: ordered.map((offer) => ({
        provider: offer.provider,
        productId: offer.providerProductId,
        url: offer.productUrl,
        fetchedAt: offer.fetchedAt,
      })),
      conflicts,
      verification,
      blockers,
    });
  }

  return merged.sort((a, b) => {
    if (a.blockers.length !== b.blockers.length) return a.blockers.length - b.blockers.length;
    return a.model.localeCompare(b.model);
  });
}

/** Kept for adapters that need the same canonicalisation without the merge. */
export const canonicalizeModel = canonicalModel;
