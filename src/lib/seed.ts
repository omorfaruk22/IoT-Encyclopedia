import { COLLECTIONS, ensureIndexes, getDb, newId, nowIso, storageMode } from "@/lib/db";
import type {
  Board,
  Category,
  CommunicationDevice,
  GlossaryTerm,
  Manufacturer,
  PriceRecord,
  Project,
  Sensor,
  Tutorial,
  User,
} from "@/lib/types";
import {
  BOARD_SEEDS,
  CATEGORY_SEEDS,
  COMMUNICATION_SEEDS,
  GLOSSARY_SEEDS,
  MANUFACTURER_SEEDS,
  PROJECT_SEEDS,
  SENSOR_SEEDS,
  TUTORIAL_SEEDS,
} from "@/content";
import { DEFAULT_SETTINGS, getSettings, findUserByEmail } from "@/lib/data/admin";
import { hashPassword } from "@/lib/auth/password";
import { db } from "@/lib/data/base";
import { createHash } from "node:crypto";

interface SeedReport {
  mode: string;
  created: Record<string, number>;
  updated: Record<string, number>;
  skipped: string[];
  warnings: string[];
}

async function upsertBySlug<T extends { slug: string }>(
  collectionName: string,
  rows: T[],
  report: SeedReport,
  label: string,
  transform?: (row: T) => Record<string, unknown>,
) {
  const col = db<Record<string, unknown> & { _id: string; slug: string; createdAt: string; updatedAt: string }>(
    collectionName as never,
  );
  report.created[label] = 0;
  report.updated[label] = 0;
  for (const row of rows) {
    const payload = transform ? transform(row) : (row as unknown as Record<string, unknown>);
    const existing = await col.findOne({ slug: row.slug }, { projection: { _id: 1 } });
    const now = nowIso();
    if (existing) {
      await col.updateOne({ _id: existing._id }, { ...payload, updatedAt: now } as never);
      report.updated[label] += 1;
    } else {
      await col.insertOne({ ...payload, slug: row.slug, _id: newId(), createdAt: now, updatedAt: now } as never);
      report.created[label] += 1;
    }
  }
}

/**
 * Inserts catalogue records that exist in the repository but not in the database.
 *
 * Deliberately insert-only: an existing slug is never touched, so editor changes
 * survive a content sync. Enabled with AUTO_SYNC_CONTENT=true, which is how new
 * seed batches reach an already-populated production database on deploy.
 */
export async function syncMissingContent(): Promise<{
  inserted: Record<string, number>;
  present: Record<string, number>;
}> {
  const inserted: Record<string, number> = {};
  const present: Record<string, number> = {};
  const groups: { name: string; label: string; rows: { slug: string }[] }[] = [
    { name: COLLECTIONS.manufacturers, label: "manufacturers", rows: MANUFACTURER_SEEDS },
    { name: COLLECTIONS.categories, label: "categories", rows: CATEGORY_SEEDS },
    { name: COLLECTIONS.sensors, label: "sensors", rows: SENSOR_SEEDS },
    { name: COLLECTIONS.boards, label: "boards", rows: BOARD_SEEDS },
    { name: COLLECTIONS.communication, label: "communication", rows: COMMUNICATION_SEEDS },
    { name: COLLECTIONS.projects, label: "projects", rows: PROJECT_SEEDS },
    { name: COLLECTIONS.tutorials, label: "tutorials", rows: TUTORIAL_SEEDS },
    { name: COLLECTIONS.glossary, label: "glossary", rows: GLOSSARY_SEEDS },
  ];

  for (const group of groups) {
    const col = db<Record<string, unknown> & { _id: string; slug: string; createdAt: string; updatedAt: string }>(
      group.name as never,
    );
    const existing = await col.findMany({}, { limit: 10_000 });
    const slugs = new Set(existing.map((row) => row.slug));
    inserted[group.label] = 0;
    present[group.label] = slugs.size;
    for (const row of group.rows) {
      if (slugs.has(row.slug)) continue;
      const now = nowIso();
      await col.insertOne({
        ...(row as unknown as Record<string, unknown>),
        // only sensors carry an editorial fingerprint; the refresh pass uses it to spot admin edits
        ...(group.name === COLLECTIONS.sensors
          ? { seedFingerprint: editorialFingerprint(row as unknown as Record<string, unknown>) }
          : {}),
        _id: newId(),
        createdAt: now,
        updatedAt: now,
      } as never);
      slugs.add(row.slug);
      inserted[group.label] += 1;
    }
  }

  return { inserted, present };
}

/**
 * Editorial fields of a sensor record. These are the fields a content refresh may overwrite;
 * prices, images, status, verification and popularity are deliberately excluded, because an
 * editor owns them once the record is live.
 */
