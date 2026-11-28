import { promises as fs } from "node:fs";
import path from "node:path";
import { Query, aggregate as mingoAggregate, find as mingoFind } from "mingo";
import { newId } from "./ids";
import { deepMerge, isPlainObject } from "./patch";
import type { BaseDocument, Collection, DatabaseAdapter, Filter, FindOptions, UpdateResult } from "./types";

/**
 * Offline / preview datastore.
 *
 * Used ONLY when MONGODB_URI is not configured (e.g. sandboxed review environments where
 * MongoDB cannot be reached). It stores documents as JSON on disk and evaluates queries with
 * `mingo`, the MongoDB query-language implementation, so repositories, filters, sorting,
 * pagination and aggregations behave exactly as they do against real MongoDB.
 *
 * When MONGODB_URI is present, MongoAdapter is used instead — see db/index.ts.
 */

type MongoDoc = Record<string, any>;

interface Snapshot {
  version: 1;
  collections: Record<string, MongoDoc[]>;
}

const DATA_DIR =
  process.env.IOT_DB_DIR ??
  (process.env.VERCEL ? path.join("/tmp", "iot-encyclopedia-db") : path.join(process.cwd(), ".data"));
const DATA_FILE = path.join(DATA_DIR, "db.json");

interface GlobalStore {
  snapshot: Snapshot;
  loaded: boolean;
  loading: Promise<void> | null;
  dirty: boolean;
}

const globalKey = Symbol.for("iot-encyclopedia.file-store");
type GlobalWithStore = typeof globalThis & { [globalKey]?: GlobalStore };

function store(): GlobalStore {
  const g = globalThis as GlobalWithStore;
  if (!g[globalKey]) {
    g[globalKey] = {
      snapshot: { version: 1, collections: {} },
      loaded: false,
      loading: null,
      dirty: false,
    };
  }
  return g[globalKey]!;
}

async function ensureLoaded(): Promise<void> {
  const s = store();
  if (s.loaded) return;
  if (!s.loading) {
    s.loading = (async () => {
      try {
        const raw = await fs.readFile(DATA_FILE, "utf8");
        const parsed = JSON.parse(raw) as Snapshot;
        if (parsed && parsed.version === 1 && parsed.collections) {
          s.snapshot = parsed;
        }
      } catch {
        // first run — start with an empty snapshot
      }
      s.loaded = true;
    })();
  }
  await s.loading;
}

async function persist(): Promise<void> {
  const s = store();
  if (!s.dirty) return;
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DATA_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(s.snapshot), "utf8");
  await fs.rename(tmp, DATA_FILE);
  s.dirty = false;
}

function docs<T extends BaseDocument>(collection: string): T[] {
  const s = store();
  if (!s.snapshot.collections[collection]) s.snapshot.collections[collection] = [];
  return s.snapshot.collections[collection] as unknown as T[];
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

class FileCollection<T extends BaseDocument> implements Collection<T> {
  constructor(private readonly name: string) {}

  private async ready() {
    await ensureLoaded();
  }

  async findMany(filter: Filter = {}, options: FindOptions = {}): Promise<T[]> {
    await this.ready();
    let cursor = mingoFind(docs<T>(this.name), filter as MongoDoc, options.projection as MongoDoc);
    if (options.sort) cursor = cursor.sort(options.sort as MongoDoc);
    if (options.skip) cursor = cursor.skip(options.skip);
    if (options.limit !== undefined) cursor = cursor.limit(options.limit);
    return clone(cursor.all() as unknown as T[]);
  }

  async findOne(filter: Filter, options: FindOptions = {}): Promise<T | null> {
    const [doc] = await this.findMany(filter, { ...options, limit: 1 });
    return doc ?? null;
  }

  async count(filter: Filter = {}): Promise<number> {
    await this.ready();
    return mingoFind(docs<T>(this.name), filter as MongoDoc).all().length;
  }

  async insertOne(doc: T): Promise<T> {
    await this.ready();
    docs<T>(this.name).push(clone(doc));
    store().dirty = true;
    await persist();
    return clone(doc);
  }

  async insertMany(items: T[]): Promise<T[]> {
    await this.ready();
    const target = docs<T>(this.name);
    items.forEach((item) => target.push(clone(item)));
    store().dirty = true;
    await persist();
    return clone(items);
  }

  async updateOne(filter: Filter, patch: Partial<T>): Promise<UpdateResult> {
    await this.ready();
    const target = docs<T>(this.name);
    const index = target.findIndex((doc) => new Query(filter as MongoDoc).test(doc as MongoDoc));
    if (index === -1) return { matched: 0, modified: 0 };
    const merged = deepMerge(target[index] as unknown as Record<string, unknown>, patch as Record<string, unknown>) as T;
    const modified = JSON.stringify(merged) !== JSON.stringify(target[index]) ? 1 : 0;
    target[index] = merged;
    if (modified) {
      store().dirty = true;
      await persist();
    }
    return { matched: 1, modified };
  }

  async deleteOne(filter: Filter): Promise<number> {
    await this.ready();
    const target = docs<T>(this.name);
    const index = target.findIndex((doc) => new Query(filter as MongoDoc).test(doc as MongoDoc));
    if (index === -1) return 0;
    target.splice(index, 1);
    store().dirty = true;
    await persist();
    return 1;
  }

  async deleteMany(filter: Filter = {}): Promise<number> {
    await this.ready();
    const s = store();
    const target = docs<T>(this.name);
    const remaining = target.filter((doc) => !new Query(filter as MongoDoc).test(doc as MongoDoc));
    const removed = target.length - remaining.length;
    s.snapshot.collections[this.name] = remaining as unknown as MongoDoc[];
    if (removed) {
      s.dirty = true;
      await persist();
    }
    return removed;
  }

  async aggregate<R = Record<string, unknown>>(pipeline: Record<string, unknown>[]): Promise<R[]> {
    await this.ready();
    return clone(mingoAggregate(docs<T>(this.name), pipeline as MongoDoc[]) as unknown as R[]);
  }

  async distinct(field: string, filter: Filter = {}): Promise<unknown[]> {
    const rows = await this.findMany(filter, { projection: { [field]: 1 } });
    const values = rows.flatMap((row) => {
      const value = (row as unknown as Record<string, unknown>)[field];
      return Array.isArray(value) ? value : [value];
    });
    return Array.from(new Set(values.filter((value) => value !== undefined && value !== null)));
  }
}

export class FileAdapter implements DatabaseAdapter {
  readonly mode = "file" as const;
  readonly label = "Local file datastore (offline preview mode)";

  collection<T extends BaseDocument>(name: string): Collection<T> {
    return new FileCollection<T>(name);
  }

  async ping() {
    try {
      await ensureLoaded();
      const s = store();
      const count = Object.values(s.snapshot.collections).reduce((sum, list) => sum + list.length, 0);
      return { ok: true, detail: `File datastore ready — ${count} documents in ${DATA_FILE}` };
    } catch (error) {
      return { ok: false, detail: `File datastore error: ${(error as Error).message}` };
    }
  }

  async close() {
    await persist();
  }
}

export function createDocument<T extends Record<string, unknown>>(input: T, id?: string): T & BaseDocument {
  const now = new Date().toISOString();
  return {
    ...input,
    _id: id ?? newId(),
    createdAt: (input.createdAt as string) ?? now,
    updatedAt: now,
  } as T & BaseDocument;
}
