import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { ImportConsole, type ImportProviderOption } from "@/components/admin/import-console";
import { Alert } from "@/components/ui/primitives";
import { listImportJobs, listProviderOverview } from "@/lib/data/providers";
import { activeProviders } from "@/lib/providers/search";
import { MAX_ITEMS_PER_RUN } from "@/lib/providers/import";

export const dynamic = "force-dynamic";
export const metadata = { title: "API import" };

export default async function AdminImportPage() {
  await requirePageSession("editor");
  const [overview, jobs] = await Promise.all([listProviderOverview(), listImportJobs(10)]);
  const runnable = activeProviders();

  const providers: ImportProviderOption[] = overview.map((provider) => ({
    providerId: provider.providerId,
    label: provider.label,
    enabled: provider.enabled,
    configured: provider.configured,
    implemented: provider.implemented,
    status: provider.status,
  }));

  const jobSummaries = jobs.map((job) => ({
    _id: job._id,
    query: job.query,
    status: job.status,
    total: job.total,
    imported: job.imported,
    duplicate: job.duplicate,
    blocked: job.blocked,
    failed: job.failed,
    createdAt: job.createdAt,
    items: (job.items ?? []).map((item) => ({ model: item.model, status: item.status, reason: item.reason })),
  }));

  return (
    <div>
      <AdminPageHeader
        title="API import"
        description="Search every connected provider for a part, merge what they say, and stage the result for review. Nothing is published from here."
      />

      {runnable.length <= 1 ? (
        <Alert tone="warning" title="Only the bundled catalogue can answer right now" className="mb-4">
          DigiKey, Mouser, Nexar and the licensed feed adapter are written and wired, but this environment has no
          credentials for them. Add the keys under{" "}
          <a className="underline" href="/admin/api-providers">API providers</a> and their results will appear in the same
          search.
        </Alert>
      ) : null}

      <ImportConsole providers={providers} jobs={jobSummaries} maxItemsPerRun={MAX_ITEMS_PER_RUN} />
    </div>
  );
}
