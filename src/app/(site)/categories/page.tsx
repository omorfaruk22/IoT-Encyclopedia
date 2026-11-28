import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Layers } from "lucide-react";
import { Badge, SectionHeading, EmptyState } from "@/components/ui/primitives";
import { CategoryCard, SensorCard, type SensorCardData } from "@/components/site/cards";
import { CurrencyToggle } from "@/components/site/currency";
import { getCategoryBySlug, listCategories } from "@/lib/data/catalog";
import { getCategorySensorCounts, listSensors } from "@/lib/data/sensors";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Sensor Categories — Every IoT Sensing Family",
    description:
      "Browse IoT sensor categories: temperature and humidity, distance, gas and air quality, motion, soil, health, light, water, pressure, energy, magnetic, sound, safety and industrial.",
  };
}

export default async function CategoriesPage() {
  const [categories, counts] = await Promise.all([listCategories(), getCategorySensorCounts()]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> / <span className="text-[var(--ink)]">Categories</span>
      </nav>
      <header className="mt-3 border-b border-[var(--border)] pb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Sensor Categories</h1>
        <p className="mt-1 max-w-3xl text-[13.5px] ink-muted">
          {categories.length} sensing families covering {Object.values(counts).reduce((sum, value) => sum + value, 0)}{" "}
          documented sensors. Each category explains the underlying technology, selection criteria and common pitfalls.
        </p>
      </header>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <CategoryCard
            key={category.slug}
            name={category.name}
            slug={category.slug}
            description={category.description}
            count={counts[category.slug] ?? 0}
            image={null}
          />
        ))}
      </div>
    </div>
  );
}
