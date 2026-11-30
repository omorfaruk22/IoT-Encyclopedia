import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpDown, Coins } from "lucide-react";
import { Alert, Badge, Card } from "@/components/ui/primitives";
import { CurrencyToggle, PriceLine } from "@/components/site/currency";
import { listSensors } from "@/lib/data/sensors";
import { formatDate, formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sensor Prices — BDT & USD Reference Table",
  description:
    "Reference prices for IoT sensors in Bangladeshi taka and US dollars, with the date and source of every figure. All prices are estimates, not quotes.",
};

const PRICE_DATE = "2025-11-15";

export default async function PricesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const sort = typeof params.sort === "string" ? params.sort : "price-asc";
  const result = await listSensors({ sort: sort === "price-desc" ? "price-desc" : "price-asc", pageSize: 200 });
  const priced = result.items.filter((sensor) => sensor.pricing.bdt.avg != null);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> / <span className="text-[var(--ink)]">Prices</span>
      </nav>
      <header className="mt-3 flex flex-col gap-4 border-b border-[var(--border)] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Sensor Price Reference</h1>
          <p className="mt-1 max-w-3xl text-[13.5px] ink-muted">
            {priced.length} sensors with a current price snapshot, captured {formatDate(PRICE_DATE)}. Prices vary widely
            between local shops and imports — treat these as planning figures.
          </p>
        </div>
        <CurrencyToggle />
      </header>

      <Alert tone="warning" title="Every listed price is an estimate" className="mt-6">
        Figures are aggregated from public listings and local retailers on {formatDate(PRICE_DATE)}. They are marked{" "}
        <strong>estimated</strong> unless a seller listing was confirmed on the same day. Always confirm with the seller
        before ordering.
      </Alert>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-[12px] ink-muted">{priced.length} rows</p>
        <div className="flex gap-1.5">
          <Link
            href="/prices?sort=price-asc"
            className={`inline-flex h-8 items-center gap-1 rounded-lg border px-3 text-[11.5px] font-semibold ${
              sort === "price-asc" ? "border-brand-600 bg-brand-600 text-white" : "border-[var(--border)] hover:border-brand-400"
            }`}
          >
            <ArrowUpDown className="h-3 w-3" /> Low → high
          </Link>
          <Link
            href="/prices?sort=price-desc"
            className={`inline-flex h-8 items-center gap-1 rounded-lg border px-3 text-[11.5px] font-semibold ${
              sort === "price-desc" ? "border-brand-600 bg-brand-600 text-white" : "border-[var(--border)] hover:border-brand-400"
            }`}
          >
            <ArrowUpDown className="h-3 w-3" /> High → low
          </Link>
        </div>
      </div>

      {/* Phone: a 760px table cut off at the screen edge is not usable, so the same rows
          render as cards. From sm up the table is wide enough to read. */}
      <ul className="mt-3 space-y-2 sm:hidden">
        {priced.map((sensor) => (
          <li key={sensor.slug} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <div className="flex items-start justify-between gap-2">
              <Link href={`/sensors/${sensor.slug}`} className="text-[13px] font-semibold hover:text-brand-600">
                {sensor.name}
              </Link>
              <Badge tone={sensor.pricing.bdt.verification === "verified" ? "success" : "warning"}>
                {sensor.pricing.bdt.verification}
              </Badge>
            </div>
            <p className="mt-0.5 text-[11px] ink-muted">
              {sensor.model} · {sensor.categorySlug}
            </p>
            <div className="mt-2 flex items-baseline gap-3">
              <p className="text-[15px] font-bold text-emerald-700 dark:text-emerald-400">
                {sensor.pricing.bdt.avg != null ? formatMoney(sensor.pricing.bdt.avg, "BDT") : "—"}
              </p>
              <p className="text-[12px] ink-muted">
                {sensor.pricing.usd.avg != null ? formatMoney(sensor.pricing.usd.avg, "USD") : "—"}
              </p>
            </div>
            <p className="mt-1 text-[10.5px] ink-muted">
              {sensor.pricing.bdt.source} · {formatDate(sensor.pricing.bdt.updatedAt)}
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-3 hidden overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] scrollbar-thin sm:block">
        <table className="w-full min-w-[760px] text-left text-[12.5px]">
          <thead className="bg-[var(--surface-muted)] text-[10px] uppercase tracking-wide ink-muted">
            <tr>
              <th className="px-4 py-2.5">Sensor</th>
              <th className="px-4 py-2.5">Category</th>
              <th className="px-4 py-2.5">BDT</th>
              <th className="px-4 py-2.5">USD</th>
              <th className="px-4 py-2.5">Source</th>
              <th className="px-4 py-2.5">Verification</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {priced.map((sensor) => (
              <tr key={sensor.slug} className="hover:bg-[var(--surface-muted)]">
                <td className="px-4 py-2.5">
                  <Link href={`/sensors/${sensor.slug}`} className="font-semibold hover:text-brand-600">
                    {sensor.name}
                  </Link>
                  <span className="ml-1 text-[10.5px] ink-muted">{sensor.model}</span>
                </td>
                <td className="px-4 py-2.5 ink-muted">{sensor.categorySlug}</td>
                <td className="px-4 py-2.5 font-semibold text-emerald-700 dark:text-emerald-400">
                  {sensor.pricing.bdt.avg != null ? formatMoney(sensor.pricing.bdt.avg, "BDT") : "—"}
                </td>
                <td className="px-4 py-2.5">
                  {sensor.pricing.usd.avg != null ? formatMoney(sensor.pricing.usd.avg, "USD") : "—"}
                </td>
                <td className="px-4 py-2.5 ink-muted">
                  {sensor.pricing.bdt.source}
                  <span className="block text-[10px]">{formatDate(sensor.pricing.bdt.updatedAt)}</span>
                </td>
                <td className="px-4 py-2.5">
                  <Badge tone={sensor.pricing.bdt.verification === "verified" ? "success" : "warning"}>
                    {sensor.pricing.bdt.verification}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Card className="mt-6 flex items-start gap-3 p-4">
        <Coins className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
        <p className="text-[12px] ink-muted">
          Buying in Bangladesh? Local component shops in Dhaka (Uttara, Elephant Road) typically stock DHT22, HC-SR04,
          MPU-6050 and Arduino clones at the BDT figures shown. Import taxes and shipping usually make small orders from
          abroad 30–60% more expensive than the USD price suggests.
        </p>
      </Card>
    </div>
  );
}
