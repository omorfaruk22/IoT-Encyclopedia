import { NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/lib/auth/guard";
import { handleApiError } from "@/lib/http/respond";
import { readJsonBody } from "@/lib/http/body";
import { getImportJob, listImportJobs } from "@/lib/data/providers";
import { isProviderId } from "@/lib/providers/registry";
import { MAX_ITEMS_PER_RUN, runImport } from "@/lib/providers/import";
import type { ProviderId } from "@/lib/providers/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Import API.
 *
 * GET  ?id=<job>  → one job with its per-item log; without `id`, recent jobs
 * POST { query, providerIds?, limit?, dryRun? }
 *        dryRun: true  → search + dedupe preview only, nothing is written
 *        dryRun: false → creates a job and one review-queue entry per new device
 */

const schema = z.object({
  query: z.string().trim().min(2).max(120),
  providerIds: z.array(z.string().max(40)).max(10).optional(),
  limit: z.number().int().min(1).max(MAX_ITEMS_PER_RUN).optional(),
  dryRun: z.boolean().optional(),
});

export const GET = withAuth("viewer", async (session, request) => {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (id) {
      const job = await getImportJob(id);
      if (!job) return NextResponse.json({ error: "Import job not found", code: "not_found" }, { status: 404 });
      return NextResponse.json(job);
    }
    const limit = Math.min(Number(url.searchParams.get("limit") ?? 20) || 20, 100);
    const jobs = await listImportJobs(limit);
    return NextResponse.json({ jobs, maxItemsPerRun: MAX_ITEMS_PER_RUN });
  } catch (error) {
    return handleApiError(error, "Could not load import jobs");
  }
});

export const POST = withAuth("editor", async (session, request) => {
  try {
    const body = schema.parse(await readJsonBody(request));
    const providerIds = body.providerIds?.filter(isProviderId) as ProviderId[] | undefined;

    const result = await runImport({
      query: body.query,
      providerIds,
      limit: body.limit ?? 12,
      actor: session.email,
      dryRun: body.dryRun ?? false,
    });

    const payload = {
      job: result.job,
      counts: result.counts,
      items: result.items,
      providers: result.outcome.providers,
      query: result.outcome.query,
      searchedAt: result.outcome.searchedAt,
      dryRun: Boolean(body.dryRun),
    };
    return NextResponse.json(payload, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Import failed");
  }
});
