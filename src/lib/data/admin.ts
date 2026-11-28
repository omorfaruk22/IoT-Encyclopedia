import { COLLECTIONS, newId, nowIso } from "@/lib/db";
import type {
  ActivityLog,
  AutomationSource,
  CollectionRun,
  ContactMessage,
  CollectionSubmission,
  MediaItem,
  NewsletterSubscriber,
  PriceRecord,
  PublicUser,
  Sensor,
  SiteSettings,
  User,
} from "@/lib/types";
import { hashPassword } from "@/lib/auth/password";
import { db, logActivity, timestamps } from "./base";
import { slugify } from "@/lib/utils";
import { getSensorById } from "./sensors";

/* ------------------------------ users ------------------------------ */

const users = () => db<User>(COLLECTIONS.users);

export function toPublicUser(user: User): PublicUser {
  const { passwordHash: _ignored, ...rest } = user;
  return rest;
}

export async function listUsers(): Promise<PublicUser[]> {
  const rows = await users().findMany({}, { sort: { createdAt: 1 } });
  return rows.map(toPublicUser);
}

export async function findUserByEmail(email: string): Promise<User | null> {
  return users().findOne({ email: email.trim().toLowerCase() });
}

export async function findUserById(id: string): Promise<User | null> {
  return users().findOne({ _id: id });
}

export async function createUser(
  input: { name: string; email: string; password: string; role: User["role"]; active?: boolean },
  actor: string,
): Promise<PublicUser> {
  const email = input.email.trim().toLowerCase();
  const existing = await findUserByEmail(email);
  if (existing) throw new Error("A user with this email already exists");
  const now = nowIso();
  const doc: User = {
    _id: newId(),
    name: input.name,
    email,
    passwordHash: await hashPassword(input.password),
    role: input.role,
    active: input.active ?? true,
    passwordChangedAt: now,
    createdAt: now,
    updatedAt: now,
    createdBy: actor,
  };
  await users().insertOne(doc);
  await logActivity({ actor, action: "create", entity: "user", entityId: doc._id, detail: email });
  return toPublicUser(doc);
}

export async function updateUser(
  id: string,
  input: { name?: string; email?: string; password?: string; role?: User["role"]; active?: boolean },
  actor: string,
): Promise<PublicUser | null> {
  const existing = await findUserById(id);
  if (!existing) return null;
  const patch: Partial<User> = { updatedAt: nowIso() };
  if (input.name) patch.name = input.name;
  if (input.email) patch.email = input.email.trim().toLowerCase();
  if (input.role) patch.role = input.role;
  if (typeof input.active === "boolean") patch.active = input.active;
  if (input.password) {
    patch.passwordHash = await hashPassword(input.password);
    patch.passwordChangedAt = nowIso();
  }
  await users().updateOne({ _id: id }, patch);
  await logActivity({ actor, action: "update", entity: "user", entityId: id, detail: patch.email ?? existing.email });
  const updated = await findUserById(id);
  return updated ? toPublicUser(updated) : null;
}

export async function deleteUser(id: string, actor: string): Promise<{ ok: boolean; reason?: string }> {
  const existing = await findUserById(id);
  if (!existing) return { ok: false, reason: "User not found" };
  if (existing.email === actor) return { ok: false, reason: "You cannot delete your own account" };
  if (existing.role === "admin") {
    const admins = await users().count({ role: "admin", active: true });
    if (admins <= 1) return { ok: false, reason: "At least one active admin is required" };
  }
  await users().deleteOne({ _id: id });
  await logActivity({ actor, action: "delete", entity: "user", entityId: id, detail: existing.email });
  return { ok: true };
}

export async function touchLogin(id: string) {
  await users().updateOne({ _id: id }, { lastLoginAt: nowIso(), updatedAt: nowIso() });
}

export async function changePassword(id: string, newPassword: string) {
  await users().updateOne(
    { _id: id },
    { passwordHash: await hashPassword(newPassword), passwordChangedAt: nowIso(), updatedAt: nowIso() },
  );
}

