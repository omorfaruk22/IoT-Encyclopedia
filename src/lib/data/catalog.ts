import { COLLECTIONS, newId, nowIso } from "@/lib/db";
import type { BaseDocument } from "@/lib/db/types";
import type {
  Board,
  Category,
  CommunicationDevice,
  Manufacturer,
  PublishStatus,
} from "@/lib/types";
import { slugify } from "@/lib/utils";
import { db, logActivity } from "./base";

/* ------------------------------------------------------------------ */
/* Generic helpers                                                     */
/* ------------------------------------------------------------------ */

async function ensureUniqueSlug<T extends BaseDocument & { slug?: string }>(
  name: keyof typeof COLLECTIONS | string,
  base: string,
  ignoreId?: string,
): Promise<string> {
  const col = db<T>(name as never);
  const root = slugify(base);
  let candidate = root || `item-${newId().slice(-6)}`;
  let counter = 2;
  for (;;) {
    const existing = await col.findOne({ slug: candidate }, { projection: { _id: 1 } });
    if (!existing || existing._id === ignoreId) return candidate;
    candidate = `${root}-${counter++}`;
    if (counter > 100) return `${root}-${newId().slice(-6)}`;
  }
}

async function insertEntity<T extends BaseDocument & { slug?: string }>(
  collectionName: string,
  payload: Record<string, unknown>,
  actor: string,
  entity: string,
  slugSource: string,
): Promise<T> {
  const col = db<T>(collectionName as never);
  const slug = await ensureUniqueSlug(collectionName, (payload.slug as string) || slugSource);
  const now = nowIso();
  const doc = {
    ...payload,
    slug,
    _id: newId(),
    createdAt: now,
    updatedAt: now,
  } as unknown as T;
  await col.insertOne(doc);
  await logActivity({ actor, action: "create", entity, entityId: doc._id, detail: slug });
  return doc;
}

async function updateEntity<T extends BaseDocument & { slug?: string }>(
  collectionName: string,
  id: string,
  payload: Record<string, unknown>,
  actor: string,
  entity: string,
  slugSource?: string,
): Promise<T | null> {
  const col = db<T>(collectionName as never);
  const existing = await col.findOne({ _id: id });
  if (!existing) return null;
  const nextSlug =
    payload.slug && payload.slug !== existing.slug
      ? await ensureUniqueSlug(collectionName, payload.slug as string, id)
      : slugSource && payload.name
        ? existing.slug
        : existing.slug;
  await col.updateOne({ _id: id }, { ...(payload as Partial<T>), slug: nextSlug, updatedAt: nowIso() });
  await logActivity({ actor, action: "update", entity, entityId: id });
  return col.findOne({ _id: id });
}

async function removeEntity<T extends BaseDocument>(
  collectionName: string,
  id: string,
  actor: string,
  entity: string,
): Promise<boolean> {
  const col = db<T>(collectionName as never);
  const existing = await col.findOne({ _id: id });
  if (!existing) return false;
  await col.deleteOne({ _id: id });
  await logActivity({ actor, action: "delete", entity, entityId: id });
  return true;
}

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

const categories = () => db<Category>(COLLECTIONS.categories);

export async function listCategories(options: { includeDraft?: boolean } = {}): Promise<Category[]> {
  const filter = options.includeDraft ? {} : { status: "published" as PublishStatus };
  return categories().findMany(filter, { sort: { order: 1, name: 1 } });
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  return categories().findOne({ slug });
}

export async function getCategoryById(id: string): Promise<Category | null> {
  return categories().findOne({ _id: id });
}

export async function createCategory(input: Record<string, unknown>, actor: string): Promise<Category> {
  return insertEntity<Category>(COLLECTIONS.categories, input, actor, "category", String(input.name));
}

export async function updateCategory(id: string, input: Record<string, unknown>, actor: string): Promise<Category | null> {
  return updateEntity<Category>(COLLECTIONS.categories, id, input, actor, "category");
}

export async function categoryHasSensors(slug: string): Promise<number> {
  return db<import("@/lib/types").Sensor>(COLLECTIONS.sensors).count({ categorySlug: slug });
}

