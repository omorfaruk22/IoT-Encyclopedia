import { z } from "zod";

const slug = z
  .string()
  .min(2, "Slug must be at least 2 characters")
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes only");

const optionalUrl = z
  .string()
  .trim()
  .refine((value) => value === "" || /^https?:\/\/.+/i.test(value), "Must be a valid http(s) URL")
  .optional()
  .or(z.literal(""));

const optionalEmail = z
  .string()
  .trim()
  .refine((value) => value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "Invalid email address")
  .optional()
  .or(z.literal(""));

export const loginSchema = z.object({
  email: z.string().trim().min(3, "Email is required").email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  remember: z.boolean().optional(),
});

const stringList = z.array(z.string().trim().min(1)).default([]);

const imageSchema = z.object({
  url: z.string().trim().min(1, "Image URL is required"),
  alt: z.string().trim().default(""),
  kind: z.enum(["product", "pinout", "wiring", "diagram", "other"]).default("product"),
  credit: z.string().trim().optional(),
  license: z.string().trim().optional(),
  sourceUrl: optionalUrl,
});

const sourceSchema = z.object({
  label: z.string().trim().min(1),
  url: optionalUrl,
  note: z.string().trim().optional(),
});

const sellerSchema = z.object({
  name: z.string().trim().min(1),
  url: z.string().trim().min(1),
  price: z.number().nullable().default(null),
  currency: z.enum(["BDT", "USD"]).default("BDT"),
  inStock: z.boolean().optional(),
  updatedAt: z.string().default(() => new Date().toISOString()),
});

const priceInfoSchema = z.object({
  min: z.number().nullable().default(null),
  max: z.number().nullable().default(null),
  avg: z.number().nullable().default(null),
  currency: z.enum(["BDT", "USD"]).default("BDT"),
  updatedAt: z.string().default(() => new Date().toISOString()),
  source: z.string().trim().default("Not recorded"),
  url: optionalUrl,
  sellers: z.array(sellerSchema).default([]),
  verification: z.enum(["verified", "estimated", "unverified"]).default("unverified"),
  note: z.string().trim().optional(),
});

const pricingSchema = z.object({
  bdt: priceInfoSchema,
  usd: priceInfoSchema,
});

const pinSchema = z.object({
  pin: z.string().trim().min(1),
  fn: z.string().trim().min(1),
  notes: z.string().trim().optional(),
});

const codeExampleSchema = z.object({
  board: z.string().trim().min(1),
  language: z.enum(["arduino", "python", "cpp", "javascript", "micropython", "text"]).default("arduino"),
  code: z.string().min(1),
  notes: z.string().trim().optional(),
});

const problemSchema = z.object({ problem: z.string().trim().min(1), solution: z.string().trim().min(1) });
const specItemSchema = z.object({ label: z.string().trim().min(1), value: z.string().trim().min(1), source: z.string().trim().optional() });
const faqSchema = z.object({ question: z.string().trim().min(1), answer: z.string().trim().min(1) });

export const sensorInputSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  slug: slug.optional(),
  model: z.string().trim().min(1, "Model is required"),
  categorySlug: z.string().trim().min(1, "Category is required"),
  manufacturerSlug: z.string().trim().min(1, "Manufacturer is required"),
  manufacturerName: z.string().trim().optional(),
  description: z.string().trim().min(10, "Short description must be at least 10 characters"),
  longDescription: z.string().trim().optional(),
  measures: stringList,
  workingPrinciple: z.string().trim().min(10, "Explain how the sensor works"),
  internalTechnology: z.string().trim().optional().default(""),
  specs: z.object({
    voltage: z.string().trim().default("Not specified"),
    current: z.string().trim().default("Not specified"),
    range: z.string().trim().default("Not specified"),
    accuracy: z.string().trim().default("Not specified"),
    resolution: z.string().trim().default("Not specified"),
    responseTime: z.string().trim().default("Not specified"),
    operatingTemperature: z.string().trim().default("Not specified"),
    protocol: stringList,
    outputType: stringList,
  }),
  specificationTable: z.array(specItemSchema).default([]),
  pinConfiguration: z.array(pinSchema).default([]),
  pinoutNotes: z.string().trim().optional(),
  wiringNotes: z.string().trim().optional(),
  wiringDiagram: imageSchema.nullable().optional(),
  compatibleBoards: stringList,
  connectionTutorial: z.string().trim().optional().default(""),
  codeExamples: z.array(codeExampleSchema).default([]),
  advantages: stringList,
  limitations: stringList,
  calibration: z.string().trim().optional().default(""),
  commonProblems: z.array(problemSchema).default([]),
  useCases: z
    .object({
      realWorld: stringList,
      industrial: stringList,
      homeAutomation: stringList,
      agriculture: stringList,
      iotProjects: stringList,
    })
    .default({ realWorld: [], industrial: [], homeAutomation: [], agriculture: [], iotProjects: [] }),
  applications: stringList,
  datasheetUrl: optionalUrl,
  manufacturerUrl: optionalUrl,
  pricing: pricingSchema,
  alternatives: stringList,
  relatedSensors: stringList,
  tags: stringList,
  images: z.array(imageSchema).default([]),
  faqs: z.array(faqSchema).default([]),
  safetyNotice: z.string().trim().optional(),
  verification: z.enum(["verified", "estimated", "unverified"]).default("unverified"),
  sources: z.array(sourceSchema).default([]),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  featured: z.boolean().default(false),
  seo: z
    .object({ title: z.string().trim().optional(), description: z.string().trim().optional(), keywords: stringList })
    .default({ keywords: [] }),
});

