/** Document primitives shared by every collection. */
export interface BaseDocument {
  _id: string;
  createdAt: string;
  updatedAt: string;
}

export type SortDirection = 1 | -1;

export interface FindOptions {
  sort?: Record<string, SortDirection>;
  limit?: number;
  skip?: number;
  projection?: Record<string, 0 | 1>;
}

export interface UpdateResult {
  matched: number;
  modified: number;
}

export type Filter = Record<string, unknown>;

/**
 * Minimal, MongoDB-shaped collection interface. Implemented twice:
 *  - MongoCollection  → official `mongodb` driver (production)
 *  - FileCollection   → offline JSON datastore using `mingo` (Mongo query language)
 * Repositories only ever talk to this interface, so both storages behave identically.
 */
export interface Collection<T extends BaseDocument> {
  findMany(filter?: Filter, options?: FindOptions): Promise<T[]>;
  findOne(filter: Filter, options?: FindOptions): Promise<T | null>;
  count(filter?: Filter): Promise<number>;
  insertOne(doc: T): Promise<T>;
  insertMany(docs: T[]): Promise<T[]>;
  updateOne(filter: Filter, patch: Partial<T>): Promise<UpdateResult>;
  deleteOne(filter: Filter): Promise<number>;
  deleteMany(filter?: Filter): Promise<number>;
  aggregate<R = Record<string, unknown>>(pipeline: Record<string, unknown>[]): Promise<R[]>;
  distinct(field: string, filter?: Filter): Promise<unknown[]>;
}

export interface DatabaseAdapter {
  readonly mode: "mongodb" | "file";
  readonly label: string;
  collection<T extends BaseDocument>(name: string): Collection<T>;
  ping(): Promise<{ ok: boolean; detail: string }>;
  close(): Promise<void>;
}

export interface IndexDefinition {
  collection: string;
  keys: Record<string, 1 | -1 | "text">;
  options?: { unique?: boolean; name?: string; sparse?: boolean };
}
