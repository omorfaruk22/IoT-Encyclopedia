import { NextResponse } from "next/server";
import { getSensorsBySlugs } from "@/lib/data/sensors";
import { getCategoryBySlug } from "@/lib/data/catalog";
import type { Sensor } from "@/lib/types";

export const dynamic = "force-dynamic";

const uniq = (values: string[]) => Array.from(new Set(values.filter(Boolean))).join(", ");

function toCompare(sensor: Sensor, categoryName: string) {
  return {
    slug: sensor.slug,
    name: sensor.name,
    model: sensor.model,
    categoryName,
    image: sensor.images[0]?.url ?? null,
    specs: {
      voltage: sensor.specs.voltage,
      current: sensor.specs.current,
      range: sensor.specs.range,
      accuracy: sensor.specs.accuracy,
      resolution: sensor.specs.resolution,
      protocol: uniq(sensor.specs.protocol ?? []),
      outputType: uniq(sensor.specs.outputType ?? []),
    },
    pricingBdt: sensor.pricing.bdt.avg,
    pricingUsd: sensor.pricing.usd.avg,
    applications: sensor.applications ?? [],
    verification: sensor.pricing.bdt.verification,
    datasheetUrl: sensor.datasheetUrl,
  };
}

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("slugs") ?? "";
  const slugs = raw
    .split(",")
    .map((slug) => slug.trim())
    .filter(Boolean)
    .slice(0, 4);

  if (!slugs.length) return NextResponse.json({ items: [] });

  const sensors = await getSensorsBySlugs(slugs);
  const names = new Map<string, string>();

  const items = await Promise.all(
    sensors.map(async (sensor) => {
      if (!names.has(sensor.categorySlug)) {
        const category = await getCategoryBySlug(sensor.categorySlug);
        names.set(sensor.categorySlug, category?.name ?? sensor.categorySlug);
      }
      return toCompare(sensor, names.get(sensor.categorySlug) ?? sensor.categorySlug);
    }),
  );

  return NextResponse.json({ items });
}
