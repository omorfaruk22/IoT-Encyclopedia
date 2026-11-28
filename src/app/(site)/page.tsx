import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Boxes,
  CircuitBoard,
  Cpu,
  Database,
  Gauge,
  Layers,
  Radio,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Badge, ButtonLink, SectionHeading } from "@/components/ui/primitives";
import { SearchBar } from "@/components/site/search-bar";
import { CategoryCard, ProjectCard, SensorCard, SensorThumb, type SensorCardData } from "@/components/site/cards";
import { CurrencyToggle } from "@/components/site/currency";
import { getCategorySensorCounts, getFeaturedSensors, getNewestSensors, getTrendingSensors, listSensors } from "@/lib/data/sensors";
import { listBoards, listCategories, listCommunicationDevices } from "@/lib/data/catalog";
import { listProjects, listTutorials } from "@/lib/data/content";
import { getSettings } from "@/lib/data/admin";
import type { Sensor } from "@/lib/types";

export const revalidate = 120;

function toCard(sensor: Sensor, categoryName: string): SensorCardData {
  return {
    slug: sensor.slug,
    name: sensor.name,
    model: sensor.model,
    description: sensor.description,
    categorySlug: sensor.categorySlug,
    categoryName,
    image: sensor.images.find((image) => image.kind === "product")?.url ?? sensor.images[0]?.url ?? null,
    measures: sensor.measures,
    pricing: sensor.pricing,
    verification: sensor.verification,
    featured: sensor.featured,
  };
}

