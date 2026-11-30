import { COLLECTIONS } from "@/lib/db";
import type { SensorInput } from "@/lib/validation/schemas";
import type { Paginated, Sensor } from "@/lib/types";
import { db, escapeRegex, logActivity, paginate, publishedFilter } from "./base";
import { slugify, toNumber } from "@/lib/utils";
import { newId, nowIso } from "@/lib/db";
import { getManufacturerBySlug } from "./catalog";

const sensors = () => db<Sensor>(COLLECTIONS.sensors);

export type SensorSort = "popular" | "newest" | "price-asc" | "price-desc" | "name" | "az";

export interface SensorQuery {
  q?: string;
  category?: string[];
  manufacturer?: string[];
  protocol?: string[];
  outputType?: string[];
  voltage?: string;
  priceMin?: number | null;
  priceMax?: number | null;
  tags?: string[];
  verification?: string;
  status?: string;
  featured?: boolean;
  sort?: SensorSort;
  page?: number;
  pageSize?: number;
}

const SORTS: Record<SensorSort, Record<string, 1 | -1>> = {
  popular: { popularity: -1, name: 1 },
  newest: { createdAt: -1 },
  "price-asc": { "pricing.bdt.avg": 1, name: 1 },
  "price-desc": { "pricing.bdt.avg": -1, name: 1 },
  name: { name: 1 },
  az: { name: 1 },
};

export function buildSensorFilter(query: SensorQuery, includeUnpublished = false): Record<string, unknown> {
  const filter: Record<string, unknown> = {};
  if (!includeUnpublished) filter.status = "published";
  else if (query.status && query.status !== "all") filter.status = query.status;

  if (query.q && query.q.trim()) {
    const rx = { $regex: escapeRegex(query.q.trim()), $options: "i" };
    filter.$or = [
      { name: rx },
      { model: rx },
      { manufacturerName: rx },
      { description: rx },
      { tags: rx },
      { "specs.range": rx },
      { "specs.protocol": rx },
    ];
  }
  if (query.category?.length) filter.categorySlug = { $in: query.category };
  if (query.manufacturer?.length) filter.manufacturerSlug = { $in: query.manufacturer };
  if (query.protocol?.length) filter["specs.protocol"] = { $in: query.protocol };
  if (query.outputType?.length) filter["specs.outputType"] = { $in: query.outputType };
  if (query.tags?.length) filter.tags = { $in: query.tags };
  if (query.verification && query.verification !== "all") filter.verification = query.verification;
  if (query.featured) filter.featured = true;

  if (query.voltage) {
    const ranges: Record<string, Record<string, number>> = {
      "3.3": { $lte: 3.6, $gte: 2.7 },
      "5": { $lte: 5.5, $gte: 4.5 },
      "12": { $gte: 9 },
      "3.3-5": { $gte: 3, $lte: 5.5 },
    };
    if (ranges[query.voltage]) filter["specs.voltageMin"] = ranges[query.voltage];
  }

  const price: Record<string, number> = {};
  if (typeof query.priceMin === "number" && !Number.isNaN(query.priceMin)) price.$gte = query.priceMin;
  if (typeof query.priceMax === "number" && !Number.isNaN(query.priceMax)) price.$lte = query.priceMax;
  if (Object.keys(price).length) filter["pricing.bdt.avg"] = price;

  return filter;
}

export async function listSensors(query: SensorQuery = {}, includeUnpublished = false): Promise<Paginated<Sensor>> {
  const filter = buildSensorFilter(query, includeUnpublished);
  const sort = SORTS[query.sort ?? "popular"] ?? SORTS.popular;
  return paginate<Sensor>(
    (skip, limit) => sensors().findMany(filter, { sort, skip, limit }),
    () => sensors().count(filter),
    query.page ?? 1,
    query.pageSize ?? 12,
  );
}

export async function getSensorBySlug(slug: string): Promise<Sensor | null> {
  return sensors().findOne({ slug });
}

export async function getSensorById(id: string): Promise<Sensor | null> {
  return sensors().findOne({ _id: id });
}

export async function getSensorsBySlugs(slugs: string[]): Promise<Sensor[]> {
  if (!slugs.length) return [];
  const rows = await sensors().findMany({ slug: { $in: slugs } });
  // preserve requested order
  return slugs.map((slug) => rows.find((row) => row.slug === slug)).filter((row): row is Sensor => Boolean(row));
}

