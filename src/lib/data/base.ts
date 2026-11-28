import { collection, newId, nowIso, type CollectionName } from "@/lib/db";
import { COLLECTIONS } from "@/lib/db";
import type { BaseDocument } from "@/lib/db/types";
import type { ActivityLog, Paginated, PublishStatus } from "@/lib/types";

export function db<T extends BaseDocument>(name: CollectionName) {
  return collection<T>(name);
}

export function timestamps() {
  return { createdAt: nowIso(), updatedAt: nowIso() };
}

export function documentId() {
  return newId();
}

export async function paginate<T>(
  fetcher: (skip: number, limit: number) => Promise<T[]>,
  counter: () => Promise<number>,
  page = 1,
  pageSize = 12,
): Promise<Paginated<T>> {
  const safePage = Math.max(1, Math.floor(page) || 1);
  const safeSize = Math.min(100, Math.max(1, Math.floor(pageSize) || 12));
  const [items, total] = await Promise.all([fetcher((safePage - 1) * safeSize, safeSize), counter()]);
  return {
    items,
    total,
    page: safePage,
    pageSize: safeSize,
    totalPages: Math.max(1, Math.ceil(total / safeSize)),
  };
}

export function publishedFilter(extra: Record<string, unknown> = {}) {
  return { status: "published" as PublishStatus, ...extra };
}

export async function logActivity(entry: {
  actor: string;
  action: string;
  entity: string;
  entityId?: string;
  detail?: string;
}) {
  try {
    await db<ActivityLog>(COLLECTIONS.activity).insertOne({
      _id: newId(),
      actor: entry.actor,
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId,
      detail: entry.detail,
      ...timestamps(),
    });
  } catch (error) {
    console.error("[activity] failed to log", (error as Error).message);
  }
}

export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function csvFilter(value: string | null | undefined): string[] {
  if (!value) return [];
  return Array.from(
    new Set(
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
}
