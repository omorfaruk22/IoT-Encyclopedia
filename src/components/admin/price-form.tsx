"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Input } from "@/components/ui/primitives";

interface SensorOption {
  _id: string;
  name: string;
  model: string;
}

export function PriceForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<SensorOption[]>([]);
  const [sensorId, setSensorId] = useState("");
  const [currency, setCurrency] = useState<"BDT" | "USD">("BDT");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [avg, setAvg] = useState("");
  const [source, setSource] = useState("");
  const [url, setUrl] = useState("");
  const [verification, setVerification] = useState<"verified" | "estimated" | "unverified">("estimated");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (query.trim().length < 2) {
      setOptions([]);
      return;
    }
    const timer = setTimeout(async () => {
      const response = await fetch(`/api/admin/sensors?q=${encodeURIComponent(query)}&pageSize=8`);
      if (!response.ok) return;
      const data = (await response.json()) as { items: SensorOption[] };
      setOptions(data.items ?? []);
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    const response = await fetch("/api/admin/price-history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sensorId,
        currency,
        min: min === "" ? null : Number(min),
        max: max === "" ? null : Number(max),
        avg: avg === "" ? null : Number(avg),
        source,
        url: url || undefined,
        verification,
        applyToSensor: true,
      }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Could not record the price");
      setBusy(false);
      return;
    }
    setMessage("Price recorded and applied to the sensor.");
    setBusy(false);
    setQuery("");
    setSensorId("");
    setMin("");
    setMax("");
    setAvg("");
    setSource("");
    setUrl("");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="card space-y-3 p-4">
      <p className="text-[12px] font-bold">Record a price snapshot</p>
      {error ? <Alert tone="danger" title="Not saved">{error}</Alert> : null}
      {message ? <Alert tone="success" title="Saved">{message}</Alert> : null}

      <label className="block text-[11.5px] font-semibold">
        Sensor
        <Input value={query} onChange={(event) => { setQuery(event.target.value); setSensorId(""); }} placeholder="Search by name or model…" required className="mt-1" />
      </label>
      {options.length ? (
        <ul className="max-h-40 overflow-y-auto rounded-lg border border-[var(--border)] scrollbar-thin">
          {options.map((option) => (
            <li key={option._id}>
              <button
                type="button"
                onClick={() => { setSensorId(option._id); setQuery(`${option.name} (${option.model})`); setOptions([]); }}
                className="flex w-full items-center justify-between px-2 py-1.5 text-left text-[11.5px] hover:bg-[var(--surface-muted)]"
              >
                <span>{option.name}</span>
                <span className="font-mono text-[10px] ink-muted">{option.model}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="grid grid-cols-3 gap-2">
        <label className="block text-[11px] font-semibold">
          Min
          <Input type="number" step="0.01" value={min} onChange={(event) => setMin(event.target.value)} className="mt-1" />
        </label>
        <label className="block text-[11px] font-semibold">
          Avg
          <Input type="number" step="0.01" value={avg} onChange={(event) => setAvg(event.target.value)} className="mt-1" required />
        </label>
        <label className="block text-[11px] font-semibold">
          Max
          <Input type="number" step="0.01" value={max} onChange={(event) => setMax(event.target.value)} className="mt-1" />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="block text-[11px] font-semibold">
          Currency
          <select value={currency} onChange={(event) => setCurrency(event.target.value as "BDT" | "USD")} className="mt-1 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-[12.5px]">
            <option value="BDT">BDT</option>
            <option value="USD">USD</option>
          </select>
        </label>
        <label className="block text-[11px] font-semibold">
          Verification
          <select value={verification} onChange={(event) => setVerification(event.target.value as typeof verification)} className="mt-1 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-[12.5px]">
            <option value="estimated">Estimated</option>
            <option value="verified">Verified</option>
            <option value="unverified">Unverified</option>
          </select>
        </label>
      </div>

      <label className="block text-[11.5px] font-semibold">
        Source label
        <Input value={source} onChange={(event) => setSource(event.target.value)} placeholder="Local retail survey" required className="mt-1" />
      </label>
      <label className="block text-[11.5px] font-semibold">
        Source URL (optional)
        <Input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://…" className="mt-1" />
      </label>

      <Button type="submit" size="sm" loading={busy} disabled={!sensorId} className="w-full">
        Record price
      </Button>
      <p className="text-[10.5px] ink-muted">
        Only mark a price <strong>verified</strong> if you saw it yourself on the seller page today. Collected prices stay
        unverified until a person confirms them.
      </p>
    </form>
  );
}
