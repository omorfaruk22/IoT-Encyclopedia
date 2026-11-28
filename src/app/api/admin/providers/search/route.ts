import { NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/lib/auth/guard";
import { handleApiError } from "@/lib/http/respond";
import { readJsonBody } from "@/lib/http/body";
import { listProviderConfigs, recordSearchOutcome } from "@/lib/data/providers";
import { searchAcrossProviders, type SearchSettings } from "@/lib/providers/search";
import { isProviderId } from "@/lib/providers/registry";
import type { ProviderId } from "@/lib/providers/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Multi-provider product search. Returns what each provider said, what survived
 * merging, and — importantly — which providers were skipped or failed and why.
 */

const schema = z.object({
  query: z.string().trim().min(2).max(120),
  providerIds: z.array(z.string().max(40)).max(10).optional(),
  limit: z.number().int().min(1).max(25).optional(),
});

export const POST = withAuth("editor", async (session, request) => {
  try {
    const body = schema.parse(await readJsonBody(request));
    const providerIds = body.providerIds?.filter(isProviderId) as ProviderId[] | undefined;

    const configs = await listProviderConfigs();
    const settings: SearchSettings = { enabled: {}, rateLimitPerMinute: {} };
    for (const config of configs) {
      const id = config.providerId as ProviderId;
      settings.enabled[id] = config.enabled;
      if (config.rateLimitPerMinute > 0) settings.rateLimitPerMinute[id] = config.rateLimitPerMinute;
    }

    const outcome = await searchAcrossProviders({
      query: body.query,
      providerIds,
      limit: body.limit ?? 8,
      settings,
    });

    await Promise.all(
      outcome.providers
        .filter((provider) => provider.state === "ok" || provider.state === "error")
        .map((provider) => recordSearchOutcome(provider.provider, provider.state === "ok")),
    );

    return NextResponse.json(outcome);
  } catch (error) {
    return handleApiError(error, "Search failed");
  }
});
