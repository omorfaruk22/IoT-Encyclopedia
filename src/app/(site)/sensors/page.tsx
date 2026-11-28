import type { Metadata } from "next";
import Link from "next/link";
import { LayoutGrid, ListFilter, SearchX } from "lucide-react";
import { Badge, ButtonLink, EmptyState } from "@/components/ui/primitives";
import { Pagination } from "@/components/ui/pagination";
import { FilterPanel, type FacetData } from "@/components/site/filter-panel";
import { SensorCard, type SensorCardData } from "@/components/site/cards";
import { CurrencyToggle } from "@/components/site/currency";
import { SearchBar } from "@/components/site/search-bar";
import { getSensorFacets, listSensors, parseSensorQuery, type SensorSort } from "@/lib/data/sensors";
import { listCategories } from "@/lib/data/catalog";
import type { Sensor } from "@/lib/types";
import { getI18n } from "@/lib/i18n/server";
import type { TranslationKey } from "@/lib/i18n/dictionary";

export const metadata: Metadata = {
  title: "All IoT Sensors — Specifications, Pinouts & Prices",
  description:
    "Browse every sensor in the encyclopedia with filters for category, manufacturer, protocol, voltage, output type and price.",
};

export const dynamic = "force-dynamic";

const SORT_KEYS = [
  { value: "popular", key: "catalogue.sortPopular" },
  { value: "newest", key: "catalogue.sortNewest" },
  { value: "name", key: "catalogue.sortName" },
  { value: "price-asc", key: "catalogue.sortPriceAsc" },
  { value: "price-desc", key: "catalogue.sortPriceDesc" },
] as const satisfies readonly { value: SensorSort; key: TranslationKey }[];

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

export default async function SensorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { t } = await getI18n();
  const params = await searchParams;
  const query = parseSensorQuery(params);
  const [result, facets, categories] = await Promise.all([
    listSensors({ ...query, pageSize: 12 }),
    getSensorFacets(),
    listCategories(),
  ]);

  const categoryNames = Object.fromEntries(categories.map((category) => [category.slug, category.name]));
  const facetData: FacetData = {
    categories: facets.categories.map((category) => ({
      ...category,
      name: categoryNames[category.slug] ?? category.slug,
    })),
    manufacturers: facets.manufacturers,
    protocols: facets.protocols,
    outputTypes: facets.outputTypes,
    price: facets.price,
    total: facets.total,
  };

  const buildHref = (page: number) => {
    const next = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (key === "page") continue;
      if (Array.isArray(value)) value.forEach((item) => next.append(key, item));
      else if (value) next.set(key, value);
    }
    next.set("page", String(page));
    return `/sensors?${next.toString()}`;
  };

  const activeChips: { label: string; href: string }[] = [];
  const removeParam = (key: string, value?: string) => {
    const next = new URLSearchParams();
    for (const [entryKey, entryValue] of Object.entries(params)) {
      if (entryKey === key) {
        if (value && typeof entryValue === "string") {
          const remaining = entryValue.split(",").filter((item) => item !== value);
          if (remaining.length) next.set(key, remaining.join(","));
        }
        continue;
      }
      if (Array.isArray(entryValue)) entryValue.forEach((item) => next.append(entryKey, item));
      else if (entryValue) next.set(entryKey, entryValue);
    }
    return `/sensors${next.toString() ? `?${next.toString()}` : ""}`;
  };
  for (const key of ["category", "manufacturer", "protocol", "outputType"] as const) {
    const raw = params[key];
    if (!raw) continue;
    const value = Array.isArray(raw) ? raw[0] : raw;
    value.split(",").filter(Boolean).forEach((item) => {
      const label = key === "category" ? categoryNames[item] ?? item : item;
      activeChips.push({ label, href: removeParam(key, item) });
    });
  }
  for (const key of ["voltage", "verification", "priceMin", "priceMax", "q"] as const) {
    const raw = params[key];
    if (!raw) continue;
    const value = Array.isArray(raw) ? raw[0] : raw;
    activeChips.push({ label: `${key}: ${value}`, href: removeParam(key) });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand-600">
          {t("nav.home")}
        </Link>{" "}
        / <span className="text-[var(--ink)]">{t("common.sensors")}</span>
      </nav>

      <header className="mt-3 flex flex-col gap-4 border-b border-[var(--border)] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{t("catalogue.title")}</h1>
          <p className="mt-1 max-w-2xl text-[13.5px] ink-muted">
            {t("catalogue.subtitle", { count: facets.total, categories: facets.categories.length })}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {facets.outputTypes.map((type) => (
              <Badge key={type.value} tone="outline">
                {type.value}: {type.count}
              </Badge>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <CurrencyToggle />
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <div>
          <FilterPanel facets={facetData} categoryNames={categoryNames} />
        </div>

        <section aria-label="Sensor results">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-md">
              <SearchBar placeholder={t("catalogue.searchPlaceholder")} />
            </div>
            <form action="/sensors" method="get" className="flex flex-wrap items-center gap-2">
              {Object.entries(params).map(([key, value]) =>
                key !== "sort" && key !== "page" && typeof value === "string" ? (
                  <input key={key} type="hidden" name={key} value={value} />
                ) : null,
              )}
              <label htmlFor="sort" className="text-[11px] font-semibold uppercase tracking-wide ink-muted">
                {t("common.sort")}
              </label>
              <select
                id="sort"
                name="sort"
                defaultValue={query.sort}
                className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[12px]"
              >
                {SORT_KEYS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {t(option.key)}
                  </option>
                ))}
              </select>
              <button type="submit" className="h-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[12px] font-semibold hover:border-brand-400 sm:h-9">
                {t("common.apply")}
              </button>
            </form>
          </div>

          {activeChips.length ? (
            <div className="mb-4 flex flex-wrap items-center gap-1.5">
              <span className="flex items-center gap-1 text-[11px] font-semibold ink-muted">
                <ListFilter className="h-3 w-3" /> {t("common.active")}:
              </span>
              {activeChips.map((chip) => (
                <Link
                  key={`${chip.label}-${chip.href}`}
                  href={chip.href}
                  className="rounded-full border border-brand-500/30 bg-brand-500/10 px-2.5 py-1 text-[11px] font-medium text-brand-700 hover:bg-brand-500/20 dark:text-brand-300"
                >
                  {chip.label} ×
                </Link>
              ))}
            </div>
          ) : null}

          <p className="mb-3 text-[11.5px] ink-muted">
            {t("catalogue.showing", {
              count: result.items.length,
              total: result.total,
              page: result.page,
              pages: result.totalPages,
            })}
          </p>

          {result.items.length === 0 ? (
            <EmptyState
              icon={<SearchX className="h-6 w-6" />}
              title={t("catalogue.noResults")}
              description={t("catalogue.noResultsHint")}
              action={
                <div className="flex gap-2">
                  <ButtonLink href="/sensors" variant="outline" size="sm">
                    {t("catalogue.resetFilters")}
                  </ButtonLink>
                  <ButtonLink href="/categories" size="sm">
                    <LayoutGrid className="h-4 w-4" /> {t("catalogue.browseCategories")}
                  </ButtonLink>
                </div>
              }
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {result.items.map((sensor) => (
                <SensorCard
                  key={sensor.slug}
                  sensor={toCard(sensor, categoryNames[sensor.categorySlug] ?? sensor.categorySlug)}
                />
              ))}
            </div>
          )}

          <Pagination page={result.page} totalPages={result.totalPages} buildHref={buildHref} className="mt-8" />
        </section>
      </div>
    </div>
  );
}
