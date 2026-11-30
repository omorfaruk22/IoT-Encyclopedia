import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CircuitBoard,
  ExternalLink,
  FileText,
  Gauge,
  Info,
  Layers,
  Minus,
  PinIcon,
  ShieldCheck,
  Timer,
  Waves,
  Zap,
} from "lucide-react";
import { Alert, Badge, ButtonLink, Card, VerificationBadge } from "@/components/ui/primitives";
import { CodeBlock } from "@/components/ui/code-block";
import { ImageGallery } from "@/components/site/image-gallery";
import { CompareButton } from "@/components/site/compare";
import { PriceLine } from "@/components/site/currency";
import { SensorCard, type SensorCardData } from "@/components/site/cards";
import {
  getCategoryBySlug,
  getManufacturerBySlug,
} from "@/lib/data/catalog";
import { getPriceHistoryForSensor } from "@/lib/data/admin";
import { getRelatedSensors, getSensorBySlug, incrementViews } from "@/lib/data/sensors";
import { formatDate, formatMoney } from "@/lib/utils";
import type { PriceInfo, Sensor } from "@/lib/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const sensor = await getSensorBySlug(slug);
  if (!sensor) return { title: "Sensor not found" };
  return {
    title: sensor.seo?.title || `${sensor.name} — Specs, Pinout, Code & Price`,
    description: sensor.seo?.description || sensor.description,
    keywords: sensor.seo?.keywords?.length ? sensor.seo.keywords : sensor.tags,
    alternates: { canonical: `/sensors/${sensor.slug}` },
    openGraph: {
      title: sensor.name,
      description: sensor.description,
      type: "article",
      images: sensor.images[0]?.url ? [{ url: sensor.images[0].url }] : undefined,
    },
  };
}

function toCard(sensor: Sensor, categoryName: string): SensorCardData {
  return {
    slug: sensor.slug,
    name: sensor.name,
    model: sensor.model,
    description: sensor.description,
    categorySlug: sensor.categorySlug,
    categoryName,
    image: sensor.images[0]?.url ?? null,
    measures: sensor.measures,
    pricing: sensor.pricing,
    verification: sensor.verification,
    featured: sensor.featured,
  };
}

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "specifications", label: "Specifications" },
  { id: "pinout", label: "Pinout & wiring" },
  { id: "code", label: "Code examples" },
  { id: "applications", label: "Applications" },
  { id: "pros-cons", label: "Advantages & limits" },
  { id: "calibration", label: "Calibration & faults" },
  { id: "pricing", label: "Pricing" },
  { id: "alternatives", label: "Alternatives" },
  { id: "sources", label: "Sources" },
];

function PriceInfoBlock({ info, label }: { info: PriceInfo; label: string }) {
  const hasPrice = info?.avg !== null && info?.avg !== undefined;
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3">
      <div className="flex items-center justify-between">
        <span className="text-[10.5px] font-bold uppercase tracking-wide ink-muted">{label}</span>
        <VerificationBadge level={info?.verification ?? "unverified"} />
      </div>
      {hasPrice ? (
        <>
          <p className="mt-1.5 text-lg font-bold text-emerald-700 dark:text-emerald-400">
            {formatMoney(info.avg, info.currency)}
          </p>
          <p className="text-[10.5px] ink-muted">
            Range {formatMoney(info.min, info.currency)} – {formatMoney(info.max, info.currency)}
          </p>
        </>
      ) : (
        <p className="mt-1.5 text-[12.5px] font-medium ink-muted">Price unavailable</p>
      )}
      <p className="mt-2 text-[10px] leading-relaxed ink-muted">
        {info?.source ?? "Not recorded"} · updated {formatDate(info?.updatedAt)}
      </p>
    </div>
  );
}

