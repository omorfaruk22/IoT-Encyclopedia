"use client";

import { useState } from "react";
import { PlugZap, RefreshCw, Save, ShieldAlert } from "lucide-react";
import { Alert, Badge, Button, Card, Input, Label } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export interface ProviderRow {
  providerId: string;
  label: string;
  summary: string;
  docsUrl: string;
  implemented: boolean;
  unavailableReason?: string;
  configured: boolean;
  missingEnv: string[];
  status: "connected" | "ready" | "not_connected" | "error" | "unavailable";
  enabled: boolean;
  priority: number;
  rateLimitPerMinute: number;
  timeoutMs: number;
  retries: number;
  notes?: string;
  lastTest?: { state: "connected" | "error"; message: string; checkedAt: string; latencyMs?: number };
  lastSuccessAt?: string;
  lastErrorAt?: string;
  totalSearches: number;
  totalErrors: number;
}

const STATUS_TONE: Record<ProviderRow["status"], { tone: "success" | "warning" | "danger" | "neutral"; label: string }> = {
  connected: { tone: "success", label: "Connected" },
  ready: { tone: "warning", label: "Ready — not tested" },
  not_connected: { tone: "neutral", label: "Not connected" },
  error: { tone: "danger", label: "Error" },
  unavailable: { tone: "neutral", label: "No adapter" },
};

