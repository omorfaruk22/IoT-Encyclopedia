import { NextResponse } from "next/server";
import { suggestSensors } from "@/lib/data/sensors";
import { getCategoryBySlug } from "@/lib/data/catalog";
import { rateLimit, clientIp } from "@/lib/auth/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const limited = rateLimit(`suggest:${clientIp(request)}`, 60, 60_000);
  if (!limited.allowed) {
    return NextResponse.json(
      { items: [], error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSeconds) } },
    );
  }

  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (query.length < 2) return NextResponse.json({ items: [] });

  const sensors = await suggestSensors(query, 7);
  const categoryCache = new Map<string, string>();
  const items = [];

  for (const sensor of sensors) {
    let categoryName = sensor.categorySlug;
    if (!categoryCache.has(sensor.categorySlug)) {
      const category = await getCategoryBySlug(sensor.categorySlug);
      categoryCache.set(sensor.categorySlug, category?.name ?? sensor.categorySlug);
    }
    categoryName = categoryCache.get(sensor.categorySlug) ?? categoryName;
    items.push({
      slug: sensor.slug,
      name: sensor.name,
      model: sensor.model,
      categoryName,
      image: sensor.images[0]?.url ?? null,
      measures: sensor.measures.slice(0, 2),
    });
  }

  return NextResponse.json(
    { items },
    { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=120" } },
  );
}
