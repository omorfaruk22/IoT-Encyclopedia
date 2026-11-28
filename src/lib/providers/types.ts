import type { VerificationLevel } from "@/lib/types";

/**
 * Provider plumbing.
 *
 * A provider is anything that can answer "what do you know about MPU6050?" —
 * a distributor API, a licensed feed, or the catalogue bundled with this repo.
 * Every adapter returns the same `NormalizedOffer` shape so the merge engine
 * never has to know which company answered.
 */

export type ProviderId =
  | "bundled"
  | "nexar"
  | "digikey"
  | "mouser"
  | "feed"
  /** Declared for the admin UI, deliberately without an adapter. */
  | "sparkfun"
  | "adafruit";

/** `not_connected` is the honest default: an adapter can exist without keys. */
export type ProviderState = "connected" | "not_connected" | "error";

export interface CredentialSpec {
  /** Environment variable that holds the secret. Never stored in MongoDB. */
  env: string;
  label: string;
  required: boolean;
}

export interface ProviderDefinition {
  id: ProviderId;
  label: string;
  /** One line on what the provider actually is and what it is good for. */
  summary: string;
  docsUrl: string;
  credentials: CredentialSpec[];
  /** True when a working adapter exists in this repo. */
  implemented: boolean;
  /** Why it is not implemented, when `implemented` is false. */
  unavailableReason?: string;
  /** Whether the provider can be asked for arbitrary keywords. */
  supportsSearch: boolean;
  /** Whether the provider returns prices. */
  sellsPrices: boolean;
  /**
   * Trust ranking for conflicting fields. Higher wins: manufacturer/authoritative
   * distributors beat general marketplaces.
   */
  authority: number;
}

export interface ImageCandidate {
  url: string;
  /** Where the image was found (provider product page, manufacturer page…). */
  sourceUrl?: string;
  attribution?: string;
  license?: string;
  /** The provider claims this is the product photo; a human has not checked. */
  verified: boolean;
}

export interface OfferPrice {
  value: number;
  currency: "USD" | "BDT";
  /** Distributor list price vs. a scraped marketplace figure. */
  kind: "list" | "market";
  inStock?: boolean;
}

export interface OfferSpec {
  label: string;
  value: string;
}

/** One product as one provider described it. Never merged, never invented. */
export interface NormalizedOffer {
  provider: ProviderId;
  /** Provider's own identifier — used for provenance and re-fetch. */
  providerProductId: string;
  name: string;
  model: string;
  manufacturer: string;
  description?: string;
  categorySlug?: string;
  images: ImageCandidate[];
  datasheetUrl?: string;
  productUrl?: string;
  specs: OfferSpec[];
  price?: OfferPrice;
  availability?: string;
  /** Verification the provider's own data supports. Never overclaimed. */
  verification: VerificationLevel;
  fetchedAt: string;
}

export interface ProviderSearchOptions {
  limit?: number;
  signal?: AbortSignal;
}

export interface ProviderHealth {
  provider: ProviderId;
  state: ProviderState;
  message: string;
  checkedAt: string;
  latencyMs?: number;
}

export interface ProviderAdapter {
  definition: ProviderDefinition;
  /** Reads the environment; never touches the database. */
  isConfigured(): boolean;
  search(query: string, options?: ProviderSearchOptions): Promise<NormalizedOffer[]>;
  /** Cheap call that proves the credentials work. */
  testConnection(): Promise<ProviderHealth>;
}

export class ProviderError extends Error {
  constructor(
    readonly provider: ProviderId,
    message: string,
    readonly status?: number,
    readonly retryable: boolean = false,
  ) {
    super(message);
    this.name = "ProviderError";
  }
}

/** Thrown when the provider has no credentials in the current environment. */
export class ProviderNotConfiguredError extends ProviderError {
  constructor(provider: ProviderId, missing: string[]) {
    super(provider, `Missing credentials: ${missing.join(", ")}`, undefined, false);
    this.name = "ProviderNotConfiguredError";
  }
}
