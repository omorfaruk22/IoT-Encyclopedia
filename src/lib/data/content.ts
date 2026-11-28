import { COLLECTIONS, newId, nowIso } from "@/lib/db";
import type { GlossaryTerm, Project, PublishStatus, Tutorial } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { db, logActivity } from "./base";

async function uniqueSlug(collectionName: string, base: string, ignoreId?: string): Promise<string> {
  const col = db<Project | Tutorial | GlossaryTerm>(collectionName as never);
  const root = slugify(base) || newId().slice(-6);
  let candidate = root;
  let counter = 2;
  for (;;) {
    const existing = await col.findOne({ slug: candidate }, { projection: { _id: 1 } });
    if (!existing || existing._id === ignoreId) return candidate;
    candidate = `${root}-${counter++}`;
  }
}

async function createContent<T extends Project | Tutorial | GlossaryTerm>(
  collectionName: string,
  input: Record<string, unknown>,
  actor: string,
  entity: string,
  slugSource: string,
): Promise<T> {
  const col = db<T>(collectionName as never);
  const now = nowIso();
  const doc = {
    ...input,
    slug: await uniqueSlug(collectionName, (input.slug as string) || slugSource),
    _id: newId(),
    createdAt: now,
    updatedAt: now,
  } as unknown as T;
  await col.insertOne(doc);
  await logActivity({ actor, action: "create", entity, entityId: doc._id });
  return doc;
}

async function updateContent<T extends Project | Tutorial | GlossaryTerm>(
  collectionName: string,
  id: string,
  input: Record<string, unknown>,
  actor: string,
  entity: string,
): Promise<T | null> {
  const col = db<T>(collectionName as never);
  const existing = await col.findOne({ _id: id });
  if (!existing) return null;
  const slug =
    input.slug && input.slug !== existing.slug
      ? await uniqueSlug(collectionName, input.slug as string, id)
      : existing.slug;
  await col.updateOne({ _id: id }, { ...(input as Partial<T>), slug, updatedAt: nowIso() });
  await logActivity({ actor, action: "update", entity, entityId: id });
  return col.findOne({ _id: id });
}

async function deleteContent<T extends Project | Tutorial | GlossaryTerm>(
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

/* ---------------------------- projects ---------------------------- */

const projects = () => db<Project>(COLLECTIONS.projects);

export async function listProjects(options: { includeDraft?: boolean; difficulty?: string; limit?: number } = {}) {
  const filter: Record<string, unknown> = options.includeDraft ? {} : { status: "published" as PublishStatus };
  if (options.difficulty && options.difficulty !== "all") filter.difficulty = options.difficulty;
  return projects().findMany(filter, { sort: { featured: -1, popularity: -1, createdAt: -1 }, limit: options.limit });
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  return projects().findOne({ slug });
}

export async function getProjectById(id: string): Promise<Project | null> {
  return projects().findOne({ _id: id });
}

export async function createProject(input: Record<string, unknown>, actor: string): Promise<Project> {
  return createContent<Project>(COLLECTIONS.projects, input, actor, "project", String(input.title));
}

export async function updateProject(id: string, input: Record<string, unknown>, actor: string): Promise<Project | null> {
  return updateContent<Project>(COLLECTIONS.projects, id, input, actor, "project");
}

export async function deleteProject(id: string, actor: string): Promise<boolean> {
  return deleteContent<Project>(COLLECTIONS.projects, id, actor, "project");
}

/* ---------------------------- tutorials ---------------------------- */

const tutorials = () => db<Tutorial>(COLLECTIONS.tutorials);

export async function listTutorials(options: { includeDraft?: boolean; level?: string; limit?: number } = {}) {
  const filter: Record<string, unknown> = options.includeDraft ? {} : { status: "published" as PublishStatus };
  if (options.level && options.level !== "all") filter.level = options.level;
  return tutorials().findMany(filter, { sort: { featured: -1, popularity: -1, createdAt: -1 }, limit: options.limit });
}

export async function countTutorials(includeDraft = false): Promise<number> {
  return tutorials().count(includeDraft ? {} : { status: "published" });
}

export async function getTutorialBySlug(slug: string): Promise<Tutorial | null> {
  return tutorials().findOne({ slug });
}

export async function getTutorialById(id: string): Promise<Tutorial | null> {
  return tutorials().findOne({ _id: id });
}

export async function createTutorial(input: Record<string, unknown>, actor: string): Promise<Tutorial> {
  return createContent<Tutorial>(COLLECTIONS.tutorials, input, actor, "tutorial", String(input.title));
}

export async function updateTutorial(id: string, input: Record<string, unknown>, actor: string): Promise<Tutorial | null> {
  return updateContent<Tutorial>(COLLECTIONS.tutorials, id, input, actor, "tutorial");
}

export async function deleteTutorial(id: string, actor: string): Promise<boolean> {
  return deleteContent<Tutorial>(COLLECTIONS.tutorials, id, actor, "tutorial");
}

/* ---------------------------- glossary ---------------------------- */

const glossary = () => db<GlossaryTerm>(COLLECTIONS.glossary);

export async function listGlossary(options: { includeDraft?: boolean; category?: string } = {}) {
  const filter: Record<string, unknown> = options.includeDraft ? {} : { status: "published" as PublishStatus };
  if (options.category && options.category !== "all") filter.category = options.category;
  return glossary().findMany(filter, { sort: { term: 1 } });
}

export async function getGlossaryTermBySlug(slug: string): Promise<GlossaryTerm | null> {
  return glossary().findOne({ slug });
}

export async function getGlossaryTermById(id: string): Promise<GlossaryTerm | null> {
  return glossary().findOne({ _id: id });
}

export async function createGlossaryTerm(input: Record<string, unknown>, actor: string): Promise<GlossaryTerm> {
  return createContent<GlossaryTerm>(COLLECTIONS.glossary, input, actor, "glossary", String(input.term));
}

export async function updateGlossaryTerm(
  id: string,
  input: Record<string, unknown>,
  actor: string,
): Promise<GlossaryTerm | null> {
  return updateContent<GlossaryTerm>(COLLECTIONS.glossary, id, input, actor, "glossary");
}

export async function deleteGlossaryTerm(id: string, actor: string): Promise<boolean> {
  return deleteContent<GlossaryTerm>(COLLECTIONS.glossary, id, actor, "glossary");
}