export async function getRelatedSensors(sensor: Sensor, limit = 4): Promise<Sensor[]> {
  if (sensor.relatedSensors.length) {
    const explicit = await getSensorsBySlugs(sensor.relatedSensors.slice(0, limit));
    if (explicit.length >= limit) return explicit;
  }
  const rows = await sensors().findMany(
    { status: "published", categorySlug: sensor.categorySlug, slug: { $ne: sensor.slug } },
    { sort: { popularity: -1 }, limit },
  );
  return rows;
}

export async function incrementViews(slug: string): Promise<void> {
  const sensor = await sensors().findOne({ slug }, { projection: { views: 1, popularity: 1 } });
  if (!sensor) return;
  await sensors().updateOne(
    { slug },
    { views: (sensor.views ?? 0) + 1, popularity: (sensor.popularity ?? 0) + 1, updatedAt: nowIso() },
  );
}

async function uniqueSlug(base: string, ignoreId?: string): Promise<string> {
  const root = slugify(base) || `sensor-${newId().slice(-6)}`;
  let candidate = root;
  let counter = 2;
  for (;;) {
    const existing = await sensors().findOne({ slug: candidate }, { projection: { _id: 1 } });
    if (!existing || existing._id === ignoreId) return candidate;
    candidate = `${root}-${counter++}`;
    if (counter > 100) return `${root}-${newId().slice(-6)}`;
  }
}

function numericVoltage(voltage: string): { min: number | null; max: number | null } {
  const matches = voltage.match(/(\d+(?:\.\d+)?)/g);
  if (!matches?.length) return { min: null, max: null };
  const values = matches.map(Number);
  return { min: Math.min(...values), max: Math.max(...values) };
}

const EMPTY_PRICING = () => {
  const updatedAt = nowIso();
  const base = (currency: "BDT" | "USD") => ({
    min: null,
    max: null,
    avg: null,
    currency,
    updatedAt,
    source: "Not recorded",
    sellers: [],
    verification: "unverified" as const,
  });
  return { bdt: base("BDT"), usd: base("USD") };
};

function inputFromExisting(sensor: Sensor): SensorInput {
  const { _id, createdAt, updatedAt, createdBy, updatedBy, views, ...rest } = sensor;
  void _id; void createdAt; void updatedAt; void createdBy; void updatedBy; void views;
  return {
    ...rest,
    specs: { ...sensor.specs, protocol: sensor.specs.protocol ?? [], outputType: sensor.specs.outputType ?? [] },
    pricing: sensor.pricing,
    seo: sensor.seo,
  } as unknown as SensorInput;
}

function normalize(input: SensorInput, existing?: Sensor | null) {
  const now = nowIso();
  const specs = { ...(input.specs ?? {}) } as SensorInput["specs"];
  const tags = input.tags ?? [];
  const description = input.description ?? "";
  const pricingInput = input.pricing ?? existing?.pricing ?? EMPTY_PRICING();
  const { min: voltageMin, max: voltageMax } = numericVoltage(specs.voltage ?? "");
  const manufacturer = input.manufacturerName?.trim() || undefined;
  const pricing = {
    bdt: { ...pricingInput.bdt, currency: "BDT" as const },
    usd: { ...pricingInput.usd, currency: "USD" as const },
  };
  const seo = {
    title: input.seo?.title || `${input.name} (${input.model}) — Specs, Pinout, Code & Price`,
    description: input.seo?.description || `${description.slice(0, 150)}${description.length > 150 ? "…" : ""}`,
    keywords: input.seo?.keywords?.length
      ? input.seo.keywords
      : [input.name, input.model, input.categorySlug, ...tags].slice(0, 10),
  };

  return {
    payload: {
      ...input,
      measures: input.measures ?? [],
      specificationTable: input.specificationTable ?? [],
      pinConfiguration: input.pinConfiguration ?? [],
      compatibleBoards: input.compatibleBoards ?? [],
      codeExamples: input.codeExamples ?? [],
      advantages: input.advantages ?? [],
      limitations: input.limitations ?? [],
      commonProblems: input.commonProblems ?? [],
      useCases: input.useCases ?? { realWorld: [], industrial: [], homeAutomation: [], agriculture: [], iotProjects: [] },
      applications: input.applications ?? [],
      alternatives: input.alternatives ?? [],
      relatedSensors: input.relatedSensors ?? [],
      tags,
      images: input.images ?? [],
      faqs: input.faqs ?? [],
      sources: input.sources ?? [],
      slug: input.slug || existing?.slug || slugify(`${input.name} ${input.model}`),
      manufacturerName: manufacturer ?? existing?.manufacturerName,
      pricing,
      seo,
      specs: { ...specs, voltageMin, voltageMax },
      updatedAt: now,
    } as unknown as Partial<Sensor>,
    seo,
    now,
  };
}

