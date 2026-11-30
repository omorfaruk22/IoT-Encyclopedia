import type {
  CodeExample,
  CommonProblem,
  FaqItem,
  ImageRef,
  PinDefinition,
  Pricing,
  Sensor,
  SourceRef,
  SpecItem,
  UseCaseGroups,
} from "@/lib/types";
import { MEDIA_CREDITS } from "../media";

export type SensorSeed = Omit<
  Sensor,
  "_id" | "createdAt" | "updatedAt" | "views" | "popularity" | "createdBy" | "updatedBy"
> & { popularity: number };

interface SpecsInput {
  voltage: string;
  current?: string;
  range?: string;
  accuracy?: string;
  resolution?: string;
  responseTime?: string;
  operatingTemperature?: string;
  protocol?: string[];
  outputType?: string[];
}

export interface SensorSeedInput {
  name: string;
  slug: string;
  model: string;
  categorySlug: string;
  manufacturerSlug: string;
  description: string;
  longDescription?: string;
  measures?: string[];
  workingPrinciple: string;
  internalTechnology?: string;
  specs: SpecsInput;
  specificationTable?: SpecItem[];
  pinConfiguration?: PinDefinition[];
  pinoutNotes?: string;
  wiringNotes?: string;
  wiringDiagram?: ImageRef | null;
  compatibleBoards?: string[];
  connectionTutorial?: string;
  codeExamples?: CodeExample[];
  advantages?: string[];
  limitations?: string[];
  calibration?: string;
  commonProblems?: CommonProblem[];
  useCases?: Partial<UseCaseGroups>;
  applications?: string[];
  datasheetUrl?: string;
  manufacturerUrl?: string;
  pricing?: Pricing;
  alternatives?: string[];
  relatedSensors?: string[];
  tags?: string[];
  images?: ImageRef[];
  faqs?: FaqItem[];
  safetyNotice?: string;
  verification?: Sensor["verification"];
  sources?: SourceRef[];
  status?: Sensor["status"];
  featured?: boolean;
  popularity?: number;
  seo?: { title?: string; description?: string; keywords?: string[] };
}

export const emptyPricing: Pricing = {
  bdt: {
    min: null,
    max: null,
    avg: null,
    currency: "BDT",
    updatedAt: new Date("2025-11-01T00:00:00.000Z").toISOString(),
    source: "Not recorded",
    sellers: [],
    verification: "unverified",
    note: "Price not recorded yet. Add a verified retailer price from the admin panel.",
  },
  usd: {
    min: null,
    max: null,
    avg: null,
    currency: "USD",
    updatedAt: new Date("2025-11-01T00:00:00.000Z").toISOString(),
    source: "Not recorded",
    sellers: [],
    verification: "unverified",
    note: "Price not recorded yet. Add a verified retailer price from the admin panel.",
  },
};

const PRICE_DATE = "2025-11-15T00:00:00.000Z";

/**
 * Builds an ESTIMATED price block. Deliberately labelled "estimated" everywhere in the UI:
 * these are typical street-price ranges, not quoted supplier prices. Admin can replace them
 * with verified retailer prices, which flips the badge to "verified".
 */
export function estPrice(
  bdt: [number, number] | null,
  usd: [number, number] | null,
  options: { source?: string; note?: string; sellers?: { name: string; url: string; price: number }[] } = {},
): Pricing {
  const source = options.source ?? "Community market estimate";
  const note =
    options.note ??
    "Estimated street-price range compiled from public listings. Confirm the current price with the retailer before ordering.";
  const build = (range: [number, number] | null, currency: "BDT" | "USD") => {
    if (!range) {
      return currency === "BDT" ? emptyPricing.bdt : emptyPricing.usd;
    }
    const [min, max] = range;
    return {
      min,
      max,
      // Whole taka for BDT; two decimals for USD, otherwise cheap parts render as "$0.00".
      avg: currency === "USD" ? Math.round(((min + max) / 2) * 100) / 100 : Math.round((min + max) / 2),
      currency,
      updatedAt: PRICE_DATE,
      source,
      sellers: (options.sellers ?? [])
        .filter((seller) => seller.price > 0)
        .map((seller) => ({
          name: seller.name,
          url: seller.url,
          price: seller.price,
          currency,
          updatedAt: PRICE_DATE,
        })),
      verification: "estimated" as const,
      note,
    };
  };
  return { bdt: build(bdt, "BDT"), usd: build(usd, "USD") };
}

export function img(url: string, alt: string, kind: ImageRef["kind"] = "product"): ImageRef {
  const credit = MEDIA_CREDITS[url];
  return {
    url,
    alt,
    kind,
    credit: credit?.credit,
    license: credit?.license,
    sourceUrl: credit?.sourceUrl,
  };
}

export function sensor(input: SensorSeedInput): SensorSeed {
  return {
    name: input.name,
    slug: input.slug,
    model: input.model,
    categorySlug: input.categorySlug,
    manufacturerSlug: input.manufacturerSlug,
    description: input.description,
    longDescription: input.longDescription ?? "",
    measures: input.measures ?? [],
    workingPrinciple: input.workingPrinciple,
    internalTechnology: input.internalTechnology ?? "",
    specs: {
      voltage: input.specs.voltage,
      current: input.specs.current ?? "Not specified in datasheet",
      range: input.specs.range ?? "Not specified",
      accuracy: input.specs.accuracy ?? "Not specified",
      resolution: input.specs.resolution ?? "Not specified",
      responseTime: input.specs.responseTime ?? "Not specified",
      operatingTemperature: input.specs.operatingTemperature ?? "Not specified",
      protocol: input.specs.protocol ?? [],
      outputType: input.specs.outputType ?? [],
    },
    specificationTable: input.specificationTable ?? [],
    pinConfiguration: input.pinConfiguration ?? [],
    pinoutNotes: input.pinoutNotes,
    wiringNotes: input.wiringNotes,
    wiringDiagram: input.wiringDiagram ?? null,
    compatibleBoards: input.compatibleBoards ?? ["Arduino UNO", "ESP32", "ESP8266 NodeMCU", "Raspberry Pi"],
    connectionTutorial: input.connectionTutorial ?? "",
    codeExamples: input.codeExamples ?? [],
    advantages: input.advantages ?? [],
    limitations: input.limitations ?? [],
    calibration: input.calibration ?? "",
    commonProblems: input.commonProblems ?? [],
    useCases: {
      realWorld: input.useCases?.realWorld ?? [],
      industrial: input.useCases?.industrial ?? [],
      homeAutomation: input.useCases?.homeAutomation ?? [],
      agriculture: input.useCases?.agriculture ?? [],
      iotProjects: input.useCases?.iotProjects ?? [],
    },
    applications: input.applications ?? [],
    datasheetUrl: input.datasheetUrl,
    manufacturerUrl: input.manufacturerUrl,
    pricing: input.pricing ?? emptyPricing,
    alternatives: input.alternatives ?? [],
    relatedSensors: input.relatedSensors ?? [],
    tags: input.tags ?? [],
    images: input.images ?? [],
    faqs: input.faqs ?? [],
    safetyNotice: input.safetyNotice,
    verification: input.verification ?? "verified",
    sources: input.sources ?? [],
    status: input.status ?? "published",
    featured: input.featured ?? false,
    seo: {
      title: input.seo?.title,
      description: input.seo?.description,
      keywords: input.seo?.keywords ?? [],
    },
    popularity: input.popularity ?? 0,
  };
}

export const ARDUINO_I2C = "A4 (SDA) / A5 (SCL) on an UNO, GPIO21 (SDA) / GPIO22 (SCL) on an ESP32";
