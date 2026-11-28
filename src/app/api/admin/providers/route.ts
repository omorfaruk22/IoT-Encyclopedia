import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, withAuth } from "@/lib/auth/guard";
import { hasRole } from "@/lib/auth/session";
import { handleApiError } from "@/lib/http/respond";
import { readJsonBody } from "@/lib/http/body";
import {
  listProviderOverview,
  recordProviderTest,
  updateProviderConfig,
} from "@/lib/data/providers";
import { getAdapter, isProviderId } from "@/lib/providers/registry";

export const dynamic = "force-dynamic";

/**
 * Provider configuration API.
 *
 * GET   → definitions + stored settings + connection state
 * PATCH → enable/disable, priority, rate limit, timeout, retries, notes
 * POST  → run one connection test and persist the result
 *
 * Credentials are read from the environment only; no endpoint accepts or
 * returns a secret.
 */

const patchSchema = z.object({
  providerId: z.string().min(1).max(40),
  enabled: z.boolean().optional(),
  priority: z.number().int().min(0).max(999).optional(),
  rateLimitPerMinute: z.number().int().min(0).max(600).optional(),
  timeoutMs: z.number().int().min(1_000).max(60_000).optional(),
  retries: z.number().int().min(0).max(5).optional(),
  notes: z.string().max(500).optional(),
});

const testSchema = z.object({ providerId: z.string().min(1).max(40) });

export const GET = withAuth("viewer", async () => {
  try {
    const providers = await listProviderOverview();
    return NextResponse.json({
      providers,
      summary: {
        total: providers.length,
        connected: providers.filter((provider) => provider.status === "connected").length,
        ready: providers.filter((provider) => provider.status === "ready").length,
        notConnected: providers.filter((provider) => provider.status === "not_connected").length,
        unavailable: providers.filter((provider) => provider.status === "unavailable").length,
      },
    });
  } catch (error) {
    return handleApiError(error, "Could not load providers");
  }
});

export const PATCH = withAuth("editor", async (session, request) => {
  try {
    const body = patchSchema.parse(await readJsonBody(request));
    if (!isProviderId(body.providerId)) return jsonError("Unknown provider", 404, undefined, "not_found");
    const { providerId, ...patch } = body;
    const updated = await updateProviderConfig(providerId, patch);
    return updated ? NextResponse.json(updated) : jsonError("Provider settings not found", 404);
  } catch (error) {
    return handleApiError(error, "Could not update provider settings");
  }
});

export const POST = withAuth("editor", async (session, request) => {
  try {
    const { providerId } = testSchema.parse(await readJsonBody(request));
    if (!isProviderId(providerId)) return jsonError("Unknown provider", 404, undefined, "not_found");

    const adapter = getAdapter(providerId);
    if (!adapter) {
      return jsonError(
        "This provider has no adapter. Use the licensed feed adapter instead.",
        409,
        undefined,
        "not_implemented",
      );
    }
    if (!hasRole(session, "editor")) return jsonError("Editor role required", 403);

    const health = await adapter.testConnection();
    await recordProviderTest(providerId, health);
    return NextResponse.json(health, { status: health.state === "connected" ? 200 : 502 });
  } catch (error) {
    return handleApiError(error, "Connection test failed");
  }
});
