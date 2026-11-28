"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { GitCompareArrows, Loader2, Plus, Search, X } from "lucide-react";
import { Badge, Button, EmptyState, Input } from "@/components/ui/primitives";
import { useCompare } from "./compare";
import { formatMoney } from "@/lib/utils";

interface CompareSensor {
  slug: string;
  name: string;
  model: string;
  categoryName: string;
  image: string | null;
  specs: {
    voltage: string;
    current: string;
    range: string;
    accuracy: string;
    resolution: string;
    protocol: string;
    outputType: string;
  };
  pricingBdt: number | null;
  pricingUsd: number | null;
  applications: string[];
  verification: string;
  datasheetUrl?: string;
}

interface Suggestion {
  slug: string;
  name: string;
  model: string;
}

export function CompareTable() {
  const { slugs, remove, clear, toggle } = useCompare();
  const [sensors, setSensors] = useState<CompareSensor[]>([]);
  const [loading, setLoading] = useState(false);
  const [picking, setPicking] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!slugs.length) {
      setSensors([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/compare?slugs=${encodeURIComponent(slugs.join(","))}`);
      if (!response.ok) throw new Error("Unable to load comparison data");
      const data = (await response.json()) as { items: CompareSensor[] };
      setSensors(data.items);
    } catch (loadError) {
      setError((loadError as Error).message);
    } finally {
      setLoading(false);
    }
  }, [slugs]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!picking || query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      const response = await fetch(`/api/sensors?pageSize=6&q=${encodeURIComponent(query)}`);
      if (!response.ok) return;
      const data = (await response.json()) as { items: { slug: string; name: string; model: string }[] };
      setSuggestions(data.items);
    }, 200);
    return () => clearTimeout(timer);
  }, [picking, query]);

  if (slugs.length === 0) {
    return (
      <EmptyState
        icon={<GitCompareArrows className="h-6 w-6" />}
        title="No sensors selected yet"
        description="Add 2–4 sensors from any listing or details page, or pick them here to build a side-by-side comparison table."
        action={
          <div className="flex gap-2">
            <Link
              href="/sensors"
              className="inline-flex h-10 items-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Browse sensors
            </Link>
          </div>
        }
      />
    );
  }

  const rows: { label: string; render: (sensor: CompareSensor) => React.ReactNode }[] = [
    { label: "Model", render: (sensor) => sensor.model },
    { label: "Category", render: (sensor) => <Badge tone="brand">{sensor.categoryName}</Badge> },
    { label: "Operating voltage", render: (sensor) => sensor.specs.voltage },
    { label: "Operating current", render: (sensor) => sensor.specs.current },
    { label: "Measurement range", render: (sensor) => sensor.specs.range },
    { label: "Accuracy", render: (sensor) => sensor.specs.accuracy },
    { label: "Resolution", render: (sensor) => sensor.specs.resolution },
    { label: "Protocol", render: (sensor) => sensor.specs.protocol || "—" },
    { label: "Output type", render: (sensor) => sensor.specs.outputType || "—" },
    {
      label: "Price (BDT)",
      render: (sensor) =>
        sensor.pricingBdt != null ? (
          <span className="font-semibold text-emerald-700 dark:text-emerald-400">{formatMoney(sensor.pricingBdt, "BDT")}</span>
        ) : (
          <span className="ink-muted">Unavailable</span>
        ),
    },
    {
      label: "Price (USD)",
      render: (sensor) =>
        sensor.pricingUsd != null ? formatMoney(sensor.pricingUsd, "USD") : <span className="ink-muted">Unavailable</span>,
    },
    {
      label: "Applications",
      render: (sensor) => (
        <div className="flex flex-wrap gap-1">
          {sensor.applications.slice(0, 4).map((application) => (
            <Badge key={application} tone="neutral">{application}</Badge>
          ))}
        </div>
      ),
    },
    { label: "Verification", render: (sensor) => <Badge tone={sensor.verification === "verified" ? "success" : "warning"}>{sensor.verification}</Badge> },
  ];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12px] ink-muted">
          {slugs.length} of 4 sensors selected. Comparison data is live from the database.
        </p>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setPicking((value) => !value)}>
            <Plus className="h-3.5 w-3.5" /> Add sensor
          </Button>
          <Button size="sm" variant="ghost" onClick={clear}>
            Clear all
          </Button>
        </div>
      </div>

      {picking ? (
        <div className="card mb-4 p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <Input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search a sensor by name or model…"
              className="pl-9"
            />
          </div>
          {suggestions.length > 0 ? (
            <ul className="mt-2 divide-y divide-[var(--border)]">
              {suggestions.map((suggestion) => (
                <li key={suggestion.slug} className="flex items-center justify-between py-2 text-[12.5px]">
                  <span>
                    <span className="font-semibold">{suggestion.name}</span>
                    <span className="ml-1 ink-muted">{suggestion.model}</span>
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      toggle(suggestion.slug);
                      setQuery("");
                      setSuggestions([]);
                    }}
                  >
                    {slugs.includes(suggestion.slug) ? "Remove" : "Add"}
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {error ? <p className="mb-3 text-sm font-medium text-danger-500">{error}</p> : null}

      {loading ? (
        <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-sm ink-muted">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading comparison…
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] scrollbar-thin">
          <table className="w-full min-w-[720px] border-collapse text-left text-[12.5px]">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 w-40 bg-[var(--surface-muted)] px-3 py-3 text-[10px] uppercase tracking-wide ink-muted">
                  Attribute
                </th>
                {sensors.map((sensor) => (
                  <th key={sensor.slug} className="min-w-[190px] border-l border-[var(--border)] px-3 py-3 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={`/sensors/${sensor.slug}`} className="text-[12.5px] font-bold hover:text-brand-600">
                        {sensor.name}
                      </Link>
                      <button onClick={() => remove(sensor.slug)} aria-label={`Remove ${sensor.name}`} className="rounded p-0.5 text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-2 flex h-20 items-center justify-center rounded-lg bg-white">
                      {sensor.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={sensor.image} alt={sensor.name} className="h-full w-full object-contain p-1" />
                      ) : (
                        <span className="text-[10px] ink-muted">No photo</span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="sticky left-0 z-10 bg-[var(--surface-muted)] px-3 py-2.5 font-semibold">
                    {row.label}
                  </th>
                  {sensors.map((sensor) => (
                    <td key={sensor.slug} className="border-l border-[var(--border)] px-3 py-2.5 align-top">
                      {row.render(sensor)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
