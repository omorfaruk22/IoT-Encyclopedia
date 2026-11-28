import { MongoClient, type Collection as MongoCollectionType, type Db, type Document, type Sort } from "mongodb";
import { flattenPatch } from "./patch";
import type { BaseDocument, Collection, DatabaseAdapter, Filter, FindOptions, UpdateResult } from "./types";

/**
 * Production datastore — the official MongoDB driver.
 * Activated automatically whenever MONGODB_URI is present.
 */

const globalKey = Symbol.for("iot-encyclopedia.mongo-client");
type GlobalWithMongo = typeof globalThis & {
  [globalKey]?: { client: MongoClient; db: Db; uri: string; connecting: Promise<Db> | null };
};

function state() {
  const g = globalThis as GlobalWithMongo;
  if (!g[globalKey]) {
    const uri = process.env.MONGODB_URI ?? "";
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
      maxPoolSize: 10,
      appName: "iot-encyclopedia",
    });
    g[globalKey] = {
      client,
      db: client.db(process.env.MONGODB_DB ?? "iot_encyclopedia"),
      uri,
      connecting: null,
    };
  }
  return g[globalKey]!;
}

async function connect(): Promise<Db> {
  const s = state();
  if (!s.connecting) {
    s.connecting = s.client.connect().then((client) => client.db(process.env.MONGODB_DB ?? "iot_encyclopedia"));
  }
  try {
    s.db = await s.connecting;
    return s.db;
  } catch (error) {
    s.connecting = null;
    throw error;
  }
}

class MongoCollection<T extends BaseDocument> implements Collection<T> {
  constructor(private readonly name: string) {}

  private async col(): Promise<MongoCollectionType<Document>> {
    const db = await connect();
    return db.collection(this.name);
  }

  async findMany(filter: Filter = {}, options: FindOptions = {}): Promise<T[]> {
    const col = await this.col();
    let cursor = col.find(filter as Document);
    if (options.sort) cursor = cursor.sort(options.sort as Sort);
    if (options.skip) cursor = cursor.skip(options.skip);
    if (options.limit !== undefined) cursor = cursor.limit(options.limit);
    if (options.projection) cursor = cursor.project(options.projection);
    return (await cursor.toArray()) as unknown as T[];
  }

  async findOne(filter: Filter, options: FindOptions = {}): Promise<T | null> {
    const col = await this.col();
    const doc = await col.findOne(filter as Document, {
      sort: options.sort as Sort | undefined,
      projection: options.projection,
    });
    return (doc as unknown as T) ?? null;
  }

  async count(filter: Filter = {}): Promise<number> {
    const col = await this.col();
    return col.countDocuments(filter as Document);
  }

  async insertOne(doc: T): Promise<T> {
    const col = await this.col();
    await col.insertOne({ ...doc } as unknown as Document);
    return doc;
  }

  async insertMany(items: T[]): Promise<T[]> {
    if (!items.length) return [];
    const col = await this.col();
    await col.insertMany(items.map((item) => ({ ...item }) as unknown as Document), { ordered: false });
    return items;
  }

  async updateOne(filter: Filter, patch: Partial<T>): Promise<UpdateResult> {
    const col = await this.col();
    const $set = flattenPatch(patch as Record<string, unknown>);
    if (!Object.keys($set).length) return { matched: 0, modified: 0 };
    const result = await col.updateOne(filter as Document, { $set });
    return { matched: result.matchedCount, modified: result.modifiedCount };
  }

  async deleteOne(filter: Filter): Promise<number> {
    const col = await this.col();
    const result = await col.deleteOne(filter as Document);
    return result.deletedCount ?? 0;
  }

  async deleteMany(filter: Filter = {}): Promise<number> {
    const col = await this.col();
    const result = await col.deleteMany(filter as Document);
    return result.deletedCount ?? 0;
  }

  async aggregate<R = Record<string, unknown>>(pipeline: Record<string, unknown>[]): Promise<R[]> {
    const col = await this.col();
    const rows = await col.aggregate(pipeline as Document[]).toArray();
    return rows as unknown as R[];
  }

  async distinct(field: string, filter: Filter = {}): Promise<unknown[]> {
    const col = await this.col();
    return col.distinct(field, filter as Document);
  }
}

export class MongoAdapter implements DatabaseAdapter {
  readonly mode = "mongodb" as const;
  readonly label = "MongoDB (official driver)";

  collection<T extends BaseDocument>(name: string): Collection<T> {
    return new MongoCollection<T>(name);
  }

  async ping() {
    try {
      const db = await connect();
      const started = Date.now();
      await db.command({ ping: 1 });
      const collections = await db.listCollections().toArray();
      return {
        ok: true,
        detail: `MongoDB "${db.databaseName}" reachable in ${Date.now() - started}ms (${collections.length} collections)`,
      };
    } catch (error) {
      return { ok: false, detail: `MongoDB unreachable: ${(error as Error).message}` };
    }
  }

  async close() {
    await state().client.close();
  }
}
