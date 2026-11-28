import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Coins, Wrench, Zap } from "lucide-react";
import { Badge, ButtonLink, Card, EmptyState } from "@/components/ui/primitives";
import { CodeBlock } from "@/components/ui/code-block";
import { ProjectCard } from "@/components/site/cards";
import { Markdown } from "@/components/ui/markdown";
import { listProjects, getProjectBySlug } from "@/lib/data/content";
import { getSensorsBySlugs } from "@/lib/data/sensors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "IoT Project Guides — Build Real Sensor Systems",
  description:
    "Step-by-step IoT project guides with wiring, code and calibration: smart home nodes, air quality monitors, irrigation controllers, LoRa networks and energy meters.",
};

export default async function ProjectsPage() {
  const projects = await listProjects();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> / <span className="text-[var(--ink)]">Projects</span>
      </nav>
      <header className="mt-3 border-b border-[var(--border)] pb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">IoT Project Guides</h1>
        <p className="mt-1 max-w-3xl text-[13.5px] ink-muted">
          End-to-end builds with real components, wiring notes, working code and the measurements that keep them
          reliable. Costs are indicative in BDT.
        </p>
      </header>

      {projects.length === 0 ? (
        <EmptyState className="mt-6" title="No projects published yet" description="Project guides appear here as soon as an editor publishes them." />
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
      )}
    </div>
  );
}