export default async function SensorDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const sensor = await getSensorBySlug(slug);
  if (!sensor || (sensor.status !== "published" && sensor.status !== "draft")) notFound();

  const [category, manufacturer, related, priceHistory] = await Promise.all([
    getCategoryBySlug(sensor.categorySlug),
    getManufacturerBySlug(sensor.manufacturerSlug),
    getRelatedSensors(sensor, 3),
    getPriceHistoryForSensor(sensor._id).catch(() => []),
  ]);

  void incrementViews(sensor.slug).catch(() => undefined);

  const keySpecs = [
    { label: "Operating voltage", value: sensor.specs.voltage, icon: Zap },
    { label: "Measurement range", value: sensor.specs.range, icon: Gauge },
    { label: "Accuracy", value: sensor.specs.accuracy, icon: ShieldCheck },
    { label: "Resolution", value: sensor.specs.resolution, icon: Layers },
    { label: "Response time", value: sensor.specs.responseTime, icon: Timer },
    { label: "Interface", value: sensor.specs.protocol.join(", ") || "—", icon: Waves },
  ].filter((spec) => spec.value && spec.value !== "Not specified");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: sensor.name,
        model: sensor.model,
        description: sensor.description,
        category: category?.name ?? sensor.categorySlug,
        brand: manufacturer?.name ?? sensor.manufacturerName ?? "Unknown",
        image: sensor.images[0] ? [sensor.images[0].url] : undefined,
        offers:
          sensor.pricing?.bdt?.avg != null
            ? {
                "@type": "AggregateOffer",
                priceCurrency: "BDT",
                lowPrice: sensor.pricing.bdt.min,
                highPrice: sensor.pricing.bdt.max,
                offerCount: Math.max(1, sensor.pricing.bdt.sellers.length),
              }
            : undefined,
        additionalProperty: sensor.specificationTable.slice(0, 12).map((spec) => ({
          "@type": "PropertyValue",
          name: spec.label,
          value: spec.value,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "/" },
          { "@type": "ListItem", position: 2, name: "Sensors", item: "/sensors" },
          { "@type": "ListItem", position: 3, name: sensor.name, item: `/sensors/${sensor.slug}` },
        ],
      },
      ...(sensor.faqs.length
        ? [
            {
              "@type": "FAQPage",
              mainEntity: sensor.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: { "@type": "Answer", text: faq.answer },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="text-[11.5px] ink-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand-600">
          Home
        </Link>{" "}
        /{" "}
        <Link href="/sensors" className="hover:text-brand-600">
          Sensors
        </Link>{" "}
        /{" "}
        <Link href={`/categories/${sensor.categorySlug}`} className="hover:text-brand-600">
          {category?.name ?? sensor.categorySlug}
        </Link>{" "}
        / <span className="text-[var(--ink)]">{sensor.name}</span>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          <div className="grid gap-6 md:grid-cols-[300px_1fr]">
            <ImageGallery images={sensor.images} name={sensor.name} />
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge tone="brand">{category?.name ?? sensor.categorySlug}</Badge>
                <VerificationBadge level={sensor.verification} />
                {sensor.status === "draft" ? <Badge tone="warning">Draft preview</Badge> : null}
              </div>
              <h1 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">{sensor.name}</h1>
              <p className="mt-1 text-[13px] ink-muted">
                Model <span className="font-semibold text-[var(--ink)]">{sensor.model}</span>
                {manufacturer ? (
                  <>
                    {" · "}
                    <Link href={`/manufacturers#${manufacturer.slug}`} className="hover:text-brand-600">
                      {manufacturer.name}
                    </Link>
                  </>
                ) : null}
              </p>
              <p className="mt-3 text-[13.5px] leading-relaxed ink-muted">{sensor.description}</p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <PriceLine pricing={sensor.pricing} />
                <span className="text-[11px] ink-muted">estimated · updated {formatDate(sensor.pricing.bdt.updatedAt)}</span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <CompareButton slug={sensor.slug} variant="full" className="w-auto px-3" />
                {sensor.datasheetUrl ? (
                  <a
                    href={sensor.datasheetUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[12px] font-semibold hover:border-brand-400 hover:text-brand-600"
                  >
                    <FileText className="h-3.5 w-3.5" /> Datasheet
                  </a>
                ) : null}
                {sensor.manufacturerUrl ? (
                  <a
                    href={sensor.manufacturerUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[12px] font-semibold hover:border-brand-400 hover:text-brand-600"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Manufacturer
                  </a>
                ) : null}
              </div>
            </div>
          </div>

          {sensor.safetyNotice ? (
            <Alert tone="warning" title="Safety & accuracy notice" className="mt-6">
              {sensor.safetyNotice}
            </Alert>
          ) : null}

          {keySpecs.length ? (
            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {keySpecs.map((spec) => (
                <div key={spec.label} className="card p-3">
                  <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide ink-muted">
                    <spec.icon className="h-3 w-3" /> {spec.label}
                  </p>
                  <p className="mt-1 text-[12.5px] font-semibold leading-snug">{spec.value}</p>
                </div>
              ))}
            </div>
          ) : null}

          <nav className="sticky top-16 z-20 mt-8 -mx-1 overflow-x-auto border-y border-[var(--border)] bg-[var(--page)]/95 px-1 py-2 backdrop-blur scrollbar-thin">
            <ul className="flex gap-1 text-[11.5px] font-semibold">
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="block whitespace-nowrap rounded-md px-2.5 py-1.5 ink-muted hover:bg-[var(--surface-muted)] hover:text-brand-600">
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* ---------------------------- overview ---------------------------- */}
          <section id="overview" className="scroll-mt-32 pt-8">
            <h2 className="section-title mb-4">Overview</h2>
            <div className="prose-iot text-[13.5px]">
              {sensor.longDescription ? <p>{sensor.longDescription}</p> : null}
              <div className="grid gap-4 sm:grid-cols-2">
                <Card className="p-4">
                  <h3 className="text-[12px] font-bold uppercase tracking-wide ink-muted">What it measures</h3>
                  <ul className="mt-2 space-y-1 text-[13px]">
                    {sensor.measures.length ? (
                      sensor.measures.map((measure) => (
                        <li key={measure} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" /> {measure}
                        </li>
                      ))
                    ) : (
                      <li className="ink-muted">Not specified</li>
                    )}
                  </ul>
                </Card>
                <Card className="p-4">
                  <h3 className="text-[12px] font-bold uppercase tracking-wide ink-muted">Internal technology</h3>
                  <p className="mt-2 text-[13px] leading-relaxed">{sensor.internalTechnology || "Not documented yet."}</p>
                </Card>
              </div>
              <h3>How it works</h3>
              <p>{sensor.workingPrinciple}</p>
              {sensor.connectionTutorial ? (
                <>
                  <h3>Connection tutorial</h3>
                  <p className="whitespace-pre-line">{sensor.connectionTutorial}</p>
                </>
              ) : null}
            </div>
          </section>

          {/* -------------------------- specifications ----------------------- */}
          <section id="specifications" className="scroll-mt-32 pt-10">
            <h2 className="section-title mb-4">Technical specifications</h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              <table className="w-full text-left text-[12.5px]">
                <caption className="sr-only">Technical specifications for {sensor.name}</caption>
                <tbody className="divide-y divide-[var(--border)]">
                  {[
                    { label: "Operating voltage", value: sensor.specs.voltage },
                    { label: "Operating current", value: sensor.specs.current },
                    { label: "Measurement range", value: sensor.specs.range },
                    { label: "Accuracy", value: sensor.specs.accuracy },
                    { label: "Resolution", value: sensor.specs.resolution },
                    { label: "Response time", value: sensor.specs.responseTime },
                    { label: "Operating temperature", value: sensor.specs.operatingTemperature },
                    { label: "Communication protocol", value: sensor.specs.protocol.join(", ") || "—" },
                    { label: "Output type", value: sensor.specs.outputType.join(", ") || "—" },
                    ...sensor.specificationTable,
                  ]
                    .filter((spec) => spec.value && spec.value !== "Not specified in datasheet")
                    .map((spec) => (
                      <tr key={`${spec.label}-${spec.value}`}>
                        <th scope="row" className="w-1/3 bg-[var(--surface-muted)] px-4 py-2.5 font-semibold">
                          {spec.label}
                        </th>
                        <td className="px-4 py-2.5">
                          {spec.value}
                          {"source" in spec && spec.source ? (
                            <span className="ml-1.5 text-[10px] ink-muted">({spec.source})</span>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[11px] ink-muted">
              Specifications are taken from the manufacturer datasheet. Values marked “Not specified” are genuinely not
              documented — we do not invent figures.
            </p>
          </section>

          {/* ----------------------------- pinout ---------------------------- */}
          {sensor.pinConfiguration.length || sensor.wiringNotes ? (
            <section id="pinout" className="scroll-mt-32 pt-10">
              <h2 className="section-title mb-4">Pin configuration &amp; wiring</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {sensor.pinConfiguration.length ? (
                  <Card className="overflow-hidden">
                    <div className="border-b border-[var(--border)] px-4 py-2.5">
                      <p className="flex items-center gap-1.5 text-[12px] font-bold">
                        <PinIcon className="h-3.5 w-3.5" /> Pinout
                      </p>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[320px] text-left text-[12px]">
                        <thead className="bg-[var(--surface-muted)] text-[10px] uppercase tracking-wide ink-muted">
                          <tr>
                            <th className="px-3 py-2">Pin</th>
                            <th className="px-3 py-2">Function</th>
                            <th className="px-3 py-2">Notes</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border)]">
                          {sensor.pinConfiguration.map((pin) => (
                            <tr key={`${pin.pin}-${pin.fn}`}>
                              <td className="px-3 py-2 font-semibold">{pin.pin}</td>
                              <td className="px-3 py-2">{pin.fn}</td>
                              <td className="px-3 py-2 ink-muted">{pin.notes ?? "—"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                ) : null}
                <div className="space-y-3">
                  {sensor.pinoutNotes ? (
                    <Card className="p-4">
                      <p className="text-[12px] font-bold uppercase tracking-wide ink-muted">Pinout notes</p>
                      <p className="mt-2 text-[12.5px] leading-relaxed">{sensor.pinoutNotes}</p>
                    </Card>
                  ) : null}
                  {sensor.wiringNotes ? (
                    <Card className="p-4">
                      <p className="text-[12px] font-bold uppercase tracking-wide ink-muted">Wiring notes</p>
                      <p className="mt-2 text-[12.5px] leading-relaxed">{sensor.wiringNotes}</p>
                    </Card>
                  ) : null}
                  {sensor.compatibleBoards.length ? (
                    <Card className="p-4">
                      <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide ink-muted">
                        <CircuitBoard className="h-3.5 w-3.5" /> Compatible boards
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {sensor.compatibleBoards.map((board) => (
                          <Badge key={board} tone="outline">
                            {board}
                          </Badge>
                        ))}
                      </div>
                    </Card>
                  ) : null}
                </div>
              </div>
              {sensor.wiringDiagram ? (
                <Card className="mt-4 p-4">
                  <p className="text-[12px] font-bold uppercase tracking-wide ink-muted">Wiring diagram</p>
                  <ImageGallery images={[sensor.wiringDiagram]} name={`${sensor.name} wiring diagram`} />
                </Card>
              ) : null}
            </section>
          ) : null}

          {/* ------------------------------ code ----------------------------- */}
          {sensor.codeExamples.length ? (
            <section id="code" className="scroll-mt-32 pt-10">
              <h2 className="section-title mb-4">Code examples</h2>
              <div className="space-y-4">
                {sensor.codeExamples.map((example) => (
                  <div key={`${example.board}-${example.language}`}>
                    <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <Badge tone="brand">{example.board}</Badge>
                      <span className="min-w-0 text-[11px] ink-muted">{example.notes}</span>
                    </div>
                    <CodeBlock code={example.code} language={example.language} title={example.board} />
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* --------------------------- applications ------------------------ */}
          {[
            sensor.useCases.realWorld,
            sensor.useCases.industrial,
            sensor.useCases.homeAutomation,
            sensor.useCases.agriculture,
            sensor.useCases.iotProjects,
          ].some((items) => items.length) ? (
          <section id="applications" className="scroll-mt-32 pt-10">
            <h2 className="section-title mb-4">Applications</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { title: "Real-world", items: sensor.useCases.realWorld, icon: Layers },
                { title: "Industrial", items: sensor.useCases.industrial, icon: ShieldCheck },
                { title: "Home automation", items: sensor.useCases.homeAutomation, icon: BookOpen },
                { title: "Agriculture", items: sensor.useCases.agriculture, icon: Layers },
                { title: "IoT projects", items: sensor.useCases.iotProjects, icon: CircuitBoard },
              ]
                .filter((group) => group.items.length)
                .map((group) => (
                  <Card key={group.title} className="p-4">
                    <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide ink-muted">
                      <group.icon className="h-3.5 w-3.5" /> {group.title}
                    </p>
                    <ul className="mt-2 space-y-1 text-[12.5px]">
                      {group.items.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <ArrowRight className="mt-1 h-3 w-3 shrink-0 text-brand-500" /> {item}
                        </li>
                      ))}
                    </ul>
                  </Card>
                ))}
            </div>
          </section>
          ) : null}

          {/* --------------------------- pros & cons ------------------------- */}
          <section id="pros-cons" className="scroll-mt-32 pt-10">
            <h2 className="section-title mb-4">Advantages &amp; limitations</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Card className="p-4">
                <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide text-emerald-600">
                  <Check className="h-3.5 w-3.5" /> Advantages
                </p>
                <ul className="mt-2 space-y-1.5 text-[12.5px]">
                  {sensor.advantages.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" /> {item}
                    </li>
                  ))}
                </ul>
              </Card>
              <Card className="p-4">
                <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide text-amber-600">
                  <AlertTriangle className="h-3.5 w-3.5" /> Limitations
                </p>
                <ul className="mt-2 space-y-1.5 text-[12.5px]">
                  {sensor.limitations.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" /> {item}
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </section>

          {/* ------------------------- calibration etc ------------------------ */}
          <section id="calibration" className="scroll-mt-32 pt-10">
            <h2 className="section-title mb-4">Calibration &amp; common problems</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="p-4">
                <p className="text-[12px] font-bold uppercase tracking-wide ink-muted">Calibration process</p>
                <p className="mt-2 text-[12.5px] leading-relaxed">{sensor.calibration || "No calibration procedure is documented for this sensor."}</p>
              </Card>
              <Card className="p-4">
                <p className="text-[12px] font-bold uppercase tracking-wide ink-muted">Troubleshooting</p>
                <ul className="mt-2 space-y-3 text-[12.5px]">
                  {sensor.commonProblems.map((item) => (
                    <li key={item.problem}>
                      <p className="font-semibold">{item.problem}</p>
                      <p className="ink-muted">{item.solution}</p>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
            {sensor.faqs.length ? (
              <div className="mt-4 divide-y divide-[var(--border)] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                {sensor.faqs.map((faq) => (
                  <details key={faq.question} className="group px-4 py-3">
                    <summary className="cursor-pointer list-none text-[13px] font-semibold marker:hidden">
                      <span className="flex items-center justify-between gap-2">
                        {faq.question}
                        <span className="text-brand-600 transition-transform group-open:rotate-45">+</span>
                      </span>
                    </summary>
                    <p className="mt-2 text-[12.5px] leading-relaxed ink-muted">{faq.answer}</p>
                  </details>
                ))}
              </div>
            ) : null}
          </section>

          {/* ----------------------------- pricing --------------------------- */}
          <section id="pricing" className="scroll-mt-32 pt-10">
            <h2 className="section-title mb-4">Pricing &amp; sellers</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <PriceInfoBlock info={sensor.pricing.bdt} label="Bangladesh (BDT)" />
              <PriceInfoBlock info={sensor.pricing.usd} label="International (USD)" />
            </div>
            {sensor.pricing.bdt.sellers.length ? (
              <Card className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-[12px]">
                  <thead className="bg-[var(--surface-muted)] text-[10px] uppercase tracking-wide ink-muted">
                    <tr>
                      <th className="px-4 py-2">Seller</th>
                      <th className="px-4 py-2">Price</th>
                      <th className="px-4 py-2">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {sensor.pricing.bdt.sellers.map((seller) => (
                      <tr key={seller.name}>
                        <td className="px-4 py-2">
                          <a href={seller.url} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold text-brand-600 hover:underline">
                            {seller.name}
                          </a>
                        </td>
                        <td className="px-4 py-2">{formatMoney(seller.price, seller.currency)}</td>
                        <td className="px-4 py-2 ink-muted">{formatDate(seller.updatedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            ) : null}
            {priceHistory.length > 1 ? (
              <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <p className="text-[12px] font-bold uppercase tracking-wide ink-muted">Price history</p>
                <ul className="mt-2 grid gap-1 text-[11.5px] sm:grid-cols-2">
                  {priceHistory.slice(-6).map((record) => (
                    <li key={record._id} className="flex items-center justify-between rounded-md bg-[var(--surface-muted)] px-2 py-1">
                      <span>{formatDate(record.capturedAt)}</span>
                      <span className="font-semibold">{formatMoney(record.avg, record.currency)}</span>
                      <span className="ink-muted">{record.source}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <p className="mt-2 flex items-start gap-1.5 text-[11px] ink-muted">
              <Info className="mt-0.5 h-3 w-3 shrink-0" />
              Prices marked “Estimated” are typical street-price ranges compiled from public listings — not quotes.
              Verify with the retailer before ordering.
            </p>
          </section>

          {/* --------------------------- alternatives ------------------------ */}
          <section id="alternatives" className="scroll-mt-32 pt-10">
            <h2 className="section-title mb-4">Alternatives &amp; related sensors</h2>
            {sensor.alternatives.length ? (
              <div className="mb-4 flex flex-wrap items-center gap-1.5">
                <span className="text-[12px] font-semibold ink-muted">Alternative models:</span>
                {sensor.alternatives.map((slug) => (
                  <Link
                    key={slug}
                    href={`/sensors/${slug}`}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11.5px] font-medium hover:border-brand-400 hover:text-brand-600"
                  >
                    {slug.replace(/-/g, " ")}
                  </Link>
                ))}
              </div>
            ) : null}
            {related.length ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {related.map((item) => (
                  <SensorCard key={item.slug} sensor={toCard(item, category?.name ?? item.categorySlug)} compact />
                ))}
              </div>
            ) : null}
          </section>

          {/* ------------------------------ sources -------------------------- */}
          <section id="sources" className="scroll-mt-32 pt-10">
            <h2 className="section-title mb-4">Sources &amp; verification</h2>
            <Card className="p-4">
              <div className="flex flex-wrap items-center gap-2">
                <VerificationBadge level={sensor.verification} />
                <span className="text-[11.5px] ink-muted">
                  Verification reflects whether the listed values were checked against the manufacturer datasheet.
                </span>
              </div>
              <ul className="mt-3 space-y-2 text-[12px]">
                {sensor.sources.map((source) => (
                  <li key={source.label} className="flex items-start gap-2">
                    <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
                    <span>
                      {source.url ? (
                        <a href={source.url} target="_blank" rel="noopener noreferrer nofollow" className="font-medium text-brand-600 hover:underline">
                          {source.label}
                        </a>
                      ) : (
                        <span className="font-medium">{source.label}</span>
                      )}
                      {source.note ? <span className="block text-[11px] ink-muted">{source.note}</span> : null}
                    </span>
                  </li>
                ))}
                {sensor.sources.length === 0 ? <li className="ink-muted">No sources recorded.</li> : null}
              </ul>
              <p className="mt-3 text-[10.5px] ink-muted">
                Last updated {formatDate(sensor.updatedAt)} · {sensor.views} page views.
              </p>
            </Card>
          </section>
        </div>

        {/* ------------------------------ sidebar ----------------------------- */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide ink-muted">Price snapshot</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                {sensor.pricing.bdt.avg != null ? formatMoney(sensor.pricing.bdt.avg, "BDT") : "Unavailable"}
              </span>
              {sensor.pricing.usd.avg != null ? (
                <span className="text-[12px] ink-muted">{formatMoney(sensor.pricing.usd.avg, "USD")}</span>
              ) : null}
            </div>
            <p className="mt-1 text-[10.5px] ink-muted">
              {sensor.pricing.bdt.source} · {formatDate(sensor.pricing.bdt.updatedAt)}
            </p>
            <div className="mt-2">
              <VerificationBadge level={sensor.pricing.bdt.verification} />
            </div>
            {sensor.pricing.bdt.sellers[0] ? (
              <a
                href={sensor.pricing.bdt.sellers[0].url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="mt-3 flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] text-[12px] font-semibold hover:border-brand-400 hover:text-brand-600"
              >
                View at {sensor.pricing.bdt.sellers[0].name} <ExternalLink className="h-3 w-3" />
              </a>
            ) : null}
          </Card>

          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide ink-muted">Quick reference</p>
            <dl className="mt-2 space-y-2 text-[12px]">
              {[
                { label: "Model", value: sensor.model },
                { label: "Voltage", value: sensor.specs.voltage },
                { label: "Interface", value: sensor.specs.protocol.join(", ") || "—" },
                { label: "Output", value: sensor.specs.outputType.join(", ") || "—" },
              ].map((row) => (
                <div key={row.label} className="flex items-start justify-between gap-3">
                  <dt className="ink-muted">{row.label}</dt>
                  <dd className="max-w-[60%] text-right font-medium">{row.value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide ink-muted">Tags</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {sensor.tags.map((tag) => (
                <Link key={tag} href={`/search?q=${encodeURIComponent(tag)}`}>
                  <Badge tone="outline">#{tag}</Badge>
                </Link>
              ))}
            </div>
          </Card>

          <Card className="border-brand-500/20 bg-gradient-to-br from-brand-500/5 to-accent-500/5 p-4">
            <p className="text-[12px] font-bold">Building with this sensor?</p>
            <p className="mt-1 text-[11.5px] ink-muted">
              Compare it against alternatives or open a project guide.
            </p>
            <div className="mt-3 flex flex-col gap-2">
              <ButtonLink href="/compare" size="sm" variant="outline">
                Compare sensors
              </ButtonLink>
              <ButtonLink href="/projects" size="sm">
                Project guides <ArrowRight className="h-3.5 w-3.5" />
              </ButtonLink>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
