"use client";

import { useState } from "react";
import { Download, Eye, ImageOff, ShieldQuestion } from "lucide-react";
import { Alert, Badge, Button, Card, Input, Label } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

/**
 * Import console.
 *
 * Two-step on purpose: "Preview" runs the whole pipeline without writing
 * anything, so an editor can see exactly which devices would land in the review
 * queue — and which are blocked and why — before committing.
 */

export interface ImportProviderOption {
  providerId: string;
  label: string;
  enabled: boolean;
  configured: boolean;
  implemented: boolean;
  status: string;
}

interface PreviewItem {
  key: string;
  name: string;
  model: string;
  manufacturer: string;
  providers: string[];
  images: number;
  datasheet: boolean;
  blockers: string[];
  conflicts: number;
  status: "imported" | "duplicate" | "blocked" | "failed";
  reason?: string;
}

interface ProviderRun {
  provider: string;
  state: "ok" | "empty" | "skipped" | "error";
  count: number;
  latencyMs: number;
  message?: string;
}

interface ImportResponse {
  job?: { _id: string; status: string } | null;
  counts: { total: number; imported: number; duplicate: number; blocked: number; failed: number };
  items: PreviewItem[];
  providers: ProviderRun[];
  error?: string;
}

interface JobSummary {
  _id: string;
  query: string;
  status: string;
  total: number;
  imported: number;
  duplicate: number;
  blocked: number;
  failed: number;
  createdAt: string;
  items: { model: string; status: string; reason?: string }[];
}

const ITEM_TONE = {
  imported: "success",
  duplicate: "neutral",
  blocked: "warning",
  failed: "danger",
} as const;

const RUN_TONE = {
  ok: "success",
  empty: "neutral",
  skipped: "neutral",
  error: "danger",
} as const;

