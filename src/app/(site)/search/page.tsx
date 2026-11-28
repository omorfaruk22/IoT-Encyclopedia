import type { Metadata } from "next";
import Link from "next/link";
import { FileText, BookOpen, Cpu, BookMarked } from "lucide-react";
import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import { Pagination } from "@/components/ui/pagination";
import { SearchBar } from "@/components/site/search-bar";
import { SensorCard, type SensorCardData } from "@/components/site/cards";
import { listSensors } from "@/lib/data/sensors";
import { listGlossary, listProjects, listTutorials } from "@/lib/data/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search",
  description: "Search sensors, projects, tutorials and glossary terms across the IoT Encyclopedia.",
  robots: { index: false },
};

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const matches = (haystack: string, needle: string) => haystack.toLowerCase().includes(needle);

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
  const raw = params.q;
  const query = (Array.isArray(raw) ? raw[0] : raw ?? "").trim();
  const page = Number(Array.isArray(params.page) ? params.page[0] : params.page ?? 1) || 1;
  const needle = query.toLowerCase();

  const [sensorResult, projects, tutorials, glossary] = await Promise.all([
    query.length >= 2 ? listSensors({ q: query, page, pageSize: 12 }) : Promise.resolve(null),
    listProjects(),
    listTutorials(),
    listGlossary(),
  ]);

  const projectHits = needle
    ? projects.filter((project) => matches(`${project.title} ${project.summary} ${project.tags.join(" ")}`, needle))
    : [];
  const tutorialHits = needle
    ? tutorials.filter((tutorial) => matches(`${tutorial.title} ${tutorial.summary} ${tutorial.topics.join(" ")}`, needle))
    : [];
  const glossaryHits = needle
    ? glossary.filter((term) => matches(`${term.term} ${term.definition}`, needle)).slice(0, 8)
    : [];

  const totalHits = (sensorResult?.total ?? 0) + projectHits.length + tutorialHits.length + glossaryHits.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> / <span className="text-[var(--ink)]">Search</span>
      </nav>
      <header className="mt-3 border-b border-[var(--border)] pb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Search the encyclopedia</h1>
        <div className="mt-4 max-w-2xl">
          <SearchBar defaultValue={query} autoFocus={!query} />
        </div>
        {query ? (
          <p className="mt-3 text-[12.5px] ink-muted">
            {totalHits} result{totalHits === 1 ? "" : "s"} for <span className="font-semibold text-[var(--ink)]">“{query}”</span>
          </p>
        ) : null}
      </header>

      {!query ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: "/sensors", label: "Sensor library", detail: "39 documented parts" },
            { href: "/projects", label: "Project guides", detail: "Wiring, code, calibration" },
            { href: "/tutorials", label: "Tutorials", detail: "Datasheets, buses, power" },
            { href: "/glossary", label: "Glossary", detail: "46 plain-language terms" },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="card p-4 hover:border-brand-400">
              <p className="text-[13px] font-bold">{item.label}</p>
              <p className="mt-0.5 text-[11.5px] ink-muted">{item.detail}</p>
            </Link>
          ))}
        </div>
      ) : totalHits === 0 ? (
        <EmptyState
          className="mt-6"
          title="Nothing matched"
          description="Try a model number (DHT22, MQ-135), a measurement (humidity, CO₂) or a protocol (I²C, LoRa)."
        />
      ) : (
        <div className="mt-6 space-y-8">
          {sensorResult && sensorResult.items.length > 0 ? (
            <section>
              <h2 className="section-title mb-3 flex items-center gap-2">
                <Cpu className="h-4 w-4" /> Sensors ({sensorResult.total})
              </h2>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {sensorResult.items.map((sensor) => (
                  <SensorCard
                    key={sensor.slug}
                    sensor={{
                      slug: sensor.slug,
                      name: sensor.name,
                      model: sensor.model,
                      description: sensor.description,
                      categorySlug: sensor.categorySlug,
                      categoryName: sensor.categorySlug,
                      image: sensor.images[0]?.url ?? null,
                      measures: sensor.measures,
                      pricing: sensor.pricing,
                      verification: sensor.verification,
                    } satisfies SensorCardData}
                  />
                ))}
              </div>
              <Pagination
                page={sensorResult.page}
                totalPages={sensorResult.totalPages}
                buildHref={(p) => `/search?q=${encodeURIComponent(query)}&page=${p}`}
                className="mt-4"
              />
            </section>
          ) : null}

          {projectHits.length ? (
            <section>
              <h2 className="section-title mb-3 flex items-center gap-2">
                <FileText className="h-4 w-4" /> Projects ({projectHits.length})
              </h2>
              <div className="grid gap-3 md:grid-cols-2">
                {projectHits.map((project) => (
                  <Link key={project.slug} href={`/projects/${project.slug}`} className="card p-4 hover:border-brand-400">
                    <p className="text-[13px] font-semibold">{project.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-[12px] ink-muted">{project.summary}</p>
                    <Badge tone="outline" className="mt-2">{project.difficulty}</Badge>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {tutorialHits.length ? (
            <section>
              <h2 className="section-title mb-3 flex items-center gap-2">
                <BookOpen className="h-4 w-4" /> Tutorials ({tutorialHits.length})
              </h2>
              <div className="grid gap-3 md:grid-cols-2">
                {tutorialHits.map((tutorial) => (
                  <Link key={tutorial.slug} href={`/tutorials/${tutorial.slug}`} className="card p-4 hover:border-brand-400">
                    <p className="text-[13px] font-semibold">{tutorial.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-[12px] ink-muted">{tutorial.summary}</p>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {glossaryHits.length ? (
            <section>
              <h2 className="section-title mb-3 flex items-center gap-2">
                <BookMarked className="h-4 w-4" /> Glossary
              </h2>
              <div className="grid gap-3 md:grid-cols-2">
                {glossaryHits.map((term) => (
                  <Card key={term.slug} className="p-4">
                    <p className="text-[13px] font-semibold">{term.term}</p>
                    <p className="mt-0.5 line-clamp-3 text-[12px] ink-muted">{term.definition}</p>
                  </Card>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