const SENSOR_EDITORIAL_FIELDS = [
  "name",
  "model",
  "description",
  "longDescription",
  "measures",
  "workingPrinciple",
  "internalTechnology",
  "specs",
  "specificationTable",
  "pinConfiguration",
  "pinoutNotes",
  "wiringNotes",
  "connectionTutorial",
  "codeExamples",
  "advantages",
  "limitations",
  "calibration",
  "commonProblems",
  "useCases",
  "applications",
  "tags",
  "alternatives",
  "relatedSensors",
  "faqs",
  "safetyNotice",
  "sources",
] as const;

function editorialFingerprint(record: Record<string, unknown>): string {
  const subset: Record<string, unknown> = {};
  for (const field of SENSOR_EDITORIAL_FIELDS) subset[field] = record[field] ?? null;
  return createHash("sha1").update(JSON.stringify(subset)).digest("hex");
}

/**
 * A price block may be refreshed only while it is still an unverified estimate. The moment an
 * editor records a verified seller price the record owns its pricing and this returns false.
 */
function pricingIsSeeded(pricing: unknown): boolean {
  if (!pricing || typeof pricing !== "object") return false;
  const value = pricing as { bdt?: { verification?: string }; usd?: { verification?: string } };
  return value.bdt?.verification === "estimated" && value.usd?.verification === "estimated";
}

/**
 * Refreshes editorial content of seeded sensor records from the repository.
 *
 * The rules are deliberately simple and testable:
 *  1. A record an editor saved in the admin console carries `editedInAdmin: true` and is never
 *     touched again.
 *  2. Otherwise the seeded editorial fields are rewritten, and the seed's `seedFingerprint` is
 *     stored, so the next run is a no-op until the repository copy changes.
 *  3. A price block is only rewritten while both currencies are still `estimated`. Once either
 *     one is verified, the record owns its pricing.
 */
export async function refreshSeedContent(): Promise<{
  updated: number;
  filled: number;
  upToDate: number;
  skippedEdited: number;
}> {
  const col = db<Record<string, unknown> & { _id: string; slug: string; createdAt: string; updatedAt: string }>(
    COLLECTIONS.sensors as never,
  );
  const existing = await col.findMany({}, { limit: 10_000 });
  const bySlug = new Map(existing.map((row) => [row.slug, row]));

  let updated = 0;
  let filled = 0;
  let upToDate = 0;
  let skippedEdited = 0;

  for (const seed of SENSOR_SEEDS) {
    const doc = bySlug.get(seed.slug);
    if (!doc) continue; // a missing record is the insert pass's job

    // An editor saved this one in the admin console: it owns its content now.
    if (doc.editedInAdmin === true) {
      skippedEdited += 1;
      continue;
    }

    const seedRecord = seed as unknown as Record<string, unknown>;
    const seedFingerprint = editorialFingerprint(seedRecord);
    const storedFingerprint = typeof doc.seedFingerprint === "string" ? doc.seedFingerprint : null;

    if (storedFingerprint === seedFingerprint) {
      upToDate += 1;
      continue;
    }

    const patch: Record<string, unknown> = { updatedAt: nowIso(), seedFingerprint };
    for (const field of SENSOR_EDITORIAL_FIELDS) patch[field] = seedRecord[field];
    // Estimated price baselines follow the repository; a verified price does not.
    if (pricingIsSeeded(doc.pricing)) patch.pricing = seedRecord.pricing;

    await col.updateOne({ slug: seed.slug } as never, patch as never);
    if (storedFingerprint) updated += 1;
    else filled += 1;
  }

  return { updated, filled, upToDate, skippedEdited };
}