export async function createSensor(input: SensorInput, actor: string): Promise<Sensor> {
  const { payload, now } = normalize(input);
  const manufacturerInfo = payload.manufacturerSlug
    ? await getManufacturerBySlug(payload.manufacturerSlug)
    : null;
  const slug = await uniqueSlug(payload.slug as string);
  const doc: Sensor = {
    _id: newId(),
    ...(payload as Omit<Sensor, "_id" | "createdAt" | "updatedAt">),
    slug,
    manufacturerName: payload.manufacturerName ?? manufacturerInfo?.name,
    views: 0,
    popularity: (payload as Partial<Sensor>).popularity ?? 0,
    featured: input.featured ?? false,
    createdAt: now,
    updatedAt: now,
    createdBy: actor,
    updatedBy: actor,
  } as Sensor;
  await sensors().insertOne(doc);
  await logActivity({ actor, action: "create", entity: "sensor", entityId: doc._id, detail: doc.name });
  return doc;
}

export async function updateSensor(id: string, input: Partial<SensorInput>, actor: string): Promise<Sensor | null> {
  const existing = await getSensorById(id);
  if (!existing) return null;
  const base = inputFromExisting(existing);
  const merged: SensorInput = {
    ...base,
    ...input,
    specs: { ...base.specs, ...(input.specs ?? {}) },
    pricing: {
      bdt: { ...base.pricing.bdt, ...(input.pricing?.bdt ?? {}) },
      usd: { ...base.pricing.usd, ...(input.pricing?.usd ?? {}) },
    },
    seo: { ...base.seo, ...(input.seo ?? {}) },
    useCases: { ...base.useCases, ...(input.useCases ?? {}) },
  } as SensorInput;
  const { payload, now } = normalize(merged, existing);
  const slug =
    payload.slug && payload.slug !== existing.slug ? await uniqueSlug(payload.slug as string, id) : existing.slug;
  const next: Partial<Sensor> & { editedInAdmin?: boolean } = {
    ...(payload as Partial<Sensor>),
    slug,
    // Marks the record as editor-owned, so a repository content refresh stops touching it.
    editedInAdmin: true,
    updatedAt: now,
    updatedBy: actor,
  };
  await sensors().updateOne({ _id: id }, next);
  await logActivity({ actor, action: "update", entity: "sensor", entityId: id, detail: existing.name });
  return getSensorById(id);
}

export async function deleteSensor(id: string, actor: string): Promise<boolean> {
  const existing = await getSensorById(id);
  if (!existing) return false;
  await sensors().deleteOne({ _id: id });
  await logActivity({ actor, action: "delete", entity: "sensor", entityId: id, detail: existing.name });
  return true;
}

export async function setSensorStatus(id: string, status: Sensor["status"], actor: string): Promise<boolean> {
  const result = await sensors().updateOne({ _id: id }, { status, updatedAt: nowIso(), updatedBy: actor });
  if (result.matched) {
    await logActivity({ actor, action: `status:${status}`, entity: "sensor", entityId: id });
  }
  return result.matched > 0;
}

export interface SensorFacets {
  categories: { slug: string; name: string; count: number }[];
  manufacturers: { slug: string; name: string; count: number }[];
  protocols: { value: string; count: number }[];
  outputTypes: { value: string; count: number }[];
  verifications: { value: string; count: number }[];
  price: { min: number; max: number };
  total: number;
}

