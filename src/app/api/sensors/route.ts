import { NextResponse } from "next/server";
import { listSensors, parseSensorQuery } from "@/lib/data/sensors";
import { getCategoryBySlug } from "@/lib/data/catalog";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const raw: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    raw[key] = value;
  });

  const query = parseSensorQuery(raw);
  const result = await listSensors(query);
  const categoryNames = new Map<string, string>();

  const items = await Promise.all(
    result.items.map(async (sensor) => {
      if (!categoryNames.has(sensor.categorySlug)) {
        const category = await getCategoryBySlug(sensor.categorySlug);
        categoryNames.set(sensor.categorySlug, category?.name ?? sensor.categorySlug);
      }
      return {
        slug: sensor.slug,
        name: sensor.name,
        model: sensor.model,
        description: sensor.description,
        categorySlug: sensor.categorySlug,
        categoryName: categoryNames.get(sensor.categorySlug) ?? sensor.categorySlug,
        image: sensor.images[0]?.url ?? null,
        measures: sensor.measures,
        pricing: sensor.pricing,
        verification: sensor.verification,
        updatedAt: sensor.updatedAt,
      };
    }),
  );

  return NextResponse.json({ items, total: result.total, page: result.page, pageSize: result.pageSize, totalPages: result.totalPages });
}
