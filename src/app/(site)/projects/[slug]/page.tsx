import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Coins, ListChecks, Cpu, Wrench } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";
import { CodeBlock } from "@/components/ui/code-block";
import { Markdown } from "@/components/ui/markdown";
import { getProjectBySlug } from "@/lib/data/content";
import { getBoardBySlug } from "@/lib/data/catalog";
import { getSensorsBySlugs } from "@/lib/data/sensors";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const [sensors, boards] = await Promise.all([
    getSensorsBySlugs(project.sensorSlugs),
    Promise.all(project.boardSlugs.map((boardSlug) => getBoardBySlug(boardSlug))),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> /{" "}
        <Link href="/projects" className="hover:text-brand-600">Projects</Link> /{" "}
        <span className="text-[var(--ink)]">{project.title}</span>
      </nav>

      <header className="mt-3 border-b border-[var(--border)] pb-6">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone={project.difficulty === "beginner" ? "success" : project.difficulty === "advanced" ? "warning" : "brand"}>
            {project.difficulty}
          </Badge>
          <span className="inline-flex items-center gap-1 text-[11.5px] ink-muted">
            <Clock className="h-3 w-3" /> {project.estimatedTime}
          </span>
          <span className="inline-flex items-center gap-1 text-[11.5px] ink-muted">
            <Coins className="h-3 w-3" /> {project.costEstimate}
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{project.title}</h1>
        <p className="mt-1 max-w-3xl text-[13.5px] ink-muted">{project.summary}</p>
      </header>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          <Markdown content={project.description} className="text-[13.5px]" />

          {project.steps.length ? (
            <section className="mt-8">
              <h2 className="section-title mb-4">Build steps</h2>
              <ol className="space-y-3">
                {project.steps.map((step, index) => (
                  <li key={step.title} className="card flex gap-3 p-4">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[12px] font-bold text-white">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-[13px] font-bold">{step.title}</p>
                      <p className="mt-1 text-[12.5px] leading-relaxed ink-muted">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {project.code ? (
            <section className="mt-8">
              <h2 className="section-title mb-4">Code</h2>
              <CodeBlock code={project.code} language={project.codeLanguage ?? "cpp"} title={`${project.title} firmware`} />
            </section>
          ) : null}

          {sensors.length ? (
            <section className="mt-8">
              <h2 className="section-title mb-4">Sensors used</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {sensors.map((sensor) => (
                  <Link key={sensor.slug} href={`/sensors/${sensor.slug}`} className="card flex items-center gap-3 p-3 hover:border-brand-400">
                    <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg bg-white">
                      {sensor.images[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={sensor.images[0].url} alt="" className="h-full w-full object-contain p-0.5" loading="lazy" />
                      ) : (
                        <Cpu className="h-5 w-5 text-brand-500" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[12.5px] font-semibold">{sensor.name}</span>
                      <span className="block truncate text-[10.5px] ink-muted">{sensor.model}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4">
          <Card className="p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ink-muted">
              <Wrench className="h-3.5 w-3.5" /> Bill of materials
            </p>
            <ul className="mt-2 space-y-1.5 text-[12px]">
              {project.components.map((component) => (
                <li key={component} className="flex items-start gap-1.5">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
                  {component}
                </li>
              ))}
            </ul>
          </Card>

          {boards.filter(Boolean).length ? (
            <Card className="p-4">
              <p className="text-[11px] font-bold uppercase tracking-wide ink-muted">Boards</p>
              <ul className="mt-2 space-y-1 text-[12px]">
                {boards.filter(Boolean).map((board) => (
                  <li key={board!.slug}>
                    <Link href={`/boards/${board!.slug}`} className="hover:text-brand-600">{board!.name}</Link>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}

          <Card className="p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ink-muted">
              <ListChecks className="h-3.5 w-3.5" /> Tags
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {project.tags.map((tag) => (
                <Badge key={tag} tone="outline">#{tag}</Badge>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