export async function seedDatabase(options: { reset?: boolean; overwriteSettings?: boolean } = {}): Promise<SeedReport> {
  const adapter = getDb();
  const mode = storageMode();
  const report: SeedReport = { mode: mode.label, created: {}, updated: {}, skipped: [], warnings: [] };

  if (options.reset && adapter.mode === "file") {
    for (const name of [COLLECTIONS.sensors, COLLECTIONS.categories, COLLECTIONS.manufacturers, COLLECTIONS.boards, COLLECTIONS.communication, COLLECTIONS.projects, COLLECTIONS.tutorials, COLLECTIONS.glossary, COLLECTIONS.priceHistory]) {
      await db(name).deleteMany();
    }
    report.skipped.push("reset: seeded content collections cleared");
  }

  await ensureIndexes();

  const manufacturerSlugs = new Set(MANUFACTURER_SEEDS.map((m) => m.slug));
  const categorySlugs = new Set(CATEGORY_SEEDS.map((c) => c.slug));

  report.warnings.push(
    ...SENSOR_SEEDS.filter((s) => !categorySlugs.has(s.categorySlug)).map((s) => `Sensor ${s.slug}: unknown category ${s.categorySlug}`),
    ...SENSOR_SEEDS.filter((s) => !manufacturerSlugs.has(s.manufacturerSlug)).map((s) => `Sensor ${s.slug}: unknown manufacturer ${s.manufacturerSlug}`),
  );

  await upsertBySlug(COLLECTIONS.manufacturers, MANUFACTURER_SEEDS, report, "manufacturers");
  await upsertBySlug(COLLECTIONS.categories, CATEGORY_SEEDS, report, "categories");
  await upsertBySlug(COLLECTIONS.sensors, SENSOR_SEEDS as unknown as Sensor[], report, "sensors", (row) => ({
    ...row,
    specs: { ...row.specs, priceBdtAvg: row.pricing?.bdt?.avg ?? null },
    views: 0,
  }));
  await upsertBySlug(COLLECTIONS.boards, BOARD_SEEDS, report, "boards");
  await upsertBySlug(COLLECTIONS.communication, COMMUNICATION_SEEDS, report, "communication");
  await upsertBySlug(COLLECTIONS.projects, PROJECT_SEEDS, report, "projects");
  await upsertBySlug(COLLECTIONS.tutorials, TUTORIAL_SEEDS, report, "tutorials");
  await upsertBySlug(COLLECTIONS.glossary, GLOSSARY_SEEDS, report, "glossary");

  // initial price history points (marked "estimated" — never presented as verified)
  const sensors = await db<Sensor>(COLLECTIONS.sensors).findMany({});
  const priceCol = db<PriceRecord>(COLLECTIONS.priceHistory);
  let priceCount = 0;
  for (const sensor of sensors) {
    const existing = await priceCol.count({ sensorId: sensor._id });
    if (existing > 0) continue;
    for (const currency of ["BDT", "USD"] as const) {
      const info = currency === "BDT" ? sensor.pricing?.bdt : sensor.pricing?.usd;
      if (!info?.avg) continue;
      await priceCol.insertOne({
        _id: newId(),
        sensorId: sensor._id,
        sensorSlug: sensor.slug,
        sensorName: sensor.name,
        currency,
        min: info.min,
        max: info.max,
        avg: info.avg,
        source: info.source,
        url: info.url,
        capturedAt: info.updatedAt,
        note: info.note,
        verification: info.verification,
        recordedBy: "seed",
        createdAt: info.updatedAt,
        updatedAt: info.updatedAt,
      });
      priceCount += 1;
    }
  }

  // settings singleton
  const existingSettings = await db(COLLECTIONS.settings).findOne({ key: "site" });
  if (!existingSettings || options.overwriteSettings) {
    await getSettings();
    await db(COLLECTIONS.settings).updateOne({ key: "site" }, {
      ...DEFAULT_SETTINGS,
      updatedAt: nowIso(),
      updatedBy: "seed",
    } as never);
  }

  // bootstrap admin
  const email = (process.env.ADMIN_EMAIL ?? "admin@iotencyclopedia.dev").toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "Admin1234!";
  const existingAdmin = await findUserByEmail(email);
  if (!existingAdmin) {
    const now = nowIso();
    const admin: User = {
      _id: newId(),
      name: process.env.ADMIN_NAME ?? "Site Administrator",
      email,
      passwordHash: await hashPassword(password),
      role: "admin",
      active: true,
      passwordChangedAt: now,
      createdAt: now,
      updatedAt: now,
      createdBy: "seed",
    };
    await db<User>(COLLECTIONS.users).insertOne(admin);
    report.created.admins = 1;
    report.warnings.push(
      password === "Admin1234!"
        ? `Admin created with the DEVELOPMENT default password for ${email}. Change it immediately in /admin/users.`
        : `Admin ${email} created.`,
    );
  } else {
    report.skipped.push(`admin ${email} already exists`);
  }

  report.created.priceHistory = priceCount;
  await getDb().close();
  return report;
}

export function printReport(report: SeedReport) {
  console.log(`\nStorage: ${report.mode}`);
  console.table({ ...report.created, ...Object.fromEntries(Object.entries(report.updated).map(([k, v]) => [`${k} (updated)`, v])) });
  if (report.warnings.length) {
    console.log("\nWarnings:");
    report.warnings.forEach((w) => console.log(` - ${w}`));
  }
  if (report.skipped.length) {
    console.log("\nSkipped:");
    report.skipped.forEach((s) => console.log(` - ${s}`));
  }
}
