import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CircuitBoard, ExternalLink, FileText, Gauge, Layers, Zap } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";
import { ImageGallery } from "@/components/site/image-gallery";
import { getBoardBySlug, getManufacturerBySlug, listCategories } from "@/lib/data/catalog";
import { formatDate, formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const board = await getBoardBySlug(slug);
  if (!board) return { title: "Board not found" };
  return {
    title: `${board.name} — Pinout, Specs & Sensor Compatibility`,
    description: board.description,
    alternates: { canonical: `/boards/${board.slug}` },
  };
}

export default async function BoardDetailPage({ params }: Props) {
  const { slug } = await params;
  const board = await getBoardBySlug(slug);
  if (!board) notFound();

  const [manufacturer, categories] = await Promise.all([
    getManufacturerBySlug(board.manufacturerSlug),
    listCategories(),
  ]);
  const compatible = categories.filter((category) => board.compatibleCategories.includes(category.slug));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> /{" "}
        <Link href="/boards" className="hover:text-brand-600">Boards</Link> /{" "}
        <span className="text-[var(--ink)]">{board.name}</span>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="grid gap-6 md:grid-cols-[280px_1fr]">
            <ImageGallery images={board.images} name={board.name} />
            <div>
              <Badge tone="brand">{board.kind.replace(/-/g, " ")}</Badge>
              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{board.name}</h1>
              <p className="mt-1 text-[13px] ink-muted">
                {manufacturer?.name ?? board.manufacturerSlug} · {board.processor}
              </p>
              <p className="mt-3 text-[13.5px] leading-relaxed ink-muted">{board.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {board.officialUrl ? (
                  <a href={board.officialUrl} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 text-[12px] font-semibold hover:border-brand-400 hover:text-brand-600">
                    <ExternalLink className="h-3.5 w-3.5" /> Product page
                  </a>
                ) : null}
                {board.datasheetUrl ? (
                  <a href={board.datasheetUrl} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 text-[12px] font-semibold hover:border-brand-400 hover:text-brand-600">
                    <FileText className="h-3.5 w-3.5" /> Datasheet
                  </a>
                ) : null}
              </div>
            </div>
          </div>

          {board.longDescription ? <p className="mt-6 text-[13.5px] leading-relaxed ink-muted">{board.longDescription}</p> : null}

          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: "Logic voltage", value: board.voltage, icon: Zap },
              { label: "GPIO count", value: board.gpioCount ?? "—", icon: CircuitBoard },
              { label: "Clock", value: board.clockSpeed, icon: Gauge },
              { label: "Memory", value: board.memory, icon: Layers },
            ].map((item) => (
              <Card key={item.label} className="p-3">
                <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide ink-muted">
                  <item.icon className="h-3 w-3" /> {item.label}
                </p>
                <p className="mt-1 text-[12.5px] font-semibold">{item.value}</p>
              </Card>
            ))}
          </div>

          <section className="mt-8">
            <h2 className="section-title mb-4">Pinout &amp; GPIO notes</h2>
            <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              <table className="w-full text-left text-[12px]">
                <thead className="bg-[var(--surface-muted)] text-[10px] uppercase tracking-wide ink-muted">
                  <tr>
                    <th className="px-4 py-2">Pin</th>
                    <th className="px-4 py-2">Function</th>
                    <th className="px-4 py-2">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {board.pinout.map((pin) => (
                    <tr key={`${pin.pin}-${pin.fn}`}>
                      <td className="px-4 py-2 font-semibold">{pin.pin}</td>
                      <td className="px-4 py-2">{pin.fn}</td>
                      <td className="px-4 py-2 ink-muted">{pin.notes ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-8 grid gap-4 md:grid-cols-2">
            <Card className="p-4">
              <h2 className="text-[12px] font-bold uppercase tracking-wide ink-muted">Specifications</h2>
              <dl className="mt-2 space-y-2 text-[12.5px]">
                {board.specs.map((spec) => (
                  <div key={spec.label} className="flex justify-between gap-3">
                    <dt className="ink-muted">{spec.label}</dt>
                    <dd className="text-right font-medium">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </Card>
            <Card className="p-4">
              <h2 className="text-[12px] font-bold uppercase tracking-wide ink-muted">Compatibility</h2>
              <p className="mt-2 text-[11.5px] font-semibold">Sensor families</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {compatible.map((category) => (
                  <Link key={category.slug} href={`/categories/${category.slug}`}>
                    <Badge tone="brand">{category.name}</Badge>
                  </Link>
                ))}
              </div>
              <p className="mt-3 text-[11.5px] font-semibold">Interfaces</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {board.interfaces.map((item) => (
                  <Badge key={item} tone="outline">{item}</Badge>
                ))}
              </div>
              <p className="mt-3 text-[11.5px] font-semibold">Programming</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {board.programmingLanguages.map((item) => (
                  <Badge key={item} tone="neutral">{item}</Badge>
                ))}
              </div>
            </Card>
          </section>
        </div>

        <aside className="space-y-4">
          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide ink-muted">Price snapshot</p>
            <p className="mt-1.5 text-lg font-bold text-emerald-700 dark:text-emerald-400">
              {board.pricing.bdt.avg != null ? formatMoney(board.pricing.bdt.avg, "BDT") : "Price unavailable"}
            </p>
            {board.pricing.usd.avg != null ? (
              <p className="text-[11.5px] ink-muted">{formatMoney(board.pricing.usd.avg, "USD")}</p>
            ) : null}
            <p className="mt-2 text-[10.5px] ink-muted">
              {board.pricing.bdt.source} · {formatDate(board.pricing.bdt.updatedAt)}
            </p>
            <Badge tone={board.pricing.bdt.verification === "verified" ? "success" : "warning"} className="mt-2">
              {board.pricing.bdt.verification}
            </Badge>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide ink-muted">Connectivity</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(board.connectivity.length ? board.connectivity : ["Wired only"]).map((item) => (
                <Badge key={item} tone="accent">{item}</Badge>
              ))}
            </div>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide ink-muted">Browse sensors</p>
            <div className="mt-2 flex flex-col gap-1.5 text-[12px]">
              <Link href="/sensors" className="hover:text-brand-600">All sensors →</Link>
              <Link href="/communication" className="hover:text-brand-600">Communication modules →</Link>
              <Link href="/projects" className="hover:text-brand-600">Project guides →</Link>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
