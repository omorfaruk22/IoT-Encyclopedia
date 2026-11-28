import { NextResponse } from "next/server";
import { listAutomationSources } from "@/lib/data/admin";
import { runSource } from "@/lib/collector";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

async function handle(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET is not configured on this deployment" }, { status: 503 });
  }

  const header = request.headers.get("authorization") ?? "";
  const provided = header.startsWith("Bearer ") ? header.slice(7) : new URL(request.url).searchParams.get("key");
  if (provided !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sources = (await listAutomationSources()).filter((source) => source.enabled);
  if (!sources.length) {
    return NextResponse.json({ ok: true, ran: 0, message: "No enabled automation sources" });
  }

  const results = [];
  for (const source of sources) {
    const result = await runSource(source, "cron-endpoint", "cron");
    results.push({
      source: source.name,
      created: result.created,
      skipped: result.skipped,
      invalid: result.invalid,
      errors: result.errors,
      runId: result.run._id,
    });
  }

  const failed = results.filter((result) => result.errors.length > 0).length;
  return NextResponse.json(
    {
      ok: failed === 0,
      ran: results.length,
      failed,
      created: results.reduce((sum, result) => sum + result.created, 0),
      results,
    },
    { status: failed === results.length && results.length > 0 ? 502 : 200 },
  );
}

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}