export function ProviderTable({ providers: initial }: { providers: ProviderRow[] }) {
  const [rows, setRows] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "success" | "danger"; text: string } | null>(null);

  function patchRow(providerId: string, patch: Partial<ProviderRow>) {
    setRows((current) => current.map((row) => (row.providerId === providerId ? { ...row, ...patch } : row)));
  }

  async function save(row: ProviderRow) {
    setBusy(row.providerId);
    setMessage(null);
    const response = await fetch("/api/admin/providers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        providerId: row.providerId,
        enabled: row.enabled,
        priority: Number(row.priority),
        rateLimitPerMinute: Number(row.rateLimitPerMinute),
        timeoutMs: Number(row.timeoutMs),
        retries: Number(row.retries),
        notes: row.notes ?? "",
      }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    setMessage(
      response.ok
        ? { tone: "success", text: `${row.label} settings saved` }
        : { tone: "danger", text: data.error ?? "Could not save settings" },
    );
    setBusy(null);
  }

  async function test(row: ProviderRow) {
    setBusy(row.providerId);
    setMessage(null);
    const response = await fetch("/api/admin/providers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ providerId: row.providerId }),
    });
    const data = (await response.json().catch(() => ({}))) as {
      state?: "connected" | "error";
      message?: string;
      error?: string;
      latencyMs?: number;
      checkedAt?: string;
    };
    if (data.state) {
      patchRow(row.providerId, {
        status: data.state === "connected" ? "connected" : "error",
        lastTest: {
          state: data.state,
          message: data.message ?? "",
          checkedAt: data.checkedAt ?? new Date().toISOString(),
          latencyMs: data.latencyMs,
        },
      });
      setMessage({
        tone: data.state === "connected" ? "success" : "danger",
        text: `${row.label}: ${data.message ?? data.state}`,
      });
    } else {
      setMessage({ tone: "danger", text: data.error ?? "Connection test failed" });
    }
    setBusy(null);
  }

  return (
    <div className="space-y-3">
      {message ? <Alert tone={message.tone}>{message.text}</Alert> : null}

      {rows.map((row) => {
        const tone = STATUS_TONE[row.status];
        return (
          <Card key={row.providerId} className="p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[13.5px] font-bold">{row.label}</h2>
                  <Badge tone={tone.tone}>{tone.label}</Badge>
                  {row.enabled ? null : <Badge tone="neutral">disabled</Badge>}
                </div>
                <p className="mt-1 max-w-2xl text-[12px] leading-relaxed ink-muted">{row.summary}</p>
                <p className="mt-1 text-[11px] ink-muted">
                  <a className="underline decoration-dotted hover:text-brand-600" href={row.docsUrl} target="_blank" rel="noreferrer">
                    provider docs
                  </a>
                  {row.totalSearches > 0 ? ` · ${row.totalSearches} searches · ${row.totalErrors} errors` : null}
                  {row.lastSuccessAt ? ` · last success ${formatDate(row.lastSuccessAt)}` : null}
                </p>
              </div>

              <div className="flex shrink-0 gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => test(row)}
                  disabled={!row.implemented || busy === row.providerId}
                  loading={busy === row.providerId}
                >
                  <PlugZap className="h-3.5 w-3.5" /> Test
                </Button>
                <Button size="sm" onClick={() => save(row)} disabled={busy === row.providerId}>
                  <Save className="h-3.5 w-3.5" /> Save
                </Button>
              </div>
            </div>

            {!row.implemented && row.unavailableReason ? (
              <Alert tone="info" className="mt-3">
                {row.unavailableReason}
              </Alert>
            ) : null}

            {row.implemented && !row.configured ? (
              <Alert tone="warning" className="mt-3" title="Credentials missing">
                <div className="flex items-start gap-2 text-[12px]">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    Set {row.missingEnv.map((key) => <code key={key} className="mx-0.5 rounded bg-black/5 px-1 py-0.5 dark:bg-white/10">{key}</code>)}
                    {" "}in the environment (locally in <code>.env.local</code>, on Vercel under Settings → Environment
                    Variables). Secrets are read on the server only — they are never stored in MongoDB or sent to the browser.
                  </span>
                </div>
              </Alert>
            ) : null}

            {row.lastTest ? (
              <p className="mt-3 text-[11px] ink-muted">
                Last test {formatDate(row.lastTest.checkedAt)} ·{" "}
                <span className={row.lastTest.state === "connected" ? "text-emerald-600" : "text-danger-500"}>
                  {row.lastTest.state}
                </span>{" "}
                · {row.lastTest.message}
                {row.lastTest.latencyMs != null ? ` (${row.lastTest.latencyMs} ms)` : ""}
              </p>
            ) : null}

            {row.implemented ? (
              <div className="mt-3 grid gap-3 border-t border-[var(--border)] pt-3 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <Label htmlFor={`${row.providerId}-enabled`} className="text-[11px]">Enabled</Label>
                  <select
                    id={`${row.providerId}-enabled`}
                    className="mt-1 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-[12px]"
                    value={row.enabled ? "yes" : "no"}
                    onChange={(event) => patchRow(row.providerId, { enabled: event.target.value === "yes" })}
                  >
                    <option value="yes">yes</option>
                    <option value="no">no</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor={`${row.providerId}-priority`} className="text-[11px]">Priority (lower first)</Label>
                  <Input
                    id={`${row.providerId}-priority`}
                    type="number"
                    min={0}
                    max={999}
                    className="mt-1 h-9 text-[12px]"
                    value={row.priority}
                    onChange={(event) => patchRow(row.providerId, { priority: Number(event.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor={`${row.providerId}-rate`} className="text-[11px]">Requests / minute</Label>
                  <Input
                    id={`${row.providerId}-rate`}
                    type="number"
                    min={0}
                    max={600}
                    className="mt-1 h-9 text-[12px]"
                    value={row.rateLimitPerMinute}
                    onChange={(event) => patchRow(row.providerId, { rateLimitPerMinute: Number(event.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor={`${row.providerId}-timeout`} className="text-[11px]">Timeout (ms)</Label>
                  <Input
                    id={`${row.providerId}-timeout`}
                    type="number"
                    min={1000}
                    max={60000}
                    step={500}
                    className="mt-1 h-9 text-[12px]"
                    value={row.timeoutMs}
                    onChange={(event) => patchRow(row.providerId, { timeoutMs: Number(event.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor={`${row.providerId}-retries`} className="text-[11px]">Retries</Label>
                  <Input
                    id={`${row.providerId}-retries`}
                    type="number"
                    min={0}
                    max={5}
                    className="mt-1 h-9 text-[12px]"
                    value={row.retries}
                    onChange={(event) => patchRow(row.providerId, { retries: Number(event.target.value) })}
                  />
                </div>
              </div>
            ) : null}
          </Card>
        );
      })}

      <p className="flex items-center gap-1.5 text-[11px] ink-muted">
        <RefreshCw className="h-3 w-3" /> Settings apply to the next search or import — nothing is cached in the browser.
      </p>
    </div>
  );
}
