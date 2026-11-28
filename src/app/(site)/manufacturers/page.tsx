import type { Metadata } from "next";
import Link from "next/link";
import { Building2, MapPin, Globe } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";
import { listManufacturers } from "@/lib/data/catalog";
import { getCategorySensorCounts } from "@/lib/data/sensors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sensor Manufacturers — Who Actually Makes the Part",
  description:
    "Directory of IoT sensor manufacturers: Bosch, Sensirion, Texas Instruments, Honeywell, DFRobot and more, with the parts they make and where they are used.",
};

export default async function ManufacturersPage() {
  const manufacturers = await listManufacturers();
  const counts = await getCategorySensorCounts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> / <span className="text-[var(--ink)]">Manufacturers</span>
      </nav>
      <header className="mt-3 border-b border-[var(--border)] pb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Manufacturers</h1>
        <p className="mt-1 max-w-3xl text-[13.5px] ink-muted">
          The semiconductor and module vendors behind the parts in this encyclopedia. Cheap modules are frequently
          clones — check markings against the manufacturer datasheet.
        </p>
      </header>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {manufacturers.map((manufacturer) => (
          <Card key={manufacturer.slug} className="p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/30">
                <Building2 className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[13.5px] font-bold">{manufacturer.name}</p>
                <p className="flex items-center gap-1 text-[11px] ink-muted">
                  <MapPin className="h-3 w-3" /> {manufacturer.country}
                </p>
              </div>
            </div>
            <p className="mt-2 line-clamp-3 text-[12px] ink-muted">{manufacturer.description}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {manufacturer.specialties.slice(0, 4).map((category) => (
                <Badge key={category} tone="outline">{category}</Badge>
              ))}
            </div>
            {manufacturer.website ? (
              <a
                href={manufacturer.website}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand-600 hover:underline"
              >
                <Globe className="h-3 w-3" /> Official site
              </a>
            ) : null}
          </Card>
        ))}
      </div>
    </div>
  );
}
