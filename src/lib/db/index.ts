import { FallbackAdapter } from "./fallback-adapter";
import { FileAdapter } from "./file-adapter";
import { MongoAdapter } from "./mongo-adapter";
import type { BaseDocument, Collection, DatabaseAdapter, IndexDefinition } from "./types";

export * from "./types";
export { newId, nowIso } from "./ids";
export { deepMerge } from "./patch";

export const COLLECTIONS = {
  users: "users",
  sensors: "sensors",
  categories: "categories",
  manufacturers: "manufacturers",
  boards: "boards",
  communication: "communication_devices",
  projects: "projects",
  tutorials: "tutorials",
  priceHistory: "price_history",
  media: "media",
  settings: "settings",
  bookmarks: "bookmarks",
  reviews: "reviews",
  glossary: "glossary",
  submissions: "submissions",
  collectionRuns: "collection_runs",
  automationSources: "automation_sources",
  apiProviders: "api_providers",
  importJobs: "import_jobs",
  contactMessages: "contact_messages",
  newsletter: "newsletter_subscribers",
  activity: "activity_log",
} as const;

export type CollectionName = (typeof COLLECTIONS)[keyof typeof COLLECTIONS];

/** Indexes created on the real MongoDB deployment (idempotent). */
export const INDEX_DEFINITIONS: IndexDefinition[] = [
  { collection: COLLECTIONS.sensors, keys: { slug: 1 }, options: { unique: true, name: "slug_unique" } },
  { collection: COLLECTIONS.sensors, keys: { status: 1, categorySlug: 1 }, options: { name: "status_category" } },
  { collection: COLLECTIONS.sensors, keys: { status: 1, manufacturerSlug: 1 }, options: { name: "status_manufacturer" } },
  { collection: COLLECTIONS.sensors, keys: { status: 1, popularity: -1 }, options: { name: "status_popularity" } },
  { collection: COLLECTIONS.sensors, keys: { "pricing.bdt.avg": 1 }, options: { name: "price_bdt" } },
  { collection: COLLECTIONS.sensors, keys: { tags: 1 }, options: { name: "tags" } },
  { collection: COLLECTIONS.sensors, keys: { model: 1 }, options: { name: "model" } },
  { collection: COLLECTIONS.categories, keys: { slug: 1 }, options: { unique: true, name: "slug_unique" } },
  { collection: COLLECTIONS.manufacturers, keys: { slug: 1 }, options: { unique: true, name: "slug_unique" } },
  { collection: COLLECTIONS.boards, keys: { slug: 1 }, options: { unique: true, name: "slug_unique" } },
  { collection: COLLECTIONS.communication, keys: { slug: 1 }, options: { unique: true, name: "slug_unique" } },
  { collection: COLLECTIONS.projects, keys: { slug: 1 }, options: { unique: true, name: "slug_unique" } },
  { collection: COLLECTIONS.tutorials, keys: { slug: 1 }, options: { unique: true, name: "slug_unique" } },
  { collection: COLLECTIONS.glossary, keys: { slug: 1 }, options: { unique: true, name: "slug_unique" } },
  { collection: COLLECTIONS.users, keys: { email: 1 }, options: { unique: true, name: "email_unique" } },
  { collection: COLLECTIONS.priceHistory, keys: { sensorId: 1, capturedAt: -1 }, options: { name: "sensor_captured" } },
  { collection: COLLECTIONS.submissions, keys: { status: 1, type: 1 }, options: { name: "status_type" } },
  { collection: COLLECTIONS.submissions, keys: { dedupeKey: 1 }, options: { name: "dedupe_key" } },
  { collection: COLLECTIONS.collectionRuns, keys: { sourceId: 1, startedAt: -1 }, options: { name: "source_started" } },
  { collection: COLLECTIONS.apiProviders, keys: { providerId: 1 }, options: { unique: true, name: "provider_unique" } },
  { collection: COLLECTIONS.importJobs, keys: { createdAt: -1 }, options: { name: "created" } },
  { collection: COLLECTIONS.importJobs, keys: { status: 1 }, options: { name: "status" } },
  { collection: COLLECTIONS.media, keys: { createdAt: -1 }, options: { name: "created" } },
  { collection: COLLECTIONS.newsletter, keys: { email: 1 }, options: { unique: true, name: "email_unique" } },
  { collection: COLLECTIONS.activity, keys: { createdAt: -1 }, options: { name: "created" } },
];