export type SensorInput = z.infer<typeof sensorInputSchema>;

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2),
  slug: slug.optional(),
  description: z.string().trim().min(10, "Description is required"),
  longDescription: z.string().trim().optional(),
  icon: z.string().trim().default("cpu"),
  accent: z.string().trim().default("blue"),
  order: z.coerce.number().int().min(0).default(0),
  featured: z.boolean().default(false),
  status: z.enum(["draft", "published", "archived"]).default("published"),
  seo: z.object({ title: z.string().trim().optional(), description: z.string().trim().optional() }).optional(),
});

export const manufacturerInputSchema = z.object({
  name: z.string().trim().min(2),
  slug: slug.optional(),
  country: z.string().trim().default("—"),
  website: z.string().trim().min(1),
  description: z.string().trim().min(10),
  logoUrl: optionalUrl,
  founded: z.string().trim().optional(),
  specialties: stringList,
  status: z.enum(["draft", "published", "archived"]).default("published"),
});

export const boardInputSchema = z.object({
  name: z.string().trim().min(2),
  slug: slug.optional(),
  kind: z.enum(["board", "controller", "single-board-computer"]).default("board"),
  manufacturerSlug: z.string().trim().min(1),
  processor: z.string().trim().min(1),
  clockSpeed: z.string().trim().default("—"),
  voltage: z.string().trim().default("3.3V"),
  gpioCount: z.coerce.number().int().nullable().default(null),
  memory: z.string().trim().default("—"),
  connectivity: stringList,
  interfaces: stringList,
  description: z.string().trim().min(10),
  longDescription: z.string().trim().optional(),
  pinout: z.array(pinSchema).default([]),
  compatibleCategories: stringList,
  programmingLanguages: stringList,
  specs: z.array(specItemSchema).default([]),
  images: z.array(imageSchema).default([]),
  pricing: pricingSchema,
  datasheetUrl: optionalUrl,
  officialUrl: optionalUrl,
  status: z.enum(["draft", "published", "archived"]).default("published"),
  featured: z.boolean().default(false),
  tags: stringList,
});

export const communicationInputSchema = z.object({
  name: z.string().trim().min(2),
  slug: slug.optional(),
  model: z.string().trim().min(1),
  protocol: z.string().trim().min(1),
  category: z.enum(["wifi", "bluetooth", "lora", "zigbee", "cellular", "rf", "rfid", "wired", "gps"]),
  frequency: z.string().trim().default("—"),
  range: z.string().trim().default("—"),
  dataRate: z.string().trim().default("—"),
  powerConsumption: z.string().trim().default("—"),
  interfaceType: z.string().trim().default("—"),
  voltage: z.string().trim().default("3.3V"),
  description: z.string().trim().min(10),
  longDescription: z.string().trim().optional(),
  applications: stringList,
  specs: z.array(specItemSchema).default([]),
  pinout: z.array(pinSchema).default([]),
  compatibleBoards: stringList,
  images: z.array(imageSchema).default([]),
  pricing: pricingSchema,
  datasheetUrl: optionalUrl,
  manufacturerSlug: z.string().trim().min(1),
  status: z.enum(["draft", "published", "archived"]).default("published"),
  featured: z.boolean().default(false),
  tags: stringList,
});

export const projectInputSchema = z.object({
  title: z.string().trim().min(3),
  slug: slug.optional(),
  summary: z.string().trim().min(10),
  description: z.string().trim().min(20),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
  estimatedTime: z.string().trim().default("1–2 hours"),
  costEstimate: z.string().trim().default("—"),
  components: stringList,
  sensorSlugs: stringList,
  boardSlugs: stringList,
  code: z.string().optional(),
  codeLanguage: z.string().trim().optional(),
  steps: z.array(z.object({ title: z.string().trim().min(1), body: z.string().trim().min(1) })).default([]),
  images: z.array(imageSchema).default([]),
  tags: stringList,
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  featured: z.boolean().default(false),
});

