import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { ResourceManager } from "@/components/admin/resource-manager";
import { RunSourceButton } from "@/components/admin/run-source-button";
import { Alert, Badge, Card } from "@/components/ui/primitives";
import { listAutomationSources, listCollectionRuns } from "@/lib/data/admin";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Automation" };

export default async function AdminAutomationPage() {
  await requirePageSession("editor");
  const [sources, runs] = await Promise.all([listAutomationSources(), listCollectionRuns(12)]);
  const cronConfigured = Boolean(process.env.CRON_SECRET);

  return (
    <div>
      <AdminPageHeader
        title="Automation"
        description="Pull JSON feeds into the submission inbox on a schedule. Nothing is published until an editor approves it."
      />

      <Alert tone={cronConfigured ? "info" : "warning"} title={cronConfigured ? "Cron endpoint configured" : "CRON_SECRET is not set"}>
        {cronConfigured
          ? "GET or POST /api/cron/collect with `Authorization: Bearer $CRON_SECRET`. Vercel Cron can call it on a schedule."
          : "Set CRON_SECRET in the environment before scheduling the collector. Manual runs below still work."}
      </Alert>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
        <div>
          <h2 className="section-title mb-3">Sources</h2>
          <ResourceManager resourceKey="automation" />
        </div>

        <div className="space-y-3">
          <Card className="p-4">
            <h2 className="text-[12.5px] font-bold">Manual runs</h2>
            <ul className="mt-2 space-y-2">
              {sources.length === 0 ? (
                <li className="text-[11.5px] ink-muted">Create a source to enable collection.</li>
              ) : (
                sources.map((source) => (
                  <li key={source._id} className="flex items-start justify-between gap-2 rounded-lg border border-[var(--border)] p-2">
                    <div className="min-w-0">
                      <p className="truncate text-[11.5px] font-semibold">{source.name}</p>
                      <p className="text-[10px] ink-muted">
                        {source.enabled ? source.schedule : "disabled"} · last: {source.lastRunStatus ?? "never"}
                      </p>
                    </div>
                    <RunSourceButton id={source._id} enabled={source.enabled} />
                  </li>
                ))
              )}
            </ul>
          </Card>

          <Card className="p-4">
            <h2 className="text-[12.5px] font-bold">Recent runs</h2>
            {runs.length === 0 ? (
              <p className="mt-2 text-[11.5px] ink-muted">No runs recorded.</p>
            ) : (
              <ul className="mt-2 space-y-2 text-[11px]">
                {runs.map((run) => (
                  <li key={run._id} className="border-b border-[var(--border)] pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-semibold">{run.sourceName}</span>
                      <Badge tone={run.status === "success" ? "success" : run.status === "failed" ? "danger" : "warning"}>{run.status}</Badge>
                    </div>
                    <p className="ink-muted">
                      {formatDate(run.startedAt)} · {run.itemsNew} new / {run.itemsSkippedDuplicates} dup / {run.itemsInvalid} invalid
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
