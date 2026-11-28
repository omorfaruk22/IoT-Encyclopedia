import { NextResponse } from "next/server";
import { listSensors, parseSensorQuery } from "@/lib/data/sensors";
import { getCategoryBySlug } from "@/lib/data/catalog";

export const dynamic = "force-dynamic";

/** Query parameters the catalogue understands; anything else is a client bug. */
const ALLOWED_PARAMS = [
  "q",
  "category",
  "manufacturer",
  "protocol",
  "outputType",
  "voltage",
  "priceMin",
  "priceMax",
  "tag",
  "verification",
  "sort",
  "page",
  "pageSize",
] as const;

/** Hard cap so one request cannot pull the whole catalogue. */
const MAX_PAGE_SIZE = 48;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const raw: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    raw[key] = value;
  });

  const unknown = Object.keys(raw).filter((key) => !(ALLOWED_PARAMS as readonly string[]).includes(key));
  if (unknown.length > 0) {
    return NextResponse.json(
      {
        error: `Unknown query parameter${unknown.length > 1 ? "s" : ""}: ${unknown.join(", ")}`,
        code: "unknown_parameter",
        allowed: ALLOWED_PARAMS,
      },
      { status: 400 },
    );
  }

  const requestedSize = Number(raw.pageSize);
  const pageSize =
    Number.isFinite(requestedSize) && requestedSize > 0 ? Math.min(MAX_PAGE_SIZE, Math.floor(requestedSize)) : 12;
  const query = { ...parseSensorQuery(raw), pageSize };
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

  return NextResponse.json({
    items,
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
    maxPageSize: MAX_PAGE_SIZE,
    totalPages: result.totalPages,
  });
}
