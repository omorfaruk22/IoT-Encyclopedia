"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Loader2, Plus, RefreshCw, Search, Trash2, X } from "lucide-react";
import { Alert, Badge, Button, Input } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import type { FieldDef, ResourceConfig } from "./fields";
import { CONFIGS } from "./config-registry";

type Row = Record<string, unknown>;

function emptyValue(field: FieldDef): unknown {
  if (field.type === "boolean") return false;
  if (field.type === "number") return "";
  if (field.type === "json") return "";
  if (field.type === "select") return field.options?.[0]?.value ?? "";
  return "";
}

function valueForForm(record: Row | null, field: FieldDef): string {
  const value = record ? record[field.name] : undefined;
  if (value === undefined || value === null) return "";
  if (field.type === "json") {
    try {
      return JSON.stringify(value, null, 2);
    } catch {
      return "";
    }
  }
  return String(value);
}

export function ResourceManager({
  resourceKey,
  publicHrefPrefix,
}: {
  resourceKey: string;
  publicHrefPrefix?: string;
}) {
  const config = CONFIGS[resourceKey];
  if (!config) throw new Error(`Unknown admin resource: ${resourceKey}`);

  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/${config.resource}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error((data as { error?: string }).error ?? "Could not load records");
      const list = Array.isArray(data) ? data : (data as { items?: Row[] }).items ?? [];
      setRows(list as Row[]);
    } catch (loadError) {
      setError((loadError as Error).message);
    } finally {
      setLoading(false);
    }
  }, [config.resource]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((row) =>
      config.columns.some((column) => String(row[column.key] ?? "").toLowerCase().includes(needle)),
    );
  }, [rows, query, config.columns]);

  async function remove(row: Row) {
    const label = String(row[config.columns[0].key] ?? row._id);
    if (!window.confirm(`Delete “${label}”? This cannot be undone.`)) return;
    setError(null);
    const response = await fetch(`/api/admin/${config.resource}/${row._id}`, { method: "DELETE" });
    const data = await (response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Delete failed");
      return;
    }
    setNotice(`Deleted “${label}”.`);
    await load();
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${config.title.toLowerCase()}…`} className="pl-9" />
        </div>
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} /> Refresh
        </Button>
        {config.canCreate === false ? null : (
          <Button size="sm" onClick={() => { setCreating(true); setEditing(null); }}>
            <Plus className="h-3.5 w-3.5" /> New {config.singular}
          </Button>
        )}
      </div>

      {error ? <Alert tone="danger" title="Request failed" className="mb-3">{error}</Alert> : null}
      {notice ? <Alert tone="success" title="Done" className="mb-3">{notice}</Alert> : null}

      {loading ? (
        <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-[12.5px] ink-muted">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading records…
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center text-[12.5px] ink-muted">
          {rows.length === 0 ? `No ${config.title.toLowerCase()} yet.` : "Nothing matches that search."}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] scrollbar-thin">
          <table className="w-full min-w-[680px] text-left text-[12.5px]">
            <thead className="bg-[var(--surface-muted)] text-[10px] uppercase tracking-wide ink-muted">
              <tr>
                {config.columns.map((column) => (
                  <th key={column.key} className="px-3 py-2.5 font-semibold" style={{ width: column.width }}>
                    {column.label}
                  </th>
                ))}
                <th className="px-3 py-2.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {filtered.map((row) => (
                <tr key={String(row._id)} className="hover:bg-[var(--surface-muted)]">
                  {config.columns.map((column, index) => (
                    <td key={column.key} className="px-3 py-2.5">
                      {column.render ? (
                        column.render(row)
                      ) : column.key === "status" ? (
                        <Badge tone={row.status === "published" ? "success" : row.status === "archived" ? "neutral" : "warning"}>
                          {String(row.status ?? "—")}
                        </Badge>
                      ) : index === 0 ? (
                        <span className="font-semibold">{String(row[column.key] ?? "—")}</span>
                      ) : (
                        <span className={column.key === "slug" || column.key === "model" ? "font-mono text-[11px] ink-muted" : "ink-muted"}>
                          {String(row[column.key] ?? "—")}
                        </span>
                      )}
                    </td>
                  ))}
                  <td className="px-3 py-2.5 text-right">
                    <div className="flex justify-end gap-1">
                      {publicHrefPrefix && row.slug ? (
                        <Link
                          href={`${publicHrefPrefix}/${String(row.slug)}`}
                          target="_blank"
                          className="rounded-md p-1.5 ink-muted hover:bg-[var(--surface-muted)] hover:text-brand-600"
                          aria-label="View public page"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      ) : null}
                      <button
                        onClick={() => { setEditing(row); setCreating(false); }}
                        className="rounded-md border border-[var(--border)] px-2 py-1 text-[11px] font-semibold hover:border-brand-400 hover:text-brand-600"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => remove(row)}
                        className="rounded-md p-1.5 ink-muted hover:bg-red-50 hover:text-danger-500 dark:hover:bg-red-900/20"
                        aria-label="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-2 text-[11px] ink-muted">
        {filtered.length} of {rows.length} records
      </p>

      {editing || creating ? (
        <RecordDrawer
          config={config}
          record={editing}
          onClose={() => { setEditing(null); setCreating(false); }}
          onSaved={async (message) => {
            setNotice(message);
            setEditing(null);
            setCreating(false);
            await load();
          }}
        />
      ) : null}
    </div>
  );
}

function RecordDrawer({
  config,
  record,
  onClose,
  onSaved,
}: {
  config: ResourceConfig;
  record: Row | null;
  onClose: () => void;
  onSaved: (message: string) => Promise<void>;
}) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const field of config.fields) initial[field.name] = valueForForm(record, field);
    return initial;
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const title = record ? `Edit ${config.singular}` : `New ${config.singular}`;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    const payload: Row = {};
    for (const field of config.fields) {
      const raw = values[field.name] ?? "";
      if (field.type === "json") {
        if (!raw.trim()) continue;
        try {
          payload[field.name] = JSON.parse(raw);
        } catch {
          setError(`${field.label}: invalid JSON`);
          setBusy(false);
          return;
        }
        continue;
      }
      if (field.type === "boolean") {
        payload[field.name] = raw === "true";
        continue;
      }
      if (field.type === "number") {
        if (raw.trim() === "") continue;
        payload[field.name] = Number(raw);
        continue;
      }
      if (raw.trim() === "" && !field.required) continue;
      payload[field.name] = raw;
    }

    try {
      const url = record ? `/api/admin/${config.resource}/${record._id}` : `/api/admin/${config.resource}`;
      const response = await fetch(url, {
        method: record ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; details?: Record<string, string[]> };
      if (!response.ok) {
        const detail = data.details ? ` (${Object.entries(data.details).map(([key, list]) => `${key}: ${list.join(", ")}`).join("; ")})` : "";
        throw new Error(`${data.error ?? "Save failed"}${detail}`);
      }
      await onSaved(record ? `${config.singular} updated.` : `${config.singular} created.`);
    } catch (saveError) {
      setError((saveError as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-black/40">
      <div className="flex h-full w-full max-w-2xl flex-col bg-[var(--surface)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
          <div>
            <h2 className="text-[14px] font-bold">{title}</h2>
            <p className="text-[11px] ink-muted">{config.resource} · JSON fields accept arrays and objects</p>
          </div>
          <button onClick={onClose} className="rounded p-1.5 hover:bg-[var(--surface-muted)]" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={submit} className="flex-1 overflow-y-auto px-4 py-4 scrollbar-thin">
          {error ? <Alert tone="danger" title="Could not save" className="mb-3">{error}</Alert> : null}
          <div className="space-y-4">
            {config.fields.map((field) => (
              <label key={field.name} className="block">
                <span className="mb-1 block text-[11.5px] font-semibold">
                  {field.label}
                  {field.required ? <span className="ml-0.5 text-danger-500">*</span> : null}
                </span>
                {field.type === "textarea" || field.type === "json" ? (
                  <textarea
                    rows={field.type === "json" ? 5 : field.rows ?? 4}
                    value={values[field.name] ?? ""}
                    onChange={(event) => setValues((prev) => ({ ...prev, [field.name]: event.target.value }))}
                    placeholder={field.placeholder}
                    className={cn(
                      "w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[12.5px] outline-none focus:border-brand-500",
                      field.type === "json" && "font-mono text-[11.5px]",
                    )}
                  />
                ) : field.type === "boolean" ? (
                  <select
                    value={values[field.name] ?? "false"}
                    onChange={(event) => setValues((prev) => ({ ...prev, [field.name]: event.target.value }))}
                    className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-[12.5px]"
                  >
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                ) : field.type === "select" ? (
                  <select
                    value={values[field.name] ?? ""}
                    onChange={(event) => setValues((prev) => ({ ...prev, [field.name]: event.target.value }))}
                    className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-[12.5px]"
                  >
                    {field.options?.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                ) : (
                  <Input
                    type={field.type === "number" ? "number" : "text"}
                    value={values[field.name] ?? ""}
                    onChange={(event) => setValues((prev) => ({ ...prev, [field.name]: event.target.value }))}
                    placeholder={field.placeholder}
                  />
                )}
                {field.help ? <span className="mt-1 block text-[10.5px] ink-muted">{field.help}</span> : null}
              </label>
            ))}
          </div>
        </form>

        <div className="flex items-center justify-between border-t border-[var(--border)] px-4 py-3">
          <p className="text-[10.5px] ink-muted">Every change is logged with your account.</p>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={onClose} type="button">Cancel</Button>
            <Button size="sm" type="button" loading={busy} onClick={(event) => submit(event as unknown as React.FormEvent)}>
              {record ? "Save changes" : `Create ${config.singular}`}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