const globalKey = Symbol.for("iot-encyclopedia.db");
type GlobalWithDb = typeof globalThis & {
  [globalKey]?: { adapter: DatabaseAdapter; indexes: Promise<void> | null };
};

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 10);
}

function fallbackEnabled(): boolean {
  return process.env.DB_FALLBACK_TO_FILE === "true";
}

export function getDb(): DatabaseAdapter {
  const g = globalThis as GlobalWithDb;
  if (!g[globalKey]) {
    let adapter: DatabaseAdapter;
    if (isMongoConfigured()) {
      adapter = fallbackEnabled() ? new FallbackAdapter(new MongoAdapter(), new FileAdapter()) : new MongoAdapter();
    } else {
      adapter = new FileAdapter();
    }
    g[globalKey] = { adapter, indexes: null };
  }
  return g[globalKey]!.adapter;
}

/** True when MongoDB was configured but requests are being served by the offline store. */
export function databaseDegraded(): boolean {
  const adapter = getDb() as DatabaseAdapter & { degraded?: boolean };
  return Boolean(adapter.degraded);
}

export function storageMode() {
  const adapter = getDb();
  const degraded = databaseDegraded();
  return {
    mode: adapter.mode,
    label: adapter.label,
    mongoConfigured: isMongoConfigured(),
    degraded,
    /** Honest status badge for the admin UI. */
    notice: degraded
      ? "MongoDB is configured but unreachable right now, so this instance is serving bundled demo data. Changes made here are NOT saved to MongoDB (check the Atlas IP access list)."
      : adapter.mode === "mongodb"
        ? "Connected through the official MongoDB driver. All writes are persisted to MongoDB."
        : "MONGODB_URI is not set, so the offline file datastore (.data/db.json) is active for preview. Set MONGODB_URI to run on real MongoDB — no code changes needed.",
  };
}

/**
 * Create the declared indexes. Non-strict by default: a cluster that cannot be reached
 * must not abort seeding or a page render — the caller logs and carries on. The CLI
 * (`npm run db:indexes`) passes `throwOnError` so it still fails loudly.
 */
export async function ensureIndexes(options: { throwOnError?: boolean } = {}): Promise<void> {
  const g = globalThis as GlobalWithDb;
  const state = (g[globalKey] ??= { adapter: getDb(), indexes: null });
  if (state.adapter.mode !== "mongodb") return;
  if (databaseDegraded()) return;
  if (!state.indexes) {
    state.indexes = (async () => {
      try {
        const { MongoClient } = await import("mongodb");
        const client = new MongoClient(process.env.MONGODB_URI as string, { serverSelectionTimeoutMS: 8000 });
        await client.connect();
        const db = client.db(process.env.MONGODB_DB ?? "iot_encyclopedia");
        for (const index of INDEX_DEFINITIONS) {
          await db.collection(index.collection).createIndex(index.keys, index.options ?? {});
        }
        await client.close();
      } catch (error) {
        state.indexes = null;
        const message = (error as Error).message;
        if (options.throwOnError) {
          console.error("[db] index creation failed:", message);
          throw error;
        }
        console.warn("[db] index creation skipped (database unreachable?):", message);
      }
    })();
  }
  return state.indexes;
}

export function collection<T extends BaseDocument>(name: CollectionName): Collection<T> {
  return getDb().collection<T>(name);
}

export async function pingDatabase() {
  const adapter = getDb();
  const started = Date.now();
  const result = await adapter.ping();
  return { ...result, latencyMs: Date.now() - started, mode: adapter.mode };
}
