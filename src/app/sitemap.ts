import type { MetadataRoute } from "next";
import { listCategories, listManufacturers, listBoards, listCommunicationDevices } from "@/lib/data/catalog";
import { listSensors } from "@/lib/data/sensors";
import { listProjects, listTutorials, listGlossary } from "@/lib/data/content";

export const dynamic = "force-dynamic";

export const revalidate = 0;

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [sensors, categories, boards, communication, projects, tutorials, glossary, manufacturers] = await Promise.all([
    listSensors({ pageSize: 500 }),
    listCategories(),
    listBoards(),
    listCommunicationDevices(),
    listProjects(),
    listTutorials(),
    listGlossary(),
    listManufacturers(),
  ]);

  const staticRoutes = [
    "",
    "/sensors",
    "/categories",
    "/boards",
    "/communication",
    "/projects",
    "/tutorials",
    "/glossary",
    "/manufacturers",
    "/prices",
    "/compare",
    "/about",
    "/contact",
  ].map((path) => ({
    url: `${BASE}${path}`,
    lastModified: new Date(),
    changeFrequency: (path === "" ? "daily" : "weekly") as "daily" | "weekly",
    priority: path === "" ? 1 : 0.7,
  }));

  const dynamicRoutes = [
    ...sensors.items.map((sensor) => ({ url: `${BASE}/sensors/${sensor.slug}`, lastModified: new Date(sensor.updatedAt) })),
    ...categories.map((category) => ({ url: `${BASE}/categories/${category.slug}`, lastModified: new Date(category.updatedAt) })),
    ...boards.map((board) => ({ url: `${BASE}/boards/${board.slug}`, lastModified: new Date(board.updatedAt) })),
    ...communication.map((device) => ({ url: `${BASE}/communication/${device.slug}`, lastModified: new Date(device.updatedAt) })),
    ...projects.map((project) => ({ url: `${BASE}/projects/${project.slug}`, lastModified: new Date(project.updatedAt) })),
    ...tutorials.map((tutorial) => ({ url: `${BASE}/tutorials/${tutorial.slug}`, lastModified: new Date(tutorial.updatedAt) })),
    ...glossary.map((term) => ({ url: `${BASE}/glossary#${term.slug}`, lastModified: new Date(term.updatedAt) })),
    ...manufacturers.map((manufacturer) => ({ url: `${BASE}/manufacturers#${manufacturer.slug}`, lastModified: new Date(manufacturer.updatedAt) })),
  ].map((entry) => ({ ...entry, changeFrequency: "weekly" as const, priority: 0.6 }));

  return [...staticRoutes, ...dynamicRoutes];
}