/* ----------------------------- settings ---------------------------- */

export const DEFAULT_SETTINGS = {
  key: "site" as const,
  siteName: "IoT Encyclopedia",
  tagline: "Global IoT Sensors & Devices Knowledge Platform",
  description:
    "A technical reference for IoT sensors, boards and communication modules: datasheet-backed specifications, pinouts, wiring, code examples, prices and comparisons.",
  contactEmail: "hello@iotencyclopedia.dev",
  social: [
    { label: "GitHub", url: "https://github.com" },
    { label: "LinkedIn", url: "https://linkedin.com" },
  ],
  seo: {
    defaultTitle: "IoT Encyclopedia — Global IoT Sensors & Devices Reference",
    defaultDescription:
      "Explore datasheet-backed specifications, pinouts, wiring diagrams, code examples and prices for IoT sensors, boards and communication modules.",
    keywords: ["IoT sensors", "sensor datasheet", "ESP32", "Arduino", "pinout", "IoT projects"],
    ogImage: "/images/og-default.svg",
  },
  features: {
    comparison: true,
    newsletter: true,
    contactForm: true,
    priceDisplay: true,
    reviews: false,
    bookmarks: false,
  },
  priceDefaults: { primaryCurrency: "BDT" as const, secondaryCurrency: "USD" as const, showEstimates: true },
  automation: { enabled: false, scheduleCron: "0 3 * * *", requireApproval: true },
  announcement: "",
  maintenanceMode: false,
};

export async function getSettings(): Promise<SiteSettings> {
  const row = await db<SiteSettings>(COLLECTIONS.settings).findOne({ key: "site" });
  if (row) return row;
  const now = nowIso();
  const created: SiteSettings = {
    _id: newId(),
    ...DEFAULT_SETTINGS,
    createdAt: now,
    updatedAt: now,
  } as SiteSettings;
  try {
    await db<SiteSettings>(COLLECTIONS.settings).insertOne(created);
  } catch {
    // ignore concurrent creation races
  }
  return created;
}

export async function updateSettings(patch: Partial<SiteSettings>, actor: string): Promise<SiteSettings> {
  const current = await getSettings();
  await db<SiteSettings>(COLLECTIONS.settings).updateOne(
    { _id: current._id },
    { ...patch, updatedAt: nowIso(), updatedBy: actor } as Partial<SiteSettings>,
  );
  await logActivity({ actor, action: "update", entity: "settings", entityId: current._id });
  return getSettings();
}

/* ------------------------------ media ------------------------------ */

const media = () => db<MediaItem>(COLLECTIONS.media);

export async function listMedia(folder?: string): Promise<MediaItem[]> {
  const filter = folder && folder !== "all" ? { folder } : {};
  return media().findMany(filter, { sort: { createdAt: -1 }, limit: 200 });
}

export async function createMedia(
  input: Omit<MediaItem, "_id" | "createdAt" | "updatedAt">,
  actor: string,
): Promise<MediaItem> {
  const doc: MediaItem = {
    _id: newId(),
    ...input,
    uploadedBy: actor,
    ...timestamps(),
  };
  await media().insertOne(doc);
  await logActivity({ actor, action: "create", entity: "media", entityId: doc._id, detail: doc.alt });
  return doc;
}

export async function deleteMedia(id: string, actor: string): Promise<boolean> {
  const existing = await media().findOne({ _id: id });
  if (!existing) return false;
  await media().deleteOne({ _id: id });
  await logActivity({ actor, action: "delete", entity: "media", entityId: id });
  return true;
}

/* ------------------------- price history --------------------------- */

const priceHistory = () => db<PriceRecord>(COLLECTIONS.priceHistory);

export async function listPriceRecords(options: { sensorId?: string; limit?: number } = {}): Promise<PriceRecord[]> {
  const filter = options.sensorId ? { sensorId: options.sensorId } : {};
  return priceHistory().findMany(filter, { sort: { capturedAt: -1 }, limit: options.limit ?? 100 });
}

