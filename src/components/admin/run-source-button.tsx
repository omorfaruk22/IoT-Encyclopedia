"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/primitives";

export function RunSourceButton({ id, enabled }: { id: string; enabled: boolean }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setResult(null);
    const response = await fetch(`/api/admin/automation/${id}/run`, { method: "POST" });
    const data = (await response.json().catch(() => ({}))) as { error?: string; created?: number; skipped?: number; errors?: string[] };
    setBusy(false);
    if (!response.ok) {
      setResult(data.error ?? "Run failed");
      return;
    }
    setResult(
      data.errors?.length
        ? `Failed: ${data.errors[0]}`
        : `Collected — ${data.created ?? 0} new, ${data.skipped ?? 0} duplicates`,
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button size="sm" variant="outline" onClick={run} loading={busy} disabled={!enabled} title={enabled ? "Run now" : "Enable the source first"}>
        <Play className="h-3 w-3" /> Run now
      </Button>
      {result ? <span className="max-w-[240px] text-right text-[10px] ink-muted">{result}</span> : null}
    </div>
  );
}