export const tutorialInputSchema = z.object({
  title: z.string().trim().min(3),
  slug: slug.optional(),
  summary: z.string().trim().min(10),
  content: z.string().trim().min(20),
  level: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
  duration: z.string().trim().default("10 min read"),
  topics: stringList,
  sensorSlugs: stringList,
  author: z.string().trim().default("IoT Encyclopedia Team"),
  images: z.array(imageSchema).default([]),
  tags: stringList,
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  featured: z.boolean().default(false),
});

export const glossaryInputSchema = z.object({
  term: z.string().trim().min(2),
  slug: slug.optional(),
  definition: z.string().trim().min(10),
  category: z.string().trim().default("General"),
  related: stringList,
  status: z.enum(["draft", "published", "archived"]).default("published"),
});

export const priceInputSchema = z.object({
  sensorId: z.string().trim().min(1),
  currency: z.enum(["BDT", "USD"]).default("BDT"),
  min: z.number().nullable().default(null),
  max: z.number().nullable().default(null),
  avg: z.number().nullable().default(null),
  source: z.string().trim().min(2),
  url: optionalUrl,
  capturedAt: z.string().trim().optional(),
  note: z.string().trim().optional(),
  verification: z.enum(["verified", "estimated", "unverified"]).default("estimated"),
  applyToSensor: z.boolean().default(true),
});

export const mediaInputSchema = z.object({
  url: z.string().trim().min(1, "Provide an image URL"),
  alt: z.string().trim().min(2, "Alt text is required for accessibility"),
  folder: z.string().trim().default("general"),
  kind: z.enum(["product", "pinout", "wiring", "diagram", "other"]).default("product"),
  credit: z.string().trim().optional(),
  license: z.string().trim().optional(),
  provider: z.enum(["cloudinary", "url", "local"]).default("url"),
  tags: stringList,
});

export const userInputSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  password: z.string().min(8, "Password must be at least 8 characters").optional(),
  role: z.enum(["admin", "editor", "viewer"]).default("editor"),
  active: z.boolean().default(true),
});

export const userUpdateSchema = userInputSchema.partial().extend({
  id: z.string().trim().min(1),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
});

export const settingsSchema = z.object({
  siteName: z.string().trim().min(2),
  tagline: z.string().trim().min(2),
  description: z.string().trim().min(10),
  contactEmail: z.string().trim().email(),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
  social: z.array(z.object({ label: z.string().trim().min(1), url: z.string().trim().min(1) })).default([]),
  seo: z.object({
    defaultTitle: z.string().trim().min(2),
    defaultDescription: z.string().trim().min(10),
    keywords: stringList,
    ogImage: optionalUrl,
  }),
  features: z.object({
    comparison: z.boolean(),
    newsletter: z.boolean(),
    contactForm: z.boolean(),
    priceDisplay: z.boolean(),
    reviews: z.boolean(),
    bookmarks: z.boolean(),
  }),
  priceDefaults: z.object({
    primaryCurrency: z.enum(["BDT", "USD"]),
    secondaryCurrency: z.enum(["BDT", "USD"]),
    showEstimates: z.boolean(),
  }),
  automation: z.object({
    enabled: z.boolean(),
    scheduleCron: z.string().trim().min(1),
    requireApproval: z.boolean(),
  }),
  announcement: z.string().trim().optional(),
  maintenanceMode: z.boolean().default(false),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().email("Enter a valid email"),
  subject: z.string().trim().min(3, "Subject is required"),
  message: z.string().trim().min(20, "Please write at least 20 characters"),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  source: z.string().trim().default("footer"),
});

export const bookmarkSchema = z.object({
  sensorSlug: z.string().trim().min(1),
  note: z.string().trim().optional(),
});

export const reviewSchema = z.object({
  sensorSlug: z.string().trim().min(1),
  authorName: z.string().trim().min(2),
  authorEmail: z.string().trim().email(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().optional(),
  body: z.string().trim().min(20, "Review must be at least 20 characters"),
});

export const automationSourceSchema = z.object({
  name: z.string().trim().min(2),
  slug: slug.optional(),
  type: z.enum(["http-json", "manual-paste"]).default("http-json"),
  enabled: z.boolean().default(false),
  endpoint: z.string().trim().default(""),
  credentialEnvVar: z.string().trim().optional(),
  itemsPath: z.string().trim().default("data"),
  fieldMap: z.record(z.string(), z.string()).default({}),
  schedule: z.string().trim().default("daily"),
  requiresApproval: z.boolean().default(true),
  notes: z.string().trim().optional(),
});

export const submissionReviewSchema = z.object({
  decision: z.enum(["approved", "rejected"]),
  note: z.string().trim().optional(),
});

export type ApiError = { error: string; details?: Record<string, string[]> };