export async function getPriceHistoryForSensor(sensorId: string): Promise<PriceRecord[]> {
  return priceHistory().findMany({ sensorId }, { sort: { capturedAt: 1 } });
}

export async function recordPrice(
  input: {
    sensorId: string;
    currency: "BDT" | "USD";
    min: number | null;
    max: number | null;
    avg: number | null;
    source: string;
    url?: string;
    capturedAt?: string;
    note?: string;
    verification: "verified" | "estimated" | "unverified";
    applyToSensor?: boolean;
  },
  actor: string,
): Promise<PriceRecord | null> {
  const sensor = await getSensorById(input.sensorId);
  if (!sensor) return null;
  const capturedAt = input.capturedAt || nowIso();
  const record: PriceRecord = {
    _id: newId(),
    sensorId: sensor._id,
    sensorSlug: sensor.slug,
    sensorName: sensor.name,
    currency: input.currency,
    min: input.min,
    max: input.max,
    avg: input.avg,
    source: input.source,
    url: input.url,
    capturedAt,
    note: input.note,
    verification: input.verification,
    recordedBy: actor,
    createdAt: capturedAt,
    updatedAt: capturedAt,
  };
  await priceHistory().insertOne(record);

  if (input.applyToSensor !== false) {
    const key = input.currency === "BDT" ? "bdt" : "usd";
    const previousSellers = sensor.pricing?.[key]?.sellers ?? [];
    const sellerMap = new Map(previousSellers.map((seller) => [seller.name, seller]));
    if (input.url) {
      sellerMap.set(input.source, {
        name: input.source,
        url: input.url,
        price: input.avg,
        currency: input.currency,
        updatedAt: capturedAt,
      });
    }
    const nextInfo = {
      min: input.min,
      max: input.max,
      avg: input.avg,
      currency: input.currency,
      updatedAt: capturedAt,
      source: input.source,
      url: input.url,
      sellers: Array.from(sellerMap.values()),
      verification: input.verification,
      note: input.note,
    };
    await db<Sensor>(COLLECTIONS.sensors).updateOne(
      { _id: sensor._id },
      {
        pricing: { ...sensor.pricing, [key]: nextInfo },
        specs: {
          ...sensor.specs,
          priceBdtAvg: input.currency === "BDT" ? input.avg : sensor.specs?.priceBdtAvg ?? null,
        },
        updatedAt: nowIso(),
      } as Partial<Sensor>,
    );
  }
  await logActivity({ actor, action: "price:record", entity: "sensor", entityId: sensor._id, detail: input.source });
  return record;
}

/* --------------------------- automation ---------------------------- */

const sources = () => db<AutomationSource>(COLLECTIONS.automationSources);
const runs = () => db<CollectionRun>(COLLECTIONS.collectionRuns);
const submissions = () => db<CollectionSubmission>(COLLECTIONS.submissions);

export async function listAutomationSources(): Promise<AutomationSource[]> {
  return sources().findMany({}, { sort: { createdAt: -1 } });
}

export async function getAutomationSource(id: string): Promise<AutomationSource | null> {
  return sources().findOne({ _id: id });
}

export async function createAutomationSource(
  input: Omit<AutomationSource, "_id" | "createdAt" | "updatedAt">,
  actor: string,
): Promise<AutomationSource> {
  const doc: AutomationSource = {
    _id: newId(),
    ...input,
    slug: slugify(input.slug || input.name),
    lastRunStatus: "never",
    createdBy: actor,
    ...timestamps(),
  };
  await sources().insertOne(doc);
  await logActivity({ actor, action: "create", entity: "automation_source", entityId: doc._id });
  return doc;
}

export async function updateAutomationSource(
  id: string,
  patch: Partial<AutomationSource>,
  actor: string,
): Promise<AutomationSource | null> {
  const existing = await getAutomationSource(id);
  if (!existing) return null;
  await sources().updateOne({ _id: id }, { ...patch, updatedAt: nowIso() } as Partial<AutomationSource>);
  await logActivity({ actor, action: "update", entity: "automation_source", entityId: id });
  return getAutomationSource(id);
}

