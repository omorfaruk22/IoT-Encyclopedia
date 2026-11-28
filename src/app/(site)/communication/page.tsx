import type { Metadata } from "next";
import Link from "next/link";
import { Radio } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";
import { listCommunicationDevices } from "@/lib/data/catalog";
import { formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Communication Modules — Wi-Fi, BLE, LoRa, Cellular & Industrial",
  description:
    "Compare IoT communication modules: Wi-Fi, Bluetooth, LoRa, Zigbee, cellular, RFID, GPS, RS-485, CAN and Ethernet, with range, frequency, power and interface.",
};

const CATEGORIES = [
  { value: "all", label: "All modules" },
  { value: "wifi", label: "Wi-Fi" },
  { value: "bluetooth", label: "Bluetooth" },
  { value: "lora", label: "LoRa" },
  { value: "zigbee", label: "Zigbee" },
  { value: "cellular", label: "Cellular" },
  { value: "rf", label: "2.4 GHz / RF" },
  { value: "rfid", label: "RFID / NFC" },
  { value: "wired", label: "Wired buses" },
  { value: "gps", label: "GPS" },
];

export default async function CommunicationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : "all";
  const modules = await listCommunicationDevices({ category });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> / <span className="text-[var(--ink)]">Communication</span>
      </nav>
      <header className="mt-3 border-b border-[var(--border)] pb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Communication Modules</h1>
        <p className="mt-1 max-w-3xl text-[13.5px] ink-muted">
          Range, frequency, data rate, power consumption and interface for every module — plus the practical constraints
          (2 A GSM current spikes, 3.3 V-only radios, duty-cycle limits).
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {CATEGORIES.map((option) => (
            <Link
              key={option.value}
              href={option.value === "all" ? "/communication" : `/communication?category=${option.value}`}
              className={`rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition-colors ${
                category === option.value
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-[var(--border)] bg-[var(--surface)] ink-muted hover:border-brand-400"
              }`}
            >
              {option.label}
            </Link>
          ))}
        </div>
      </header>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((module) => (
          <Card key={module.slug} className="flex flex-col p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <Link href={`/communication/${module.slug}`} className="text-[14px] font-bold hover:text-brand-600">
                  {module.name}
                </Link>
                <p className="text-[11px] ink-muted">{module.model} · {module.protocol}</p>
              </div>
              <Radio className="h-4 w-4 shrink-0 text-brand-500" />
            </div>
            <p className="mt-2 line-clamp-2 text-[12px] ink-muted">{module.description}</p>
            <dl className="mt-3 grid grid-cols-2 gap-1.5 text-[10.5px]">
              {[
                { label: "Range", value: module.range },
                { label: "Frequency", value: module.frequency },
                { label: "Power", value: module.powerConsumption },
                { label: "Interface", value: module.interfaceType },
              ].map((row) => (
                <div key={row.label} className="rounded-md bg-[var(--surface-muted)] px-2 py-1">
                  <dt className="font-semibold uppercase tracking-wide ink-muted">{row.label}</dt>
                  <dd className="mt-0.5 line-clamp-2">{row.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-auto flex items-center justify-between border-t border-[var(--border)] pt-3">
              <span className="text-[12px] font-semibold text-emerald-700 dark:text-emerald-400">
                {module.pricing.bdt.avg != null ? formatMoney(module.pricing.bdt.avg, "BDT") : "Price unavailable"}
              </span>
              <div className="flex gap-1">
                <Badge tone="brand">{module.category}</Badge>
                <Link href={`/communication/${module.slug}`} className="text-[11.5px] font-semibold text-brand-600 hover:underline">
                  Details →
                </Link>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
