import { createHash } from "node:crypto";
import type { AutomationSource, CollectionRun, CollectionSubmission, SubmissionType } from "./types";
import {
  createCollectionRun,
  createSubmission,
  listSubmissions,
  updateAutomationSource,
  updateCollectionRun,
} from "./data/admin";

export interface CollectResult {
  run: CollectionRun;
  created: number;
  skipped: number;
  invalid: number;
  errors: string[];
}

const TYPE_BY_SLUG: Record<string, SubmissionType> = {
  sensor: "sensor",
  sensors: "sensor",
  price: "price",
  prices: "price",
  category: "category",
  categories: "category",
  manufacturer: "manufacturer",
  manufacturers: "manufacturer",
  board: "board",
  boards: "board",
  communication: "communication",
  module: "communication",
  modules: "communication",
};

/** Walk a dot path ("data.items") and return the array at that location. */
export function pickItems(payload: unknown, path: string): unknown[] {
  if (!path || path === "." || path === "$") return Array.isArray(payload) ? payload : [];
  const segments = path.split(".").filter(Boolean);
  let cursor: unknown = payload;
  for (const segment of segments) {
    if (cursor == null || typeof cursor !== "object") return [];
    cursor = (cursor as Record<string, unknown>)[segment];
  }
  return Array.isArray(cursor) ? cursor : [];
}

/** Apply `fieldMap` (targetField → sourcePath) to a raw item. */
export function mapItem(raw: unknown, fieldMap: Record<string, string>): Record<string, unknown> {
  if (!raw || typeof raw !== "object") return {};
  const source = raw as Record<string, unknown>;
  const mapped: Record<string, unknown> = {};
  for (const [target, path] of Object.entries(fieldMap)) {
    if (!path) continue;
    let value: unknown = source;
    for (const segment of path.split(".")) {
      if (value == null || typeof value !== "object") {
        value = undefined;
        break;
      }
      value = (value as Record<string, unknown>)[segment];
    }
    if (value !== undefined && value !== null && value !== "") mapped[target] = value;
  }
  return mapped;
}

export function dedupeKeyFor(source: AutomationSource, payload: Record<string, unknown>, index: number): string {
  const identity = payload.slug ?? payload.model ?? payload.name ?? payload.url ?? `item-${index}`;
  const hash = createHash("sha1").update(`${source.slug}:${String(identity).toLowerCase()}`).digest("hex").slice(0, 16);
  return `${source.slug}:${hash}`;
}

function summarize(type: SubmissionType, payload: Record<string, unknown>): string {
  const label = payload.name ?? payload.title ?? payload.model ?? payload.slug ?? "untitled";
  const price = payload.price ?? payload.avg ?? payload.priceBdt;
  return price != null ? `${type}: ${label} @ ${price}` : `${type}: ${label}`;
}

async function fetchPayload(source: AutomationSource): Promise<unknown> {
  if (source.type === "manual-paste") {
    throw new Error("Manual-paste sources are imported from the admin automation screen, not the collector.");
  }
  const headers: Record<string, string> = { Accept: "application/json" };
  if (source.credentialEnvVar) {
    const token = process.env[source.credentialEnvVar];
    if (!token) throw new Error(`Missing credential env var ${source.credentialEnvVar}`);
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(source.endpoint, { headers, signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`Source responded ${response.status} ${response.statusText}`);
  return response.json();
}

export async function runSource(
  source: AutomationSource,
  trigger: CollectionRun["trigger"],
  triggeredBy: string,
): Promise<CollectResult> {
  const run = await createCollectionRun({
    sourceId: source._id,
    sourceName: source.name,
    trigger,
    startedAt: new Date().toISOString(),
    status: "running",
    itemsFound: 0,
    itemsNew: 0,
    itemsSkippedDuplicates: 0,
    itemsInvalid: 0,
    message: "Started",
    errors: [],
    triggeredBy,
  });

  const errors: string[] = [];
  let created = 0;
  let skipped = 0;
  let invalid = 0;
  let found = 0;

  try {
    const payload = await fetchPayload(source);
    const items = pickItems(payload, source.itemsPath);
    found = items.length;
    const type = TYPE_BY_SLUG[source.slug.split("-")[0]] ?? "sensor";

    const existing = await listSubmissions("all", 1000);
    const seen = new Set(existing.map((submission) => submission.dedupeKey));

    for (let index = 0; index < items.length; index += 1) {
      const mapped = mapItem(items[index], source.fieldMap);
      if (!mapped.name && !mapped.title && !mapped.model) {
        invalid += 1;
        continue;
      }
      const dedupeKey = dedupeKeyFor(source, mapped, index);
      if (seen.has(dedupeKey)) {
        skipped += 1;
        continue;
      }
      seen.add(dedupeKey);
      await createSubmission({
        sourceId: source._id,
        sourceName: source.name,
        type,
        dedupeKey,
        payload: mapped,
        summary: summarize(type, mapped),
        status: "pending",
      });
      created += 1;
    }

    const status: CollectionRun["status"] = invalid > 0 && created === 0 ? "failed" : invalid > 0 ? "partial" : "success";
    await updateCollectionRun(run._id, {
      finishedAt: new Date().toISOString(),
      status,
      itemsFound: found,
      itemsNew: created,
      itemsSkippedDuplicates: skipped,
      itemsInvalid: invalid,
      message: `${created} new, ${skipped} duplicates, ${invalid} invalid`,
      errors,
    });
    await updateAutomationSource(source._id, {
      lastRunAt: new Date().toISOString(),
      lastRunStatus: status,
      lastRunMessage: `${created} new submissions`,
    }, triggeredBy);

    return {
      run: { ...run, status, itemsFound: found, itemsNew: created, itemsSkippedDuplicates: skipped, itemsInvalid: invalid },
      created,
      skipped,
      invalid,
      errors,
    };
  } catch (error) {
    const message = (error as Error).message;
    errors.push(message);
    await updateCollectionRun(run._id, {
      finishedAt: new Date().toISOString(),
      status: "failed",
      itemsFound: found,
      itemsNew: created,
      itemsSkippedDuplicates: skipped,
      itemsInvalid: invalid,
      message,
      errors,
    });
    await updateAutomationSource(source._id, {
      lastRunAt: new Date().toISOString(),
      lastRunStatus: "failed",
      lastRunMessage: message.slice(0, 240),
    }, triggeredBy);
    return { run, created, skipped, invalid, errors };
  }
}

export function isCollectorConfigured(): boolean {
  return Boolean(process.env.CRON_SECRET);
}

export type { CollectionSubmission };
