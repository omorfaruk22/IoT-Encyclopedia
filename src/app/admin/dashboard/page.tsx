import Link from "next/link";
import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { Badge, Card } from "@/components/ui/primitives";
import { countSensors, getTrendingSensors } from "@/lib/data/sensors";
import {
  countPendingSubmissions,
  listActivity,
  listCollectionRuns,
  listContactMessages,
  listNewsletterSubscribers,
  listSubmissions,
  listUsers,
} from "@/lib/data/admin";
import { listBoards, listCategories, listCommunicationDevices, listManufacturers } from "@/lib/data/catalog";
import { listGlossary, listProjects, listTutorials } from "@/lib/data/content";
import { storageMode } from "@/lib/db";
import { formatDate, formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Dashboard" };

export default async function AdminDashboardPage() {
  const session = await requirePageSession();

  const [
    sensorCount,
    categories,
    manufacturers,
    boards,
    modules,
    projects,
    tutorials,
    glossary,
    users,
    pending,
    submissions,
    messages,
    subscribers,
    activity,
    runs,
    trending,
  ] = await Promise.all([
    countSensors(true),
    listCategories({ includeDraft: true }),
    listManufacturers({ includeDraft: true }),
    listBoards({ includeDraft: true }),
    listCommunicationDevices({ includeDraft: true }),
    listProjects({ includeDraft: true }),
    listTutorials({ includeDraft: true }),
    listGlossary({ includeDraft: true }),
    listUsers(),
    countPendingSubmissions(),
    listSubmissions("pending"),
    listContactMessages(5),
    listNewsletterSubscribers(),
    listActivity(8),
    listCollectionRuns(4),
    getTrendingSensors(4),
  ]);

  const stats = [
    { label: "Sensors", value: sensorCount, href: "/admin/sensors" },
    { label: "Categories", value: categories.length, href: "/admin/categories" },
    { label: "Manufacturers", value: manufacturers.length, href: "/admin/manufacturers" },
    { label: "Boards", value: boards.length, href: "/admin/boards" },
    { label: "Modules", value: modules.length, href: "/admin/modules" },
    { label: "Projects", value: projects.length, href: "/admin/projects" },
    { label: "Tutorials", value: tutorials.length, href: "/admin/tutorials" },
    { label: "Glossary", value: glossary.length, href: "/admin/glossary" },
  ];

  return (
    <div>
      <AdminPageHeader
        title={`Welcome back, ${session.name.split(" ")[0]}`}
        description={`Signed in as ${session.role} · storage: ${storageMode().label} · ${users.length} staff accounts`}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="card p-4 hover:border-brand-400">
            <p className="text-[10px] font-bold uppercase tracking-wide ink-muted">{stat.label}</p>
            <p className="mt-1 text-2xl font-bold">{stat.value}</p>
          </Link>
        ))}
      </div>

      {pending > 0 ? (
        <Card className="mt-4 flex flex-wrap items-center justify-between gap-2 border-amber-300 bg-amber-50 p-4 dark:border-amber-700/50 dark:bg-amber-900/20">
          <div>
            <p className="text-[12.5px] font-bold">{pending} submission{pending === 1 ? "" : "s"} waiting for review</p>
            <p className="text-[11px] ink-muted">Nothing is published automatically — review the payload and approve what is correct.</p>
          </div>
          <Link href="/admin/submissions" className="rounded-lg bg-amber-600 px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-amber-700">
            Review queue
          </Link>
        </Card>
      ) : null}

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[12.5px] font-bold">Recent activity</h2>
            <Link href="/admin/activity" className="text-[11px] font-semibold text-brand-600 hover:underline">Full log →</Link>
          </div>
          <ul className="mt-2 divide-y divide-[var(--border)]">
            {activity.length === 0 ? (
              <li className="py-3 text-[12px] ink-muted">No activity recorded yet.</li>
            ) : (
              activity.map((entry) => (
                <li key={entry._id} className="flex items-start justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-[12px]">
                      <span className="font-semibold">{entry.actor}</span>{" "}
                      <span className="ink-muted">{entry.action} {entry.entity}</span>
                      {entry.detail ? <span className="ink-muted"> — {entry.detail}</span> : null}
                    </p>
                  </div>
                  <span className="shrink-0 text-[10.5px] ink-muted">{formatDate(entry.createdAt)}</span>
                </li>
              ))
            )}
          </ul>
        </Card>

        <div className="space-y-4">
          <Card className="p-4">
            <h2 className="text-[12.5px] font-bold">Inbox</h2>
            <ul className="mt-2 space-y-2 text-[11.5px]">
              <li className="flex justify-between"><span className="ink-muted">Pending submissions</span><span className="font-semibold">{submissions.length}</span></li>
              <li className="flex justify-between"><span className="ink-muted">Contact messages</span><span className="font-semibold">{messages.length}</span></li>
              <li className="flex justify-between"><span className="ink-muted">Newsletter subscribers</span><span className="font-semibold">{subscribers.length}</span></li>
            </ul>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Link href="/admin/messages" className="rounded-md border border-[var(--border)] px-2 py-1 text-[11px] font-semibold hover:border-brand-400">Messages</Link>
              <Link href="/admin/submissions" className="rounded-md border border-[var(--border)] px-2 py-1 text-[11px] font-semibold hover:border-brand-400">Submissions</Link>
            </div>
          </Card>

          <Card className="p-4">
            <h2 className="text-[12.5px] font-bold">Last collection runs</h2>
            {runs.length === 0 ? (
              <p className="mt-2 text-[11.5px] ink-muted">No automated collection has run yet.</p>
            ) : (
              <ul className="mt-2 space-y-2 text-[11.5px]">
                {runs.map((run) => (
                  <li key={run._id} className="flex items-center justify-between gap-2">
                    <span className="truncate ink-muted">{run.sourceName}</span>
                    <Badge tone={run.status === "success" ? "success" : run.status === "failed" ? "danger" : "warning"}>{run.status}</Badge>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/admin/automation" className="mt-3 block text-[11px] font-semibold text-brand-600 hover:underline">Automation settings →</Link>
          </Card>
        </div>
      </div>

      <Card className="mt-4 p-4">
        <h2 className="text-[12.5px] font-bold">Most viewed sensors</h2>
        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {trending.map((sensor) => (
            <Link key={sensor.slug} href={`/sensors/${sensor.slug}`} className="rounded-lg border border-[var(--border)] p-2.5 hover:border-brand-400">
              <p className="truncate text-[12px] font-semibold">{sensor.name}</p>
              <p className="text-[10.5px] ink-muted">
                {sensor.views} views · {sensor.pricing.bdt.avg != null ? formatMoney(sensor.pricing.bdt.avg, "BDT") : "no price"}
              </p>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
