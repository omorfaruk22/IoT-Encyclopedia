"use client";

import Link from "next/link";
import { ArrowRight, CircuitBoard, Cpu, Layers, Radio, Thermometer } from "lucide-react";
import { Badge, VerificationBadge } from "@/components/ui/primitives";
import { useI18n } from "./i18n-provider";
import { PriceLine } from "./currency";
import { CompareButton } from "./compare";
import { cn, truncate } from "@/lib/utils";
import type { PriceInfo, VerificationLevel } from "@/lib/types";

export interface SensorCardData {
  slug: string;
  name: string;
  model: string;
  description: string;
  categorySlug: string;
  categoryName: string;
  image: string | null;
  measures: string[];
  pricing: { bdt: PriceInfo; usd: PriceInfo } | undefined;
  verification: VerificationLevel;
  featured?: boolean;
}

export function SensorThumb({
  image,
  name,
  className,
  size = "md",
}: {
  image: string | null;
  name: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const { t } = useI18n();
  const box = size === "lg" ? "h-44 w-full" : size === "sm" ? "h-12 w-12" : "h-28 w-28";
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-white",
        box,
        className,
      )}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={name} className="h-full w-full object-contain p-1" loading="lazy" decoding="async" />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-gradient-to-br from-navy-50 to-brand-100 text-brand-700/70 dark:from-navy-900 dark:to-navy-800 dark:text-brand-300/70">
          <CircuitBoard className="h-1/3 w-1/3" />
          <span className="px-2 text-center text-[9px] font-medium uppercase tracking-wide">{t("common.photoPending")}</span>
        </div>
      )}
    </div>
  );
}

export function SensorCard({ sensor, compact = false }: { sensor: SensorCardData; compact?: boolean }) {
  const { t } = useI18n();
  return (
    <article className="card group flex flex-col gap-4 p-4 transition-shadow hover:shadow-[var(--shadow-float)]">
      <div className="flex gap-4">
        <Link href={`/sensors/${sensor.slug}`} aria-label={sensor.name}>
          <SensorThumb image={sensor.image} name={sensor.name} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link href={`/sensors/${sensor.slug}`} className="block truncate text-[15px] font-bold hover:text-brand-600">
                {sensor.name}
              </Link>
              <p className="truncate text-[12px] ink-muted">
                {sensor.model} · {sensor.categoryName}
              </p>
            </div>
            {sensor.featured ? <Badge tone="accent">Popular</Badge> : null}
          </div>
          {!compact ? (
            <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed ink-muted">{truncate(sensor.description, 110)}</p>
          ) : null}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Badge tone="brand">{sensor.categoryName}</Badge>
            {sensor.measures.slice(0, 1).map((measure) => (
              <Badge key={measure} tone="neutral">
                {measure}
              </Badge>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
        <div className="min-w-0">
          <PriceLine pricing={sensor.pricing} />
          <div className="mt-1">
            <VerificationBadge level={sensor.verification} />
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <CompareButton slug={sensor.slug} />
          <Link
            href={`/sensors/${sensor.slug}`}
            className="inline-flex h-9 items-center gap-1 rounded-lg bg-brand-600 px-3 text-[12px] font-semibold text-white transition-colors hover:bg-brand-700"
          >
            {t("common.details")}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

const categoryIcons: Record<string, typeof Thermometer> = {
  "temperature-humidity": Thermometer,
  "distance-proximity": Radio,
  "gas-air-quality": Layers,
  "motion-orientation": Cpu,
  "soil-agriculture": Layers,
  "health-biomedical": Cpu,
  "light-optical": Thermometer,
  "water-quality": Layers,
  "pressure-flow-level": Layers,
  "electrical-energy": Cpu,
  "magnetic-position": Cpu,
  "sound-vibration": Radio,
  "safety-detection": Layers,
  industrial: Layers,
};

export function CategoryCard({
  name,
  slug,
  description,
  count,
  image,
}: {
  name: string;
  slug: string;
  description: string;
  count: number;
  image: string | null;
}) {
  const Icon = categoryIcons[slug] ?? Cpu;
  return (
    <Link
      href={`/categories/${slug}`}
      className="card group flex items-center gap-3 p-3.5 transition-all hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-[var(--shadow-float)]"
    >
      <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-navy-50 to-brand-100 text-brand-700 dark:from-navy-900 dark:to-navy-800 dark:text-brand-300">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="h-full w-full object-contain p-1" loading="lazy" />
        ) : (
          <Icon className="h-6 w-6" />
        )}
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] font-bold leading-tight group-hover:text-brand-600">{name}</span>
        <span className="mt-0.5 block line-clamp-2 text-[11px] leading-snug ink-muted">{description}</span>
        <span className="mt-1 block text-[10.5px] font-semibold uppercase tracking-wide text-brand-600">
          {count} {count === 1 ? "sensor" : "sensors"}
        </span>
      </span>
    </Link>
  );
}

export function BoardCard({
  name,
  slug,
  processor,
  connectivity,
  image,
}: {
  name: string;
  slug: string;
  processor: string;
  connectivity: string[];
  image: string | null;
}) {
  return (
    <Link href={`/boards/${slug}`} className="card group flex flex-col gap-3 p-4 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)]">
      <div className="flex h-24 items-center justify-center overflow-hidden rounded-lg bg-white">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={name} className="h-full w-full object-contain p-1" loading="lazy" />
        ) : (
          <CircuitBoard className="h-8 w-8 text-brand-500" />
        )}
      </div>
      <div>
        <p className="text-[13.5px] font-bold group-hover:text-brand-600">{name}</p>
        <p className="mt-0.5 line-clamp-1 text-[11px] ink-muted">{processor}</p>
      </div>
      <div className="mt-auto flex flex-wrap gap-1">
        {connectivity.slice(0, 2).map((item) => (
          <Badge key={item} tone="brand">
            {item}
          </Badge>
        ))}
      </div>
    </Link>
  );
}

export function ProjectCard({
  title,
  slug,
  summary,
  difficulty,
  image,
}: {
  title: string;
  slug: string;
  summary: string;
  difficulty: string;
  image: string | null;
}) {
  const tone = difficulty === "beginner" ? "success" : difficulty === "intermediate" ? "brand" : "warning";
  return (
    <Link href={`/projects/${slug}`} className="card group overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)]">
      <div className="relative h-32 overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-brand-700">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={title} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="grid-lines flex h-full w-full items-center justify-center">
            <Cpu className="h-10 w-10 text-white/40" />
          </div>
        )}
        <span className="absolute left-3 top-3">
          <Badge tone={tone as "success" | "brand" | "warning"}>{difficulty}</Badge>
        </span>
      </div>
      <div className="p-4">
        <p className="text-[13.5px] font-bold group-hover:text-brand-600">{title}</p>
        <p className="mt-1 line-clamp-2 text-[12px] ink-muted">{summary}</p>
        <span className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand-600">
          View project <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </Link>
  );
}
