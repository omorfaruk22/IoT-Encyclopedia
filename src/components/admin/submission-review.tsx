"use client";

import { useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { Badge, Button } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export interface SubmissionRow {
  _id: string;
  sourceName: string;
  type: string;
  summary: string;
  status: string;
  dedupeKey: string;
  payload: Record<string, unknown>;
  createdAt: string;
}

export function SubmissionReview({ submissions }: { submissions: SubmissionRow[] }) {
  const [rows, setRows] = useState(submissions);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function decide(id: string, status: "approved" | "rejected") {
    setBusy(id);
    setError(null);
    const response = await fetch(`/api/admin/submissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, reviewedAt: new Date().toISOString() }),
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Could not update the submission");
      setBusy(null);
      return;
    }
    setRows((current) => current.map((row) => (row._id === id ? { ...row, status } : row)));
    setBusy(null);
  }

  if (!rows.length) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center text-[12.5px] ink-muted">
        The review queue is empty. New collected items appear here automatically.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {error ? <p className="text-[12px] font-medium text-danger-500">{error}</p> : null}
      {rows.map((row) => (
        <div key={row._id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold">{row.summary}</p>
              <p className="text-[10.5px] ink-muted">
                {row.sourceName} · {row.type} · {formatDate(row.createdAt)} · key {row.dedupeKey.slice(0, 24)}…
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <Badge tone={row.status === "approved" ? "success" : row.status === "rejected" ? "danger" : "warning"}>{row.status}</Badge>
              <Button size="sm" variant="ghost" onClick={() => setOpen(open === row._id ? null : row._id)}>
                <ChevronDown className="h-3.5 w-3.5" /> Payload
              </Button>
              {row.status === "pending" ? (
                <>
                  <Button size="sm" variant="success" loading={busy === row._id} onClick={() => decide(row._id, "approved")}>
                    <Check className="h-3.5 w-3.5" /> Approve
                  </Button>
                  <Button size="sm" variant="danger" loading={busy === row._id} onClick={() => decide(row._id, "rejected")}>
                    <X className="h-3.5 w-3.5" /> Reject
                  </Button>
                </>
              ) : null}
            </div>
          </div>
          {open === row._id ? (
            <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-[var(--surface-muted)] p-3 font-mono text-[11px] scrollbar-thin">
              {JSON.stringify(row.payload, null, 2)}
            </pre>
          ) : null}
        </div>
      ))}
    </div>
  );
}
