import { COLLECTIONS, deepMerge } from "@/lib/db";
import type { ApiProviderConfig, ImportJob } from "@/lib/types";
import type { ProviderHealth, ProviderId } from "@/lib/providers/types";
import { PROVIDER_ORDER, listProviderDefinitions, missingCredentials } from "@/lib/providers/registry";
import { db, documentId, timestamps } from "./base";

/**
 * Provider configuration and import-job storage.
 *
 * Credentials are never persisted: the collection holds toggles, priority and
 * the outcome of the last connection test. The secrets stay in the environment.
 */

const providerConfigs = () => db<ApiProviderConfig>(COLLECTIONS.apiProviders);
const importJobs = () => db<ImportJob>(COLLECTIONS.importJobs);

type ProviderDefaults = Pick<
  ApiProviderConfig,
  "providerId" | "enabled" | "priority" | "rateLimitPerMinute" | "timeoutMs" | "retries" | "totalSearches" | "totalErrors"
>;

const DEFAULTS: Record<ProviderId, ProviderDefaults> = {
  bundled: { providerId: "bundled", enabled: true, priority: 10, rateLimitPerMinute: 0, timeoutMs: 5_000, retries: 0, totalSearches: 0, totalErrors: 0 },
  digikey: { providerId: "digikey", enabled: true, priority: 20, rateLimitPerMinute: 30, timeoutMs: 12_000, retries: 1, totalSearches: 0, totalErrors: 0 },
  mouser: { providerId: "mouser", enabled: true, priority: 30, rateLimitPerMinute: 20, timeoutMs: 12_000, retries: 1, totalSearches: 0, totalErrors: 0 },
  nexar: { providerId: "nexar", enabled: true, priority: 40, rateLimitPerMinute: 15, timeoutMs: 15_000, retries: 1, totalSearches: 0, totalErrors: 0 },
  feed: { providerId: "feed", enabled: true, priority: 50, rateLimitPerMinute: 10, timeoutMs: 15_000, retries: 1, totalSearches: 0, totalErrors: 0 },
  sparkfun: { providerId: "sparkfun", enabled: false, priority: 90, rateLimitPerMinute: 0, timeoutMs: 10_000, retries: 0, totalSearches: 0, totalErrors: 0 },
  adafruit: { providerId: "adafruit", enabled: false, priority: 91, rateLimitPerMinute: 0, timeoutMs: 10_000, retries: 0, totalSearches: 0, totalErrors: 0 },
};

/** Reads settings, inserting a row for any provider that has none yet. */
export async function listProviderConfigs(): Promise<ApiProviderConfig[]> {
  const existing = await providerConfigs().findMany({}, { sort: { priority: 1 } });
  const byId = new Map(existing.map((config) => [config.providerId, config]));
  const created: ApiProviderConfig[] = [];

  for (const providerId of PROVIDER_ORDER) {
    if (byId.has(providerId)) continue;
    const doc: ApiProviderConfig = { _id: documentId(), ...DEFAULTS[providerId], ...timestamps() };
    await providerConfigs().insertOne(doc);
    byId.set(providerId, doc);
    created.push(doc);
  }

  return PROVIDER_ORDER.map((providerId) => byId.get(providerId)).filter(
    (config): config is ApiProviderConfig => Boolean(config),
  );
}

export async function getProviderConfig(providerId: ProviderId): Promise<ApiProviderConfig | null> {
  const configs = await listProviderConfigs();
  return configs.find((config) => config.providerId === providerId) ?? null;
}

export interface ProviderConfigPatch {
  enabled?: boolean;
  priority?: number;
  rateLimitPerMinute?: number;
  timeoutMs?: number;
  retries?: number;
  notes?: string;
}

export async function updateProviderConfig(
  providerId: ProviderId,
  patch: ProviderConfigPatch,
): Promise<ApiProviderConfig | null> {
  const current = await getProviderConfig(providerId);
  if (!current) return null;
  const merged = deepMerge(current as unknown as Record<string, unknown>, patch as Record<string, unknown>) as unknown as ApiProviderConfig;
  await providerConfigs().updateOne({ _id: current._id }, { ...merged, updatedAt: new Date().toISOString() });
  return getProviderConfig(providerId);
}

