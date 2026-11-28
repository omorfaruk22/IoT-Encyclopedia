import type { BaseDocument } from "./db/types";

export type VerificationLevel = "verified" | "estimated" | "unverified";
export type PublishStatus = "draft" | "published" | "archived";
export type Currency = "BDT" | "USD";

export interface SourceRef {
  label: string;
  url?: string;
  note?: string;
}

export interface ImageRef {
  url: string;
  alt: string;
  kind: "product" | "pinout" | "wiring" | "diagram" | "other";
  credit?: string;
  license?: string;
  sourceUrl?: string;
}

export interface SpecItem {
  label: string;
  value: string;
  source?: string;
}

export interface Seller {
  name: string;
  url: string;
  price: number | null;
  currency: Currency;
  inStock?: boolean;
  updatedAt: string;
}

export interface PriceInfo {
  min: number | null;
  max: number | null;
  avg: number | null;
  currency: Currency;
  updatedAt: string;
  source: string;
  url?: string;
  sellers: Seller[];
  verification: VerificationLevel;
  note?: string;
}

export interface Pricing {
  bdt: PriceInfo;
  usd: PriceInfo;
}

export interface CodeExample {
  board: string;
  language: "arduino" | "python" | "cpp" | "javascript" | "micropython" | "text";
  code: string;
  notes?: string;
}

export interface PinDefinition {
  pin: string;
  fn: string;
  notes?: string;
}

export interface CommonProblem {
  problem: string;
  solution: string;
}

