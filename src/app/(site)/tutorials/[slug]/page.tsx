import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, UserRound } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";
import { Markdown } from "@/components/ui/markdown";
import { getTutorialBySlug } from "@/lib/data/content";
import { getSensorsBySlugs } from "@/lib/data/sensors";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tutorial = await getTutorialBySlug(slug);
  if (!tutorial) return { title: "Tutorial not found" };
  return {
    title: tutorial.title,
    description: tutorial.summary,
    alternates: { canonical: `/tutorials/${tutorial.slug}` },
  };
}

export default async function TutorialDetailPage({ params }: Props) {
  const { slug } = await params;
  const tutorial = await getTutorialBySlug(slug);
  if (!tutorial) notFound();
  const sensors = await getSensorsBySlugs(tutorial.sensorSlugs);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> /{" "}
        <Link href="/tutorials" className="hover:text-brand-600">Tutorials</Link> /{" "}
        <span className="text-[var(--ink)]">{tutorial.title}</span>
      </nav>

      <header className="mt-3 border-b border-[var(--border)] pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="brand">{tutorial.level}</Badge>
          <span className="inline-flex items-center gap-1 text-[11.5px] ink-muted">
            <Clock className="h-3 w-3" /> {tutorial.duration}
          </span>
          <span className="inline-flex items-center gap-1 text-[11.5px] ink-muted">
            <UserRound className="h-3 w-3" /> {tutorial.author}
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{tutorial.title}</h1>
        <p className="mt-1 text-[13.5px] ink-muted">{tutorial.summary}</p>
      </header>

      <article className="mt-6">
        <Markdown content={tutorial.content} className="text-[13.5px]" />
      </article>

      {sensors.length ? (
        <section className="mt-10">
          <h2 className="section-title mb-4">Sensors referenced</h2>
          <div className="flex flex-wrap gap-2">
            {sensors.map((sensor) => (
              <Link key={sensor.slug} href={`/sensors/${sensor.slug}`}>
                <Card className="px-3 py-2 text-[12px] font-medium hover:border-brand-400">
                  {sensor.name} <span className="ink-muted">· {sensor.model}</span>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-10 flex flex-wrap gap-2">
        {tutorial.topics.map((topic) => (
          <Badge key={topic} tone="outline">#{topic}</Badge>
        ))}
      </div>
    </div>
  );
}
