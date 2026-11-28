import { AsyncLocalStorage } from "node:async_hooks";
import type { BaseDocument, Collection, DatabaseAdapter, Filter, FindOptions, UpdateResult } from "./types";

/**
 * Resilience wrapper: prefers MongoDB, but if the cluster is unreachable
 * (Atlas IP allow-list, DNS, network) it serves the bundled offline datastore
 * for the lifetime of this server instance instead of returning 500s.
 *
 * Enabled only when `DB_FALLBACK_TO_FILE=true`. Every fallback is logged and
 * surfaced in the UI/admin so it can never be mistaken for real persistence.
 */

const CONNECTIVITY =
  /MongoServerSelectionError|MongoNetworkError|MongoNetworkTimeoutError|MongoTopologyClosedError|ECONNREFUSED|ECONNRESET|ENOTFOUND|EAI_AGAIN|ETIMEDOUT|server selection|timed out/i;

export function isConnectivityError(error: unknown): boolean {
  const err = error as { name?: string; message?: string } | null;
  return CONNECTIVITY.test(`${err?.name ?? ""} ${err?.message ?? ""}`);
}

interface State {
  degraded: boolean;
  reason: string | null;
  /** Resolves once the bundled seed data has been loaded into the offline store. */
  hydrated: Promise<void> | null;
}

/** Marks the seeding work itself, so its own writes bypass hydration (no deadlock). */
const seedingContext = new AsyncLocalStorage<boolean>();

class FallbackCollection<T extends BaseDocument> implements Collection<T> {
  constructor(
    private readonly primary: Collection<T>,
    private readonly secondary: Collection<T>,
    private readonly state: State,
    private readonly name: string,
  ) {}

  private async run<R>(operation: string, fn: (collection: Collection<T>) => Promise<R>): Promise<R> {
    if (!this.state.degraded) {
      try {
        return await fn(this.primary);
      } catch (error) {
        if (!isConnectivityError(error)) throw error;
        this.state.degraded = true;
        this.state.reason = (error as Error).message;
        console.warn(
          `[db] MongoDB unreachable during ${operation} on "${this.name}" — serving offline data for this instance. ${(error as Error).message}`,
        );
      }
    }
    if (!seedingContext.getStore()) await this.hydrate();
    return fn(this.secondary);
  }

  /**
   * First degraded request loads the bundled encyclopedia into the offline store so the
   * site renders real demo content instead of empty pages. Writes made by the seed go
   * straight to the offline store (the hydrating flag keeps this from recursing).
   */
  private async hydrate(): Promise<void> {
    if (this.state.hydrated) return this.state.hydrated;
    this.state.hydrated = seedingContext.run(true, async () => {
      try {
        const { seedDatabase } = await import("@/lib/seed");
        await seedDatabase();
        console.log("[db] offline store hydrated with the bundled seed data (MongoDB unreachable)");
      } catch (error) {
        console.warn("[db] offline store hydration skipped:", (error as Error).message);
      }
    });
    return this.state.hydrated;
  }

  findMany(filter: Filter = {}, options: FindOptions = {}) {
    return this.run("findMany", (collection) => collection.findMany(filter, options));
  }
  findOne(filter: Filter, options: FindOptions = {}) {
    return this.run("findOne", (collection) => collection.findOne(filter, options));
  }
  count(filter: Filter = {}) {
    return this.run("count", (collection) => collection.count(filter));
  }
  insertOne(doc: T) {
    return this.run("insertOne", (collection) => collection.insertOne(doc));
  }
  insertMany(docs: T[]) {
    return this.run("insertMany", (collection) => collection.insertMany(docs));
  }
  updateOne(filter: Filter, patch: Partial<T>): Promise<UpdateResult> {
    return this.run("updateOne", (collection) => collection.updateOne(filter, patch));
  }
  deleteOne(filter: Filter) {
    return this.run("deleteOne", (collection) => collection.deleteOne(filter));
  }
  deleteMany(filter: Filter = {}) {
    return this.run("deleteMany", (collection) => collection.deleteMany(filter));
  }
  aggregate<R = Record<string, unknown>>(pipeline: Record<string, unknown>[]) {
    return this.run("aggregate", (collection) => collection.aggregate<R>(pipeline));
  }
  distinct(field: string, filter: Filter = {}) {
    return this.run("distinct", (collection) => collection.distinct(field, filter));
  }
}

export class FallbackAdapter implements DatabaseAdapter {
  readonly mode = "mongodb" as const;
  private readonly state: State = { degraded: false, reason: null, hydrated: null };

  constructor(
    private readonly primary: DatabaseAdapter,
    private readonly secondary: DatabaseAdapter,
  ) {}

  get label(): string {
    return this.state.degraded ? "Offline fallback (MongoDB unreachable)" : this.primary.label;
  }

  get degraded(): boolean {
    return this.state.degraded;
  }

  get reason(): string | null {
    return this.state.reason;
  }

  collection<T extends BaseDocument>(name: string): Collection<T> {
    return new FallbackCollection(
      this.primary.collection<T>(name),
      this.secondary.collection<T>(name),
      this.state,
      name,
    );
  }

  async ping(): Promise<{ ok: boolean; detail: string }> {
    if (this.state.degraded) {
      const filePing = await this.secondary.ping();
      return { ok: filePing.ok, detail: `mongodb unreachable, file fallback active: ${this.state.reason ?? filePing.detail}` };
    }
    try {
      const result = await this.primary.ping();
      if (!result.ok) {
        this.state.degraded = true;
        this.state.reason = result.detail;
        const filePing = await this.secondary.ping();
        return { ok: filePing.ok, detail: `mongodb ping failed, file fallback active: ${result.detail}` };
      }
      return result;
    } catch (error) {
      if (!isConnectivityError(error)) throw error;
      this.state.degraded = true;
      this.state.reason = (error as Error).message;
      const filePing = await this.secondary.ping();
      return { ok: filePing.ok, detail: `mongodb unreachable, file fallback active: ${(error as Error).message}` };
    }
  }

  close(): Promise<void> {
    return this.primary.close();
  }
}
