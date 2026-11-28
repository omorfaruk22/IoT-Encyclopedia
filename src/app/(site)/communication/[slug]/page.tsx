import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, FileText, Radio } from "lucide-react";
import { Alert, Badge, Card } from "@/components/ui/primitives";
import { ImageGallery } from "@/components/site/image-gallery";
import { getCommunicationBySlug, getManufacturerBySlug } from "@/lib/data/catalog";
import { formatDate, formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const device = await getCommunicationBySlug(slug);
  if (!device) return { title: "Module not found" };
  return {
    title: `${device.name} — Range, Power & Interface`,
    description: device.description,
    alternates: { canonical: `/communication/${device.slug}` },
  };
}

export default async function CommunicationDetailPage({ params }: Props) {
  const { slug } = await params;
  const device = await getCommunicationBySlug(slug);
  if (!device) notFound();
  const manufacturer = await getManufacturerBySlug(device.manufacturerSlug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> /{" "}
        <Link href="/communication" className="hover:text-brand-600">Communication</Link> /{" "}
        <span className="text-[var(--ink)]">{device.name}</span>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="grid gap-6 md:grid-cols-[280px_1fr]">
            <ImageGallery images={device.images} name={device.name} />
            <div>
              <div className="flex flex-wrap gap-1.5">
                <Badge tone="brand">{device.category}</Badge>
                <Badge tone="outline">{device.protocol}</Badge>
              </div>
              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{device.name}</h1>
              <p className="mt-1 text-[13px] ink-muted">
                {device.model}
                {manufacturer ? ` · ${manufacturer.name}` : ""}
              </p>
              <p className="mt-3 text-[13.5px] leading-relaxed ink-muted">{device.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {device.datasheetUrl ? (
                  <a href={device.datasheetUrl} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 text-[12px] font-semibold hover:border-brand-400 hover:text-brand-600">
                    <FileText className="h-3.5 w-3.5" /> Datasheet
                  </a>
                ) : null}
                <Link href="/boards" className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 text-[12px] font-semibold hover:border-brand-400 hover:text-brand-600">
                  <ExternalLink className="h-3.5 w-3.5" /> Compatible boards
                </Link>
              </div>
            </div>
          </div>

          {device.longDescription ? <p className="mt-6 text-[13.5px] leading-relaxed ink-muted">{device.longDescription}</p> : null}

          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: "Range", value: device.range },
              { label: "Frequency", value: device.frequency },
              { label: "Data rate", value: device.dataRate },
              { label: "Voltage", value: device.voltage },
            ].map((row) => (
              <Card key={row.label} className="p-3">
                <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide ink-muted">
                  <Radio className="h-3 w-3" /> {row.label}
                </p>
                <p className="mt-1 text-[12px] font-semibold leading-snug">{row.value}</p>
              </Card>
            ))}
          </div>

          <section className="mt-8">
            <h2 className="section-title mb-4">Specifications</h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              <table className="w-full text-left text-[12.5px]">
                <tbody className="divide-y divide-[var(--border)]">
                  {[
                    { label: "Protocol", value: device.protocol },
                    { label: "Frequency", value: device.frequency },
                    { label: "Range", value: device.range },
                    { label: "Data rate", value: device.dataRate },
                    { label: "Power consumption", value: device.powerConsumption },
                    { label: "Interface", value: device.interfaceType },
                    { label: "Operating voltage", value: device.voltage },
                    ...device.specs,
                  ].map((row) => (
                    <tr key={row.label}>
                      <th scope="row" className="w-1/3 bg-[var(--surface-muted)] px-4 py-2.5 font-semibold">{row.label}</th>
                      <td className="px-4 py-2.5">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {device.pinout.length ? (
            <section className="mt-8">
              <h2 className="section-title mb-4">Pinout</h2>
              <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                <table className="w-full text-left text-[12px]">
                  <thead className="bg-[var(--surface-muted)] text-[10px] uppercase tracking-wide ink-muted">
                    <tr>
                      <th className="px-4 py-2">Pin</th>
                      <th className="px-4 py-2">Function</th>
                      <th className="px-4 py-2">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {device.pinout.map((pin) => (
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
          ) : null}

          <section className="mt-8">
            <h2 className="section-title mb-4">Applications</h2>
            <div className="flex flex-wrap gap-1.5">
              {device.applications.map((application) => (
                <Badge key={application} tone="neutral">{application}</Badge>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide ink-muted">Price snapshot</p>
            <p className="mt-1.5 text-lg font-bold text-emerald-700 dark:text-emerald-400">
              {device.pricing.bdt.avg != null ? formatMoney(device.pricing.bdt.avg, "BDT") : "Price unavailable"}
            </p>
            {device.pricing.usd.avg != null ? (
              <p className="text-[11.5px] ink-muted">{formatMoney(device.pricing.usd.avg, "USD")}</p>
            ) : null}
            <p className="mt-2 text-[10.5px] ink-muted">
              {device.pricing.bdt.source} · {formatDate(device.pricing.bdt.updatedAt)}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide ink-muted">Works with</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {device.compatibleBoards.map((board) => (
                <Badge key={board} tone="outline">{board}</Badge>
              ))}
            </div>
          </Card>
          <Alert tone="warning" title="Check local radio regulations">
            Transmit power, duty cycle and permitted frequencies differ by country. Operating an unauthorised radio link can
            be illegal — verify with your national regulator before deploying.
          </Alert>
        </aside>
      </div>
    </div>
  );
}
