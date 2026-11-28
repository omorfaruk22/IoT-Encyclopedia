import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { Card } from "@/components/ui/primitives";
import { listActivity, listCollectionRuns } from "@/lib/data/admin";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Activity log" };

export default async function AdminActivityPage() {
  await requirePageSession("editor");
  const [activity, runs] = await Promise.all([listActivity(200), listCollectionRuns(20)]);

  return (
    <div>
      <AdminPageHeader
        title="Activity log"
        description="Append-only record of editorial and automation actions, newest first."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden p-0">
          <h2 className="border-b border-[var(--border)] px-4 py-2.5 text-[12.5px] font-bold">Editorial actions</h2>
          <ul className="max-h-[70vh] divide-y divide-[var(--border)] overflow-y-auto text-[11.5px] scrollbar-thin">
            {activity.map((entry) => (
              <li key={entry._id} className="flex items-start justify-between gap-3 px-4 py-2">
                <div className="min-w-0">
                  <p className="truncate">
                    <span className="font-semibold">{entry.actor}</span>{" "}
                    <span className="ink-muted">{entry.action} {entry.entity}</span>
                  </p>
                  {entry.detail ? <p className="truncate text-[10.5px] ink-muted">{entry.detail}</p> : null}
                </div>
                <span className="shrink-0 text-[10px] ink-muted">{formatDate(entry.createdAt)}</span>
              </li>
            ))}
            {activity.length === 0 ? <li className="px-4 py-6 text-center ink-muted">No activity.</li> : null}
          </ul>
        </Card>

        <Card className="overflow-hidden p-0">
          <h2 className="border-b border-[var(--border)] px-4 py-2.5 text-[12.5px] font-bold">Collection runs</h2>
          <ul className="max-h-[70vh] divide-y divide-[var(--border)] overflow-y-auto text-[11.5px] scrollbar-thin">
            {runs.map((run) => (
              <li key={run._id} className="px-4 py-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{run.sourceName}</span>
                  <span className={`text-[10px] font-bold uppercase ${run.status === "failed" ? "text-danger-500" : "ink-muted"}`}>{run.status}</span>
                </div>
                <p className="ink-muted">
                  {formatDate(run.startedAt)} · {run.trigger} · {run.message}
                </p>
              </li>
            ))}
            {runs.length === 0 ? <li className="px-4 py-6 text-center ink-muted">No runs.</li> : null}
          </ul>
        </Card>
      </div>
    </div>
  );
}