export async function deleteAutomationSource(id: string, actor: string): Promise<boolean> {
  const existing = await getAutomationSource(id);
  if (!existing) return false;
  await sources().deleteOne({ _id: id });
  await logActivity({ actor, action: "delete", entity: "automation_source", entityId: id });
  return true;
}

export async function listCollectionRuns(limit = 50): Promise<CollectionRun[]> {
  return runs().findMany({}, { sort: { startedAt: -1 }, limit });
}

export async function createCollectionRun(
  input: Omit<CollectionRun, "_id" | "createdAt" | "updatedAt">,
): Promise<CollectionRun> {
  const now = nowIso();
  const doc: CollectionRun = { _id: newId(), ...input, createdAt: now, updatedAt: now };
  await runs().insertOne(doc);
  return doc;
}

export async function updateCollectionRun(id: string, patch: Partial<CollectionRun>): Promise<void> {
  await runs().updateOne({ _id: id }, { ...patch, updatedAt: nowIso() });
}

export async function listSubmissions(status?: string, limit = 100): Promise<CollectionSubmission[]> {
  const filter = status && status !== "all" ? { status } : {};
  return submissions().findMany(filter, { sort: { createdAt: -1 }, limit });
}

export async function getSubmission(id: string): Promise<CollectionSubmission | null> {
  return submissions().findOne({ _id: id });
}

export async function createSubmission(
  input: Omit<CollectionSubmission, "_id" | "createdAt" | "updatedAt">,
): Promise<CollectionSubmission> {
  const doc: CollectionSubmission = { _id: newId(), ...input, ...timestamps() };
  await submissions().insertOne(doc);
  return doc;
}

export async function updateSubmission(
  id: string,
  patch: Partial<CollectionSubmission>,
): Promise<CollectionSubmission | null> {
  await submissions().updateOne({ _id: id }, { ...patch, updatedAt: nowIso() });
  return getSubmission(id);
}

export async function countPendingSubmissions(): Promise<number> {
  return submissions().count({ status: "pending" });
}

/* --------------------------- activity ------------------------------ */

export async function listActivity(limit = 25): Promise<ActivityLog[]> {
  return db<ActivityLog>(COLLECTIONS.activity).findMany({}, { sort: { createdAt: -1 }, limit });
}

/* ------------------------ contact / newsletter --------------------- */

const contactMessages = () => db<ContactMessage>(COLLECTIONS.contactMessages);

export async function createContactMessage(
  input: { name: string; email: string; subject: string; message: string },
): Promise<ContactMessage> {
  const doc: ContactMessage = {
    _id: newId(),
    ...input,
    status: "new",
    ...timestamps(),
  };
  await contactMessages().insertOne(doc);
  return doc;
}

export async function listContactMessages(limit = 100): Promise<ContactMessage[]> {
  return contactMessages().findMany({}, { sort: { createdAt: -1 }, limit });
}

export async function updateContactMessageStatus(id: string, status: ContactMessage["status"]): Promise<boolean> {
  const result = await contactMessages().updateOne({ _id: id }, { status, updatedAt: nowIso() });
  return result.matched > 0;
}

const newsletter = () => db<NewsletterSubscriber>(COLLECTIONS.newsletter);

export async function subscribeNewsletter(email: string, source: string): Promise<{ created: boolean }> {
  const normalized = email.trim().toLowerCase();
  const existing = await newsletter().findOne({ email: normalized });
  if (existing) return { created: false };
  await newsletter().insertOne({
    _id: newId(),
    email: normalized,
    source,
    confirmed: true,
    ...timestamps(),
  });
  return { created: true };
}

export async function listNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
  return newsletter().findMany({}, { sort: { createdAt: -1 }, limit: 500 });
}

export async function deleteNewsletterSubscriber(id: string): Promise<boolean> {
  return (await newsletter().deleteOne({ _id: id })) > 0;
}