export async function getSensorFacets(includeUnpublished = false): Promise<SensorFacets> {
  const rows = await sensors().findMany(includeUnpublished ? {} : { status: "published" }, {
    projection: {
      categorySlug: 1,
      manufacturerSlug: 1,
      manufacturerName: 1,
      "specs.protocol": 1,
      "specs.outputType": 1,
      verification: 1,
      "pricing.bdt.avg": 1,
    } as Record<string, 0 | 1>,
  });

  const bump = (map: Map<string, number>, key: string) => map.set(key, (map.get(key) ?? 0) + 1);
  const categoryMap = new Map<string, number>();
  const manufacturerMap = new Map<string, number>();
  const manufacturerNames = new Map<string, string>();
  const protocolMap = new Map<string, number>();
  const outputMap = new Map<string, number>();
  const verificationMap = new Map<string, number>();
  let min = Number.POSITIVE_INFINITY;
  let max = 0;

  for (const row of rows) {
    bump(categoryMap, row.categorySlug);
    bump(manufacturerMap, row.manufacturerSlug);
    manufacturerNames.set(row.manufacturerSlug, row.manufacturerName ?? row.manufacturerSlug);
    (row.specs?.protocol ?? []).forEach((value) => bump(protocolMap, value));
    (row.specs?.outputType ?? []).forEach((value) => bump(outputMap, value));
    bump(verificationMap, row.verification ?? "unverified");
    const price = row.pricing?.bdt?.avg;
    if (typeof price === "number" && price > 0) {
      min = Math.min(min, price);
      max = Math.max(max, price);
    }
  }

  return {
    categories: Array.from(categoryMap, ([slug, count]) => ({ slug, name: slug, count })).sort((a, b) => b.count - a.count),
    manufacturers: Array.from(manufacturerMap, ([slug, count]) => ({
      slug,
      name: manufacturerNames.get(slug) ?? slug,
      count,
    })).sort((a, b) => b.count - a.count),
    protocols: Array.from(protocolMap, ([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count),
    outputTypes: Array.from(outputMap, ([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count),
    verifications: Array.from(verificationMap, ([value, count]) => ({ value, count })),
    price: { min: Number.isFinite(min) ? min : 0, max: max || 0 },
    total: rows.length,
  };
}

export async function suggestSensors(term: string, limit = 6): Promise<Sensor[]> {
  if (!term.trim()) return [];
  const rx = { $regex: escapeRegex(term.trim()), $options: "i" };
  return sensors().findMany(
    { status: "published", $or: [{ name: rx }, { model: rx }, { tags: rx }] },
    { sort: { popularity: -1 }, limit },
  );
}

export async function countSensors(includeUnpublished = false): Promise<number> {
  return sensors().count(includeUnpublished ? {} : { status: "published" });
}

export async function getFeaturedSensors(limit = 8): Promise<Sensor[]> {
  const featured = await sensors().findMany(publishedFilter({ featured: true }), {
    sort: { popularity: -1 },
    limit,
  });
  if (featured.length >= limit) return featured;
  const fallback = await sensors().findMany(publishedFilter(), { sort: { popularity: -1 }, limit });
  const merged = [...featured];
  for (const sensor of fallback) {
    if (merged.length >= limit) break;
    if (!merged.some((item) => item._id === sensor._id)) merged.push(sensor);
  }
  return merged;
}

export async function getNewestSensors(limit = 6): Promise<Sensor[]> {
  return sensors().findMany(publishedFilter(), { sort: { createdAt: -1 }, limit });
}

export async function getTrendingSensors(limit = 6): Promise<Sensor[]> {
  return sensors().findMany(publishedFilter(), { sort: { popularity: -1 }, limit });
}

export async function getCategorySensorCounts(): Promise<Record<string, number>> {
  const rows = await sensors().findMany(publishedFilter(), { projection: { categorySlug: 1 } as Record<string, 0 | 1> });
  return rows.reduce<Record<string, number>>((acc, row) => {
    acc[row.categorySlug] = (acc[row.categorySlug] ?? 0) + 1;
    return acc;
  }, {});
}

export function parseSensorQuery(params: Record<string, string | string[] | undefined>): SensorQuery {
  const single = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  const list = (value: string | string[] | undefined) => {
    if (!value) return [];
    if (Array.isArray(value)) return value.flatMap((item) => item.split(","));
    return value.split(",").map((s) => s.trim()).filter(Boolean);
  };
  const sort = (single(params.sort) ?? "popular") as SensorSort;
  const page = Number(single(params.page) ?? 1);
  return {
    q: single(params.q)?.trim() || undefined,
    category: list(params.category),
    manufacturer: list(params.manufacturer),
    protocol: list(params.protocol),
    outputType: list(params.outputType),
    voltage: single(params.voltage) || undefined,
    priceMin: toNumber(single(params.priceMin)),
    priceMax: toNumber(single(params.priceMax)),
    tags: list(params.tag),
    verification: single(params.verification) || undefined,
    sort: sort in SORTS ? sort : "popular",
    page: Number.isFinite(page) && page > 0 ? page : 1,
    pageSize: 12,
  };
}
