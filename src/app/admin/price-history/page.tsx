import Link from "next/link";
import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { PriceForm } from "@/components/admin/price-form";
import { Badge, Card } from "@/components/ui/primitives";
import { listPriceRecords } from "@/lib/data/admin";
import { formatDate, formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Price history" };

export default async function AdminPriceHistoryPage() {
  await requirePageSession("editor");
  const records = await listPriceRecords({ limit: 120 });

  return (
    <div>
      <AdminPageHeader
        title="Price history"
        description="Every snapshot is kept. Recording a price updates the sensor's current estimate and leaves the old value in the timeline."
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <Card className="overflow-hidden p-0">
          <div className="max-h-[70vh] overflow-auto scrollbar-thin">
            <table className="w-full min-w-[720px] text-left text-[12px]">
              <thead className="sticky top-0 bg-[var(--surface-muted)] text-[10px] uppercase tracking-wide ink-muted">
                <tr>
                  <th className="px-3 py-2">Sensor</th>
                  <th className="px-3 py-2">Avg</th>
                  <th className="px-3 py-2">Range</th>
                  <th className="px-3 py-2">Source</th>
                  <th className="px-3 py-2">Captured</th>
                  <th className="px-3 py-2">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {records.map((record) => (
                  <tr key={record._id}>
                    <td className="px-3 py-2">
                      <Link href={`/sensors/${record.sensorSlug}`} className="font-semibold hover:text-brand-600">{record.sensorName}</Link>
                    </td>
                    <td className="px-3 py-2 font-semibold">{record.avg != null ? formatMoney(record.avg, record.currency) : "—"}</td>
                    <td className="px-3 py-2 ink-muted">
                      {record.min != null ? formatMoney(record.min, record.currency) : "?"} – {record.max != null ? formatMoney(record.max, record.currency) : "?"}
                    </td>
                    <td className="px-3 py-2 ink-muted">{record.source}</td>
                    <td className="px-3 py-2 ink-muted">{formatDate(record.capturedAt)}</td>
                    <td className="px-3 py-2">
                      <Badge tone={record.verification === "verified" ? "success" : record.verification === "estimated" ? "warning" : "neutral"}>
                        {record.verification}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-8 text-center text-[12px] ink-muted">No price records yet.</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </Card>
        <PriceForm />
      </div>
    </div>
  );
}
