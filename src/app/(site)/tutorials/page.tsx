import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";
import { Markdown } from "@/components/ui/markdown";
import { getTutorialBySlug, listTutorials } from "@/lib/data/content";
import { getSensorsBySlugs } from "@/lib/data/sensors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "IoT Tutorials & Fundamentals",
  description:
    "Learn to read datasheets, choose between I²C/SPI/UART, calibrate analog sensors, budget battery power and deploy MongoDB-backed IoT platforms.",
};

export default async function TutorialsPage() {
  const tutorials = await listTutorials();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> / <span className="text-[var(--ink)]">Tutorials</span>
      </nav>
      <header className="mt-3 border-b border-[var(--border)] pb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Tutorials &amp; Fundamentals</h1>
        <p className="mt-1 max-w-3xl text-[13.5px] ink-muted">
          Practical guides written for people who have to make the wiring, calibration and deployment decisions.
        </p>
      </header>
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tutorials.map((tutorial) => (
          <Link key={tutorial.slug} href={`/tutorials/${tutorial.slug}`} className="card group flex flex-col p-5 hover:border-brand-400">
            <div className="flex items-center gap-2">
              <Badge tone="brand">{tutorial.level}</Badge>
              <span className="inline-flex items-center gap-1 text-[11px] ink-muted">
                <Clock className="h-3 w-3" /> {tutorial.duration}
              </span>
            </div>
            <h2 className="mt-3 text-[15px] font-bold group-hover:text-brand-600">{tutorial.title}</h2>
            <p className="mt-1.5 line-clamp-3 text-[12.5px] ink-muted">{tutorial.summary}</p>
            <div className="mt-auto flex items-center justify-between pt-4 text-[11px]">
              <span className="ink-muted">{tutorial.author}</span>
              <span className="inline-flex items-center gap-1 font-semibold text-brand-600">
                Read <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