export async function recordProviderTest(providerId: ProviderId, health: ProviderHealth): Promise<void> {
  const config = await getProviderConfig(providerId);
  if (!config) return;
  await providerConfigs().updateOne(
    { _id: config._id },
    {
      lastTest: {
        state: health.state === "connected" ? "connected" : "error",
        message: health.message,
        checkedAt: health.checkedAt,
        latencyMs: health.latencyMs,
      },
      ...(health.state === "connected"
        ? { lastSuccessAt: health.checkedAt }
        : { lastErrorAt: health.checkedAt }),
      updatedAt: new Date().toISOString(),
    },
  );
}

export async function recordSearchOutcome(providerId: ProviderId, ok: boolean): Promise<void> {
  const config = await getProviderConfig(providerId);
  if (!config) return;
  await providerConfigs().updateOne(
    { _id: config._id },
    {
      totalSearches: (config.totalSearches ?? 0) + 1,
      totalErrors: (config.totalErrors ?? 0) + (ok ? 0 : 1),
      ...(ok ? { lastSuccessAt: new Date().toISOString() } : { lastErrorAt: new Date().toISOString() }),
      updatedAt: new Date().toISOString(),
    },
  );
}

export interface ProviderOverview extends ApiProviderConfig {
  providerId: ProviderId;
  label: string;
  summary: string;
  docsUrl: string;
  implemented: boolean;
  unavailableReason?: string;
  /** Whether the environment has every required credential. */
  configured: boolean;
  missingEnv: string[];
  status: "connected" | "ready" | "not_connected" | "error" | "unavailable";
}

/** Everything the admin table needs, in one call. */
export async function listProviderOverview(): Promise<ProviderOverview[]> {
  const [configs, definitions] = [await listProviderConfigs(), listProviderDefinitions()];
  const configByid = new Map(configs.map((config) => [config.providerId, config]));

  return definitions.map((definition) => {
    const config = configByid.get(definition.id);
    const missing = missingCredentials(definition.id);
    const configured = definition.id === "bundled" ? true : missing.length === 0;
    const last = config?.lastTest;
    const status: ProviderOverview["status"] = !definition.implemented
      ? "unavailable"
      : !configured
        ? "not_connected"
        : last?.state === "error"
          ? "error"
          : last?.state === "connected"
            ? "connected"
            : "ready";

    const stored = config ?? {
      _id: `default-${definition.id}`,
      ...DEFAULTS[definition.id],
      ...timestamps(),
    };

    return {
      ...stored,
      providerId: definition.id,
      label: definition.label,
      summary: definition.summary,
      docsUrl: definition.docsUrl,
      implemented: definition.implemented,
      unavailableReason: definition.unavailableReason,
      configured,
      missingEnv: missing,
      status,
    } as ProviderOverview;
  });
}

/* ---------------------------- import jobs ---------------------------- */

export async function createImportJob(input: {
  query: string;
  providers: string[];
  createdBy: string;
  total: number;
}): Promise<ImportJob> {
  const doc: ImportJob = {
    _id: documentId(),
    query: input.query,
    providers: input.providers,
    status: "running",
    total: input.total,
    imported: 0,
    duplicate: 0,
    blocked: 0,
    failed: 0,
    createdBy: input.createdBy,
    startedAt: new Date().toISOString(),
    items: [],
    ...timestamps(),
  };
  await importJobs().insertOne(doc);
  return doc;
}

export async function finishImportJob(
  id: string,
  patch: Partial<Pick<ImportJob, "status" | "imported" | "duplicate" | "blocked" | "failed" | "items" | "error">>,
): Promise<ImportJob | null> {
  const current = await importJobs().findOne({ _id: id });
  if (!current) return null;
  const next = { ...current, ...patch, finishedAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  await importJobs().updateOne({ _id: id }, next as unknown as Record<string, unknown>);
  return importJobs().findOne({ _id: id });
}

export async function listImportJobs(limit = 20): Promise<ImportJob[]> {
  return importJobs().findMany({}, { sort: { createdAt: -1 }, limit });
}

export async function getImportJob(id: string): Promise<ImportJob | null> {
  return importJobs().findOne({ _id: id });
}

export async function countPendingImages(): Promise<number> {
  const pending = await db<ImportJob>(COLLECTIONS.importJobs).findMany({}, { limit: 200 });
  return pending.reduce((sum, job) => sum + (job.items ?? []).filter((item) => item.status === "blocked" && item.reason === "missing_image").length, 0);
}