export function ImportConsole({
  providers,
  jobs: initialJobs,
  maxItemsPerRun,
}: {
  providers: ImportProviderOption[];
  jobs: JobSummary[];
  maxItemsPerRun: number;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>(
    providers.filter((provider) => provider.implemented && provider.enabled).map((provider) => provider.providerId),
  );
  const [limit, setLimit] = useState(10);
  const [busy, setBusy] = useState<"preview" | "import" | null>(null);
  const [result, setResult] = useState<ImportResponse | null>(null);
  const [jobs, setJobs] = useState(initialJobs);
  const [error, setError] = useState<string | null>(null);

  function toggle(providerId: string) {
    setSelected((current) =>
      current.includes(providerId) ? current.filter((id) => id !== providerId) : [...current, providerId],
    );
  }

  async function run(dryRun: boolean) {
    if (query.trim().length < 2) {
      setError("Type at least two characters — a model number such as MPU6050 works best.");
      return;
    }
    setBusy(dryRun ? "preview" : "import");
    setError(null);
    setResult(null);

    const response = await fetch("/api/admin/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: query.trim(),
        providerIds: selected,
        limit,
        dryRun,
      }),
    });
    const data = (await response.json().catch(() => ({}))) as ImportResponse;
    if (!response.ok) {
      setError(data.error ?? "Import request failed");
      setBusy(null);
      return;
    }
    setResult(data);
    if (data.job) {
      const refreshed = await fetch("/api/admin/import?limit=10").then((res) => res.json()).catch(() => ({ jobs: [] }));
      setJobs((refreshed as { jobs?: JobSummary[] }).jobs ?? jobs);
    }
    setBusy(null);
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <div>
            <Label htmlFor="import-query">Search every provider for a part</Label>
            <Input
              id="import-query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="e.g. MPU6050, SCD41, BME688…"
              className="mt-1"
            />
          </div>
          <div className="flex items-end gap-2">
            <div>
              <Label htmlFor="import-limit">Max items</Label>
              <Input
                id="import-limit"
                type="number"
                min={1}
                max={maxItemsPerRun}
                value={limit}
                onChange={(event) => setLimit(Math.min(Number(event.target.value) || 1, maxItemsPerRun))}
                className="mt-1 w-24"
              />
            </div>
            <Button variant="outline" onClick={() => run(true)} loading={busy === "preview"} disabled={busy !== null}>
              <Eye className="h-4 w-4" /> Preview
            </Button>
            <Button onClick={() => run(false)} loading={busy === "import"} disabled={busy !== null}>
              <Download className="h-4 w-4" /> Import to review
            </Button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {providers.map((provider) => {
            const disabled = !provider.implemented || !provider.configured;
            return (
              <button
                key={provider.providerId}
                type="button"
                onClick={() => toggle(provider.providerId)}
                disabled={disabled}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  selected.includes(provider.providerId) && !disabled
                    ? "border-brand-500/40 bg-brand-500/10 text-brand-700 dark:text-brand-300"
                    : "border-[var(--border)] ink-muted"
                } ${disabled ? "cursor-not-allowed opacity-50" : "hover:border-brand-400"}`}
                title={
                  !provider.implemented
                    ? "No adapter for this provider"
                    : !provider.configured
                      ? "Missing credentials — configure them under API providers"
                      : provider.label
                }
              >
                {provider.label}
                {!provider.implemented ? " · no adapter" : !provider.configured ? " · no key" : ""}
              </button>
            );
          })}
        </div>

        <p className="mt-2 text-[11px] ink-muted">
          Imports write to the review queue as <strong>pending</strong> submissions. Nothing is published automatically, and
          devices without a verified product image are held back.
        </p>
      </Card>

      {error ? <Alert tone="danger">{error}</Alert> : null}

      {result ? (
        <Card className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[13px] font-bold">
              {result.job ? "Import job created" : "Preview"} · {result.counts.total} merged product
              {result.counts.total === 1 ? "" : "s"}
            </h2>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              <Badge tone="success">{result.counts.imported} imported</Badge>
              <Badge tone="neutral">{result.counts.duplicate} duplicate</Badge>
              <Badge tone="warning">{result.counts.blocked} blocked</Badge>
              {result.counts.failed ? <Badge tone="danger">{result.counts.failed} failed</Badge> : null}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {result.providers.map((provider) => (
              <span
                key={provider.provider}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] px-2 py-1 text-[11px]"
                title={provider.message}
              >
                {provider.provider}
                <Badge tone={RUN_TONE[provider.state]}>{provider.state}</Badge>
                <span className="ink-muted">{provider.count} · {provider.latencyMs} ms</span>
              </span>
            ))}
          </div>
          {result.providers.some((provider) => provider.message) ? (
            <ul className="mt-2 space-y-1 text-[11px] ink-muted">
              {result.providers
                .filter((provider) => provider.message)
                .map((provider) => (
                  <li key={`${provider.provider}-msg`}>
                    <strong>{provider.provider}:</strong> {provider.message}
                  </li>
                ))}
            </ul>
          ) : null}

          {result.items.length === 0 ? (
            <p className="mt-3 text-[12px] ink-muted">
              No provider returned a product for “{query}”. Check the provider messages above, or try a different model number.
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[12px]">
                <thead className="text-[11px] uppercase tracking-wide ink-muted">
                  <tr>
                    <th className="pb-2 pr-3">Model</th>
                    <th className="pb-2 pr-3">Manufacturer</th>
                    <th className="pb-2 pr-3">Providers</th>
                    <th className="pb-2 pr-3">Image</th>
                    <th className="pb-2 pr-3">Datasheet</th>
                    <th className="pb-2 pr-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {result.items.map((item) => (
                    <tr key={item.key} className="border-t border-[var(--border)]">
                      <td className="py-2 pr-3 font-semibold">{item.model}</td>
                      <td className="py-2 pr-3">{item.manufacturer}</td>
                      <td className="py-2 pr-3">{item.providers.join(", ")}</td>
                      <td className="py-2 pr-3">
                        {item.images > 0 ? (
                          `${item.images} candidate${item.images === 1 ? "" : "s"}`
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-600">
                            <ImageOff className="h-3.5 w-3.5" /> missing
                          </span>
                        )}
                      </td>
                      <td className="py-2 pr-3">{item.datasheet ? "yes" : "—"}</td>
                      <td className="py-2 pr-3">
                        <Badge tone={ITEM_TONE[item.status]}>{item.status}</Badge>
                        {item.reason ? <span className="ml-1.5 text-[11px] ink-muted">{item.reason}</span> : null}
                        {item.conflicts ? (
                          <span className="ml-1.5 inline-flex items-center gap-1 text-[11px] text-amber-600">
                            <ShieldQuestion className="h-3 w-3" /> {item.conflicts} conflict{item.conflicts === 1 ? "" : "s"}
                          </span>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      ) : null}

      <Card className="p-4">
        <h2 className="text-[13px] font-bold">Recent import jobs</h2>
        {jobs.length === 0 ? (
          <p className="mt-2 text-[12px] ink-muted">No imports yet. Run a preview above to see what a provider would return.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {jobs.map((job) => (
              <li key={job._id} className="rounded-lg border border-[var(--border)] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[12.5px] font-semibold">{job.query}</p>
                    <p className="text-[11px] ink-muted">
                      {formatDate(job.createdAt)} · {job.total} products
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <Badge tone={job.status === "completed" ? "success" : job.status === "failed" ? "danger" : "warning"}>
                      {job.status}
                    </Badge>
                    <Badge tone="success">{job.imported}</Badge>
                    <Badge tone="neutral">{job.duplicate}</Badge>
                    <Badge tone="warning">{job.blocked}</Badge>
                    {job.failed ? <Badge tone="danger">{job.failed}</Badge> : null}
                  </div>
                </div>
                {job.items.length ? (
                  <p className="mt-1 truncate text-[11px] ink-muted">
                    {job.items
                      .slice(0, 6)
                      .map((item) => `${item.model} (${item.status}${item.reason ? `: ${item.reason}` : ""})`)
                      .join(" · ")}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
