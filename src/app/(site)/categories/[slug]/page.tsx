import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Layers } from "lucide-react";
import { Badge, ButtonLink, EmptyState } from "@/components/ui/primitives";
import { Pagination } from "@/components/ui/pagination";
import { SensorCard, type SensorCardData } from "@/components/site/cards";
import { CurrencyToggle } from "@/components/site/currency";
import { getCategoryBySlug } from "@/lib/data/catalog";
import { listSensors } from "@/lib/data/sensors";
import type { Sensor } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Category not found" };
  return {
    title: category.seo?.title ?? `${category.name} Sensors`,
    description: category.seo?.description ?? category.description,
    alternates: { canonical: `/categories/${category.slug}` },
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

export default async function CategoryDetailPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const page = Number(Array.isArray(query.page) ? query.page[0] : query.page ?? 1) || 1;
  const result = await listSensors({ category: [category.slug], page, pageSize: 12 });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> /{" "}
        <Link href="/categories" className="hover:text-brand-600">Categories</Link> /{" "}
        <span className="text-[var(--ink)]">{category.name}</span>
      </nav>

      <header className="mt-3 grid gap-4 border-b border-[var(--border)] pb-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <Badge tone="brand">{result.total} sensors</Badge>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{category.name}</h1>
          <p className="mt-2 max-w-3xl text-[13.5px] leading-relaxed ink-muted">{category.longDescription ?? category.description}</p>
        </div>
        <div className="flex flex-col items-start gap-2 lg:items-end">
          <CurrencyToggle />
          <ButtonLink href={`/sensors?category=${category.slug}`} variant="outline" size="sm">
            Filter in full library <ArrowRight className="h-3.5 w-3.5" />
          </ButtonLink>
        </div>
      </header>

      {result.items.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={<Layers className="h-6 w-6" />}
          title="No sensors published in this category yet"
          description="New references are added through the admin dashboard and appear here as soon as they are published."
          action={<ButtonLink href="/sensors" size="sm">Browse all sensors</ButtonLink>}
        />
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {result.items.map((sensor) => (
            <SensorCard key={sensor.slug} sensor={toCard(sensor, category.name)} />
          ))}
        </div>
      )}

      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        buildHref={(p) => `/categories/${category.slug}?page=${p}`}
        className="mt-8"
      />
    </div>
  );
}