export default async function HomePage() {
  const [settings, categories, counts, popular, newest, trending, boards, modules, projects, tutorials] =
    await Promise.all([
      getSettings(),
      listCategories(),
      getCategorySensorCounts(),
      getFeaturedSensors(4),
      getNewestSensors(4),
      getTrendingSensors(6),
      listBoards(),
      listCommunicationDevices(),
      listProjects({ limit: 4 }),
      listTutorials({ limit: 3 }),
    ]);

  const categoryNames = new Map(categories.map((category) => [category.slug, category.name]));
  const totalSensors = Object.values(counts).reduce((sum, value) => sum + value, 0);

  const categoryImages = new Map<string, string | null>();
  for (const category of categories) {
    const first = [popular, newest, trending].flat().find((sensor) => sensor.categorySlug === category.slug);
    categoryImages.set(
      category.slug,
      first?.images.find((image) => image.kind === "product")?.url ?? first?.images[0]?.url ?? null,
    );
  }

  const heroDevices = [
    { src: "/images/boards/esp32.jpg", alt: "ESP32 development board", className: "h-36 w-36 sm:h-44 sm:w-44" },
    { src: "/images/sensors/dht22.jpg", alt: "DHT22 humidity sensor", className: "h-24 w-24 sm:h-28 sm:w-28" },
    { src: "/images/sensors/hc-sr04.jpg", alt: "HC-SR04 ultrasonic sensor", className: "h-20 w-20 sm:h-24 sm:w-24" },
    { src: "/images/sensors/mq-135.jpg", alt: "MQ-135 gas sensor", className: "h-20 w-20 sm:h-24 sm:w-24" },
    { src: "/images/boards/raspberry-pi-pico.jpg", alt: "Raspberry Pi Pico", className: "h-20 w-28 sm:h-24 sm:w-32" },
  ];

  return (
    <div>
      {/* ------------------------------- hero ------------------------------- */}
      <section className="hero-glow relative overflow-hidden border-b border-[var(--border)]">
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-40" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl gap-8 px-4 pb-12 pt-9 sm:gap-10 sm:px-6 sm:pb-14 sm:pt-12 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:px-8 lg:pb-20 lg:pt-16">
          <div className="animate-fade-up">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-brand-500/25 bg-brand-500/10 px-2.5 py-1 text-[10.5px] font-semibold text-brand-700 sm:gap-2 sm:px-3 sm:text-[11px] dark:text-brand-300">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-[9px] text-white">🌐</span>
              Global reference &amp; Bangladesh price index
            </span>
            <h1 className="mt-4 text-[1.9rem] font-extrabold leading-[1.1] tracking-tight sm:mt-5 sm:text-4xl md:text-5xl lg:text-[3.4rem]">
              Explore the World of
              <span className="block bg-gradient-to-r from-brand-600 via-brand-500 to-accent-500 bg-clip-text text-transparent">
                IoT Sensors &amp; Devices
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed ink-muted">
              Datasheet-backed specifications, pinouts, wiring diagrams, working code and prices for {totalSensors}+
              sensors, {boards.length} boards and {modules.length} communication modules — built for engineers,
              students and makers.
            </p>

            <div className="mt-7 max-w-xl">
              <SearchBar
                large
                popular={[
                  { label: "DHT22", href: "/sensors/dht22" },
                  { label: "ESP32", href: "/boards/esp32-devkit" },
                  { label: "HC-SR04", href: "/sensors/hc-sr04" },
                  { label: "BME280", href: "/sensors/bme280" },
                  { label: "Raspberry Pi", href: "/boards/raspberry-pi-4" },
                ]}
              />
            </div>

            <dl className="mt-7 grid max-w-xl grid-cols-2 gap-2.5 sm:mt-8 sm:gap-3 lg:grid-cols-4">
              {[
                { label: "Sensors", value: totalSensors, icon: Gauge },
                { label: "Categories", value: categories.length, icon: Layers },
                { label: "Boards", value: boards.length, icon: CircuitBoard },
                { label: "Tutorials", value: tutorials.length, icon: BookOpen },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/70 px-3 py-2.5 backdrop-blur">
                  <dt className="flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-wide ink-muted">
                    <stat.icon className="h-3 w-3" /> {stat.label}
                  </dt>
                  <dd className="mt-0.5 text-xl font-bold">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative hidden lg:block" aria-hidden>
            <div className="relative mx-auto h-[26rem] w-full max-w-md">
              <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-brand-500/20 to-accent-400/25 blur-2xl" />
              <div className="absolute left-1/2 top-1/2 flex h-64 w-64 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[2rem] border border-white/50 bg-white/60 p-3 shadow-[var(--shadow-float)] backdrop-blur-sm dark:border-white/10 dark:bg-navy-900/60">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={heroDevices[0].src} alt={heroDevices[0].alt} className="max-h-full max-w-full object-contain" />
              </div>
              <div className="absolute -left-2 top-4 rotate-[-8deg] rounded-2xl border border-white/60 bg-white/85 p-2 shadow-lg dark:border-white/10 dark:bg-navy-900/85">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={heroDevices[1].src} alt={heroDevices[1].alt} className="h-20 w-20 object-contain" />
              </div>
              <div className="absolute -right-1 top-16 rotate-[7deg] rounded-2xl border border-white/60 bg-white/85 p-2 shadow-lg dark:border-white/10 dark:bg-navy-900/85">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={heroDevices[2].src} alt={heroDevices[2].alt} className="h-16 w-16 object-contain" />
              </div>
              <div className="absolute bottom-6 left-6 rotate-[6deg] rounded-2xl border border-white/60 bg-white/85 p-2 shadow-lg dark:border-white/10 dark:bg-navy-900/85">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={heroDevices[3].src} alt={heroDevices[3].alt} className="h-16 w-16 object-contain" />
              </div>
              <div className="absolute -bottom-2 right-8 rotate-[-5deg] rounded-2xl border border-white/60 bg-white/85 p-2 shadow-lg dark:border-white/10 dark:bg-navy-900/85">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={heroDevices[4].src} alt={heroDevices[4].alt} className="h-14 w-20 object-contain" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------- categories ---------------------------- */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHeading
          title="Browse by Category"
          subtitle="Fourteen sensing families, each with datasheet-backed specifications and real prices."
          action={
            <Link href="/categories" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand-600 hover:underline">
              View all categories <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
          {categories.slice(0, 6).map((category) => (
            <CategoryCard
              key={category.slug}
              name={category.name}
              slug={category.slug}
              description={category.description}
              count={counts[category.slug] ?? 0}
              image={categoryImages.get(category.slug) ?? null}
            />
          ))}
        </div>
      </section>

      {/* --------------------------- popular sensors ------------------------ */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]/60 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="section-heading mb-5">
            <div>
              <h2 className="section-title">Popular Sensors</h2>
              <p className="mt-1 pl-3.5 text-sm ink-muted">The modules engineers reach for first.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <CurrencyToggle className="hidden sm:inline-flex" />
              <ButtonLink href="/sensors" variant="outline" size="sm">
                View all
              </ButtonLink>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {popular.map((sensor) => (
              <SensorCard
                key={sensor.slug}
                sensor={toCard(sensor, categoryNames.get(sensor.categorySlug) ?? sensor.categorySlug)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------ projects ---------------------------- */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHeading
          title="Learn. Build. Innovate."
          subtitle="Project guides that connect sensors, code and real outcomes."
          action={
            <Link href="/projects" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand-600 hover:underline">
              View all projects <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {projects.map((project) => (
            <ProjectCard
              key={project.slug}
              title={project.title}
              slug={project.slug}
              summary={project.summary}
              difficulty={project.difficulty}
              image={project.images[0]?.url ?? null}
            />
          ))}
        </div>
      </section>

      {/* ------------------------------ boards ------------------------------ */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]/60 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            title="Popular IoT Boards"
            subtitle="Pinouts, GPIO limits, voltage and sensor compatibility for every controller."
            action={
              <Link href="/boards" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand-600 hover:underline">
                All boards <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {boards.slice(0, 6).map((board) => (
              <Link
                key={board.slug}
                href={`/boards/${board.slug}`}
                className="card group flex flex-col gap-2 p-3 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)]"
              >
                <div className="flex h-20 items-center justify-center rounded-lg bg-white">
                  {board.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={board.images[0].url} alt={board.name} className="h-full w-full object-contain p-1" loading="lazy" />
                  ) : (
                    <Cpu className="h-8 w-8 text-brand-500" />
                  )}
                </div>
                <p className="text-[12.5px] font-bold leading-tight group-hover:text-brand-600">{board.name}</p>
                <p className="line-clamp-1 text-[10.5px] ink-muted">{board.processor}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------- newest + trending ------------------------ */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <SectionHeading
              title="Recently Added"
              subtitle="Newest references in the library."
              action={
                <Link href="/sensors?sort=newest" className="text-[12.5px] font-semibold text-brand-600 hover:underline">
                  See all
                </Link>
              }
            />
            <div className="grid gap-4 sm:grid-cols-2">
              {newest.map((sensor) => (
                <SensorCard
                  key={sensor.slug}
                  compact
                  sensor={toCard(sensor, categoryNames.get(sensor.categorySlug) ?? sensor.categorySlug)}
                />
              ))}
            </div>
          </div>
          <div>
            <SectionHeading title="Trending" subtitle="Most viewed this month." />
            <div className="card divide-y divide-[var(--border)]">
              {trending.map((sensor, index) => (
                <Link key={sensor.slug} href={`/sensors/${sensor.slug}`} className="flex items-center gap-3 p-3 hover:bg-[var(--surface-muted)]">
                  <span className="w-5 text-center text-[13px] font-bold text-brand-600">{index + 1}</span>
                  <SensorThumb image={sensor.images[0]?.url ?? null} name={sensor.name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-semibold">{sensor.name}</span>
                    <span className="block truncate text-[10.5px] ink-muted">{sensor.model}</span>
                  </span>
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------- communication -------------------------- */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]/60 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            title="Communication Modules"
            subtitle="Wi-Fi, BLE, LoRa, cellular, RFID and industrial buses — with range, frequency and power."
            action={
              <Link href="/communication" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand-600 hover:underline">
                All modules <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {modules.slice(0, 8).map((module) => (
              <Link key={module.slug} href={`/communication/${module.slug}`} className="card group p-4 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[12.5px] font-bold group-hover:text-brand-600">{module.name}</p>
                    <p className="mt-0.5 text-[10.5px] ink-muted">{module.protocol}</p>
                  </div>
                  <Radio className="h-4 w-4 shrink-0 text-brand-500" />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-1.5 text-[10.5px]">
                  <span className="rounded-md bg-[var(--surface-muted)] px-1.5 py-1 ink-muted">Range: {module.range.split("(")[0]}</span>
                  <span className="rounded-md bg-[var(--surface-muted)] px-1.5 py-1 ink-muted">{module.frequency.split("(")[0]}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------- tutorials ---------------------------- */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHeading
          title="Beginner Learning Path"
          subtitle="Start with the fundamentals, then build a working node."
          action={
            <Link href="/tutorials" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand-600 hover:underline">
              All tutorials <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
        <div className="grid gap-4 md:grid-cols-3">
          {tutorials.map((tutorial) => (
            <Link key={tutorial.slug} href={`/tutorials/${tutorial.slug}`} className="card group p-5 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)]">
              <div className="flex items-center gap-2">
                <Badge tone="brand">{tutorial.level}</Badge>
                <span className="text-[11px] ink-muted">{tutorial.duration}</span>
              </div>
              <h3 className="mt-3 text-[15px] font-bold group-hover:text-brand-600">{tutorial.title}</h3>
              <p className="mt-1.5 line-clamp-2 text-[12.5px] ink-muted">{tutorial.summary}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand-600">
                Read tutorial <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ------------------------------ trust ------------------------------ */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-brand-500/20 bg-gradient-to-br from-navy-900 via-navy-800 to-brand-700 px-6 py-10 text-white sm:px-10">
          <div className="pointer-events-none absolute inset-0 grid-lines opacity-20" aria-hidden />
          <div className="relative grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold">
                <Sparkles className="h-3 w-3" /> Data integrity first
              </span>
              <h2 className="mt-3 text-2xl font-bold sm:text-3xl">Every specification is traceable</h2>
              <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-white/75">
                Sensors carry a verification badge, their datasheet source and the date their price was captured.
                Estimated prices are labelled as estimates. Safety-critical claims are qualified — MQ sensors are never
                presented as certified gas alarms.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <ButtonLink href="/about" variant="secondary" size="sm" className="bg-white text-navy-900 hover:bg-white/90">
                  <BadgeCheck className="h-4 w-4" /> How we verify data
                </ButtonLink>
                <ButtonLink href="/sensors" size="sm" className="border border-white/25 bg-white/10 text-white hover:bg-white/20">
                  Browse the library <ArrowRight className="h-4 w-4" />
                </ButtonLink>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Database, label: "MongoDB", value: "Database-driven" },
                { icon: Boxes, label: "CMS", value: "Admin controlled" },
                { icon: Zap, label: "Collection", value: "Approval queue" },
                { icon: Layers, label: "Prices", value: "BDT + USD" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-white/15 bg-white/5 p-3">
                  <item.icon className="h-4 w-4 text-accent-400" />
                  <p className="mt-2 text-[11px] uppercase tracking-wide text-white/60">{item.label}</p>
                  <p className="text-[13px] font-semibold">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