export interface UseCaseGroups {
  realWorld: string[];
  industrial: string[];
  homeAutomation: string[];
  agriculture: string[];
  iotProjects: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface Sensor extends BaseDocument {
  name: string;
  slug: string;
  model: string;
  categorySlug: string;
  manufacturerSlug: string;
  manufacturerName?: string;
  description: string;
  longDescription?: string;
  measures: string[];
  workingPrinciple: string;
  internalTechnology: string;
  specs: {
    voltage: string;
    current: string;
    range: string;
    accuracy: string;
    resolution: string;
    responseTime: string;
    operatingTemperature: string;
    protocol: string[];
    outputType: string[];
    /** numeric helpers used by filters (null when unknown) */
    voltageMin?: number | null;
    voltageMax?: number | null;
    priceBdtAvg?: number | null;
  };
  specificationTable: SpecItem[];
  pinConfiguration: PinDefinition[];
  pinoutNotes?: string;
  wiringNotes?: string;
  wiringDiagram?: ImageRef | null;
  compatibleBoards: string[];
  connectionTutorial: string;
  codeExamples: CodeExample[];
  advantages: string[];
  limitations: string[];
  calibration: string;
  commonProblems: CommonProblem[];
  useCases: UseCaseGroups;
  applications: string[];
  datasheetUrl?: string;
  manufacturerUrl?: string;
  pricing: Pricing;
  alternatives: string[];
  relatedSensors: string[];
  tags: string[];
  images: ImageRef[];
  faqs: FaqItem[];
  safetyNotice?: string;
  verification: VerificationLevel;
  sources: SourceRef[];
  status: PublishStatus;
  featured: boolean;
  popularity: number;
  views: number;
  seo: { title?: string; description?: string; keywords: string[] };
  createdBy?: string;
  updatedBy?: string;
}

export interface Category extends BaseDocument {
  name: string;
  slug: string;
  description: string;
  longDescription?: string;
  icon: string;
  accent: string;
  order: number;
  featured: boolean;
  status: PublishStatus;
  seo?: { title?: string; description?: string };
}

export type BoardKind = "board" | "controller" | "single-board-computer";

export interface Board extends BaseDocument {
  name: string;
  slug: string;
  kind: BoardKind;
  manufacturerSlug: string;
  processor: string;
  clockSpeed: string;
  voltage: string;
  gpioCount: number | null;
  memory: string;
  connectivity: string[];
  interfaces: string[];
  description: string;
  longDescription?: string;
  pinout: PinDefinition[];
  compatibleCategories: string[];
  programmingLanguages: string[];
  specs: SpecItem[];
  images: ImageRef[];
  pricing: Pricing;
  datasheetUrl?: string;
  officialUrl?: string;
  status: PublishStatus;
  featured: boolean;
  popularity: number;
  tags: string[];
}

export interface CommunicationDevice extends BaseDocument {
  name: string;
  slug: string;
  model: string;
  protocol: string;
  category: "wifi" | "bluetooth" | "lora" | "zigbee" | "cellular" | "rf" | "rfid" | "wired" | "gps";
  frequency: string;
  range: string;
  dataRate: string;
  powerConsumption: string;
  interfaceType: string;
  voltage: string;
  description: string;
  longDescription?: string;
  applications: string[];
  specs: SpecItem[];
  pinout: PinDefinition[];
  compatibleBoards: string[];
  images: ImageRef[];
  pricing: Pricing;
  datasheetUrl?: string;
  manufacturerSlug: string;
  status: PublishStatus;
  featured: boolean;
  popularity: number;
  tags: string[];
}

export type Difficulty = "beginner" | "intermediate" | "advanced";

export interface Project extends BaseDocument {
  title: string;
  slug: string;
  summary: string;
  description: string;
  difficulty: Difficulty;
  estimatedTime: string;
  costEstimate: string;
  components: string[];
  sensorSlugs: string[];
  boardSlugs: string[];
  code?: string;
  codeLanguage?: string;
  steps: { title: string; body: string }[];
  images: ImageRef[];
  tags: string[];
  status: PublishStatus;
  featured: boolean;
  popularity: number;
}

export interface Tutorial extends BaseDocument {
  title: string;
  slug: string;
  summary: string;
  content: string;
  level: Difficulty;
  duration: string;
  topics: string[];
  sensorSlugs: string[];
  author: string;
  images: ImageRef[];
  tags: string[];
  status: PublishStatus;
  featured: boolean;
  popularity: number;
}

export interface GlossaryTerm extends BaseDocument {
  term: string;
  slug: string;
  definition: string;
  category: string;
  related?: string[];
  status: PublishStatus;
}

export interface Manufacturer extends BaseDocument {
  name: string;
  slug: string;
  country: string;
  website: string;
  description: string;
  logoUrl?: string;
  founded?: string;
  specialties: string[];
  status: PublishStatus;
}

export interface PriceRecord extends BaseDocument {
  sensorId: string;
  sensorSlug: string;
  sensorName: string;
  currency: Currency;
  min: number | null;
  max: number | null;
  avg: number | null;
  source: string;
  url?: string;
  capturedAt: string;
  note?: string;
  verification: VerificationLevel;
  recordedBy?: string;
}

export type UserRole = "admin" | "editor" | "viewer";

export interface User extends BaseDocument {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  active: boolean;
  avatarUrl?: string;
  lastLoginAt?: string;
  passwordChangedAt?: string;
  createdBy?: string;
}

export type PublicUser = Omit<User, "passwordHash">;

export interface SiteSettings extends BaseDocument {
  key: "site";
  siteName: string;
  tagline: string;
  description: string;
  contactEmail: string;
  phone?: string;
  address?: string;
  social: { label: string; url: string }[];
  seo: { defaultTitle: string; defaultDescription: string; keywords: string[]; ogImage?: string };
  features: {
    comparison: boolean;
    newsletter: boolean;
    contactForm: boolean;
    priceDisplay: boolean;
    reviews: boolean;
    bookmarks: boolean;
  };
  priceDefaults: { primaryCurrency: Currency; secondaryCurrency: Currency; showEstimates: boolean };
  automation: {
    enabled: boolean;
    scheduleCron: string;
    requireApproval: boolean;
    lastRunAt?: string;
  };
  announcement?: string;
  maintenanceMode: boolean;
  updatedBy?: string;
}

export interface MediaItem extends BaseDocument {
  url: string;
  publicId?: string;
  alt: string;
  folder: string;
  kind: ImageRef["kind"];
  provider: "cloudinary" | "url" | "local";
  bytes?: number;
  width?: number;
  height?: number;
  credit?: string;
  license?: string;
  uploadedBy?: string;
  tags: string[];
}

export interface Bookmark extends BaseDocument {
  userEmail: string;
  sensorSlug: string;
  note?: string;
}

export interface Review extends BaseDocument {
  sensorSlug: string;
  authorName: string;
  authorEmail: string;
  rating: number;
  title?: string;
  body: string;
  status: "pending" | "approved" | "rejected";
}

export interface ContactMessage extends BaseDocument {
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "new" | "read" | "replied" | "archived";
}

export interface NewsletterSubscriber extends BaseDocument {
  email: string;
  source: string;
  confirmed: boolean;
  unsubscribedAt?: string;
}

export type SubmissionType = "sensor" | "price" | "category" | "manufacturer" | "board" | "communication";

export interface CollectionSubmission extends BaseDocument {
  sourceId: string;
  sourceName: string;
  type: SubmissionType;
  dedupeKey: string;
  payload: Record<string, unknown>;
  /** what the importer inferred, shown to the reviewer */
  summary: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNote?: string;
  createdEntityId?: string;
}

/** Per-provider settings an admin controls. Credentials never live here. */
export interface ApiProviderConfig extends BaseDocument {
  providerId: string;
  enabled: boolean;
  /** Lower runs first when the search manager orders providers. */
  priority: number;
  rateLimitPerMinute: number;
  timeoutMs: number;
  retries: number;
  notes?: string;
  /** Result of the last connection test, shown in the admin table. */
  lastTest?: {
    state: "connected" | "error";
    message: string;
    checkedAt: string;
    latencyMs?: number;
  };
  lastSuccessAt?: string;
  lastErrorAt?: string;
  totalSearches: number;
  totalErrors: number;
}

export type ImportItemStatus = "imported" | "duplicate" | "blocked" | "failed";

export interface ImportJobItem {
  key: string;
  model: string;
  manufacturer: string;
  name: string;
  status: ImportItemStatus;
  reason?: string;
  submissionId?: string;
  providers: string[];
  imageUrl?: string;
}

export type ImportJobStatus = "queued" | "running" | "completed" | "failed" | "cancelled";

export interface ImportJob extends BaseDocument {
  query: string;
  providers: string[];
  status: ImportJobStatus;
  total: number;
  imported: number;
  duplicate: number;
  blocked: number;
  failed: number;
  createdBy: string;
  startedAt?: string;
  finishedAt?: string;
  error?: string;
  items: ImportJobItem[];
}

export interface AutomationSource extends BaseDocument {
  name: string;
  slug: string;
  type: "http-json" | "manual-paste";
  enabled: boolean;
  endpoint: string;
  /** name of the environment variable holding the credential — secrets are never stored in Mongo */
  credentialEnvVar?: string;
  itemsPath: string;
  fieldMap: Record<string, string>;
  schedule: string;
  requiresApproval: boolean;
  lastRunAt?: string;
  lastRunStatus?: "success" | "partial" | "failed" | "never";
  lastRunMessage?: string;
  notes?: string;
  createdBy?: string;
}

export interface CollectionRun extends BaseDocument {
  sourceId: string;
  sourceName: string;
  trigger: "manual" | "scheduled" | "cron-endpoint";
  startedAt: string;
  finishedAt?: string;
  status: "running" | "success" | "partial" | "failed";
  itemsFound: number;
  itemsNew: number;
  itemsSkippedDuplicates: number;
  itemsInvalid: number;
  message: string;
  errors: string[];
  triggeredBy?: string;
}

export interface ActivityLog extends BaseDocument {
  actor: string;
  action: string;
  entity: string;
  entityId?: string;
  detail?: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