export async function deleteCategory(id: string, actor: string): Promise<{ ok: boolean; reason?: string }> {
  const category = await getCategoryById(id);
  if (!category) return { ok: false, reason: "Category not found" };
  const used = await categoryHasSensors(category.slug);
  if (used > 0) return { ok: false, reason: `${used} sensor(s) still use this category. Reassign them first.` };
  await removeEntity<Category>(COLLECTIONS.categories, id, actor, "category");
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Manufacturers                                                       */
/* ------------------------------------------------------------------ */

const manufacturers = () => db<Manufacturer>(COLLECTIONS.manufacturers);

export async function listManufacturers(options: { includeDraft?: boolean } = {}): Promise<Manufacturer[]> {
  const filter = options.includeDraft ? {} : { status: "published" as PublishStatus };
  return manufacturers().findMany(filter, { sort: { name: 1 } });
}

export async function getManufacturerBySlug(slug: string): Promise<Manufacturer | null> {
  return manufacturers().findOne({ slug });
}

export async function getManufacturerById(id: string): Promise<Manufacturer | null> {
  return manufacturers().findOne({ _id: id });
}

export async function createManufacturer(input: Record<string, unknown>, actor: string): Promise<Manufacturer> {
  return insertEntity<Manufacturer>(COLLECTIONS.manufacturers, input, actor, "manufacturer", String(input.name));
}

export async function updateManufacturer(
  id: string,
  input: Record<string, unknown>,
  actor: string,
): Promise<Manufacturer | null> {
  return updateEntity<Manufacturer>(COLLECTIONS.manufacturers, id, input, actor, "manufacturer");
}

export async function deleteManufacturer(id: string, actor: string): Promise<{ ok: boolean; reason?: string }> {
  const manufacturer = await getManufacturerById(id);
  if (!manufacturer) return { ok: false, reason: "Manufacturer not found" };
  const used = await db<import("@/lib/types").Sensor>(COLLECTIONS.sensors).count({
    manufacturerSlug: manufacturer.slug,
  });
  if (used > 0) return { ok: false, reason: `${used} sensor(s) reference this manufacturer.` };
  await removeEntity<Manufacturer>(COLLECTIONS.manufacturers, id, actor, "manufacturer");
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Boards                                                              */
/* ------------------------------------------------------------------ */

const boards = () => db<Board>(COLLECTIONS.boards);

export async function listBoards(options: { includeDraft?: boolean; kind?: string } = {}): Promise<Board[]> {
  const filter: Record<string, unknown> = options.includeDraft ? {} : { status: "published" };
  if (options.kind && options.kind !== "all") filter.kind = options.kind;
  return boards().findMany(filter, { sort: { popularity: -1, name: 1 } });
}

export async function getBoardBySlug(slug: string): Promise<Board | null> {
  return boards().findOne({ slug });
}

export async function getBoardById(id: string): Promise<Board | null> {
  return boards().findOne({ _id: id });
}

export async function createBoard(input: Record<string, unknown>, actor: string): Promise<Board> {
  return insertEntity<Board>(COLLECTIONS.boards, input, actor, "board", String(input.name));
}

export async function updateBoard(id: string, input: Record<string, unknown>, actor: string): Promise<Board | null> {
  return updateEntity<Board>(COLLECTIONS.boards, id, input, actor, "board");
}

export async function deleteBoard(id: string, actor: string): Promise<boolean> {
  return removeEntity<Board>(COLLECTIONS.boards, id, actor, "board");
}

/* ------------------------------------------------------------------ */
/* Communication modules                                               */
/* ------------------------------------------------------------------ */

const comms = () => db<CommunicationDevice>(COLLECTIONS.communication);

export async function listCommunicationDevices(
  options: { includeDraft?: boolean; category?: string } = {},
): Promise<CommunicationDevice[]> {
  const filter: Record<string, unknown> = options.includeDraft ? {} : { status: "published" };
  if (options.category && options.category !== "all") filter.category = options.category;
  return comms().findMany(filter, { sort: { popularity: -1, name: 1 } });
}

export async function getCommunicationBySlug(slug: string): Promise<CommunicationDevice | null> {
  return comms().findOne({ slug });
}

export async function getCommunicationById(id: string): Promise<CommunicationDevice | null> {
  return comms().findOne({ _id: id });
}

export async function createCommunication(
  input: Record<string, unknown>,
  actor: string,
): Promise<CommunicationDevice> {
  return insertEntity<CommunicationDevice>(COLLECTIONS.communication, input, actor, "communication", String(input.name));
}

export async function updateCommunication(
  id: string,
  input: Record<string, unknown>,
  actor: string,
): Promise<CommunicationDevice | null> {
  return updateEntity<CommunicationDevice>(COLLECTIONS.communication, id, input, actor, "communication");
}

export async function deleteCommunication(id: string, actor: string): Promise<boolean> {
  return removeEntity<CommunicationDevice>(COLLECTIONS.communication, id, actor, "communication");
}
