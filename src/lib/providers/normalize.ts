import type { NormalizedOffer, OfferSpec } from "./types";

/** Field-level normalisation shared by every adapter. */

const PACKAGE_SUFFIX = /\s*(?:-?(?:nd|tr|ct|rl|tube|tray|reel|cut tape|tape & reel))\s*$/i;

/** A stable identity for a part: manufacturer + model, punctuation removed. */
export function productKey(manufacturer: string, model: string): string {
  const maker = manufacturer.toLowerCase().replace(/[^a-z0-9]+/g, "");
  const part = model.toLowerCase().replace(/[^a-z0-9]+/g, "");
  return `${maker}:${part}`;
}

/** Best-effort canonical model spelling, for display and duplicate matching. */
export function canonicalModel(model: string): string {
  return model.trim().replace(PACKAGE_SUFFIX, "").replace(/\s{2,}/g, " ").toUpperCase();
}

export function cleanText(value: unknown, max = 4000): string | undefined {
  if (typeof value !== "string") return undefined;
  const text = value.replace(/\s+/g, " ").trim();
  if (!text) return undefined;
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export function firstString(...values: unknown[]): string | undefined {
  for (const value of values) {
    const text = cleanText(value);
    if (text) return text;
  }
  return undefined;
}

export function num(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number.parseFloat(value.replace(/[^0-9.+-]/g, ""));
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

export function normalizeCurrency(value: unknown): "USD" | "BDT" | undefined {
  const text = typeof value === "string" ? value.toUpperCase() : "";
  if (text === "USD" || text === "US$" || text === "$") return "USD";
  if (text === "BDT" || text === "TK" || text === "৳") return "BDT";
  return undefined;
}

export function dedupeSpecs(specs: OfferSpec[]): OfferSpec[] {
  const seen = new Map<string, OfferSpec>();
  for (const spec of specs) {
    const label = spec.label.trim();
    const value = cleanText(spec.value, 400);
    if (!label || !value) continue;
    const key = label.toLowerCase();
    if (!seen.has(key)) seen.set(key, { label, value });
  }
  return [...seen.values()];
}

/** True when a product can be published: it has a photo we were given. */
export function hasImage(offer: Pick<NormalizedOffer, "images">): boolean {
  return offer.images.some((image) => Boolean(image.url));
}

/** Describes why an offer is blocked from publication, if it is. */
export function publicationBlockers(offer: Pick<NormalizedOffer, "images" | "model" | "manufacturer">): string[] {
  const blockers: string[] = [];
  if (!hasImage(offer)) blockers.push("missing_image");
  if (!offer.model) blockers.push("missing_model");
  if (!offer.manufacturer) blockers.push("missing_manufacturer");
  return blockers;
}
