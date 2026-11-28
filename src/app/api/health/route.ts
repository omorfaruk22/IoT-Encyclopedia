import { NextResponse } from "next/server";
import { databaseDegraded, pingDatabase, storageMode } from "@/lib/db";

export const dynamic = "force-dynamic";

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
        counts: null,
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
