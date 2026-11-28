import { NextResponse } from "next/server";
import { databaseDegraded, getDb, pingDatabase, storageMode } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Document counts per collection, so uptime checks can spot an empty/unseeded database. */
const COUNTED_COLLECTIONS = [
  "sensors",
  "categories",
  "manufacturers",
  "boards",
  "communication_devices",
  "projects",
  "tutorials",
  "glossary",
  "users",
] as const;

async function collectionCounts(): Promise<Record<string, number> | null> {
  try {
    const adapter = getDb();
    const entries = await Promise.all(
      COUNTED_COLLECTIONS.map(async (name) => [name, await adapter.collection(name).count()] as const),
    );
    return Object.fromEntries(entries);
  } catch {
    return null;
  }
}

export async function GET() {
  const started = Date.now();
  try {
    const ping = await pingDatabase();
    return NextResponse.json(
      {
        status: ping.ok ? "ok" : "degraded",
        storage: storageMode(),
        degraded: databaseDegraded(),
        database: { ok: ping.ok, detail: ping.detail, latencyMs: Date.now() - started },
        counts: ping.ok ? await collectionCounts() : null,
        version: process.env.npm_package_version ?? "1.0.0",
        timestamp: new Date().toISOString(),
      },
      { status: ping.ok ? 200 : 503 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        storage: storageMode(),
        degraded: databaseDegraded(),
        error: (error as Error).message,
        timestamp: new Date().toISOString(),
      },
      { status: 503 },
    );
  }
}
