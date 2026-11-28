import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { ProviderTable, type ProviderRow } from "@/components/admin/provider-table";
import { Alert, Stat } from "@/components/ui/primitives";
import { listProviderOverview } from "@/lib/data/providers";
import { PlugZap, ShieldCheck, TriangleAlert } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "API providers" };

export default async function AdminProvidersPage() {
  await requirePageSession("viewer");
  const providers = await listProviderOverview();

  const rows: ProviderRow[] = providers.map((provider) => ({
    providerId: provider.providerId,
    label: provider.label,
    summary: provider.summary,
    docsUrl: provider.docsUrl,
    implemented: provider.implemented,
    unavailableReason: provider.unavailableReason,
    configured: provider.configured,
    missingEnv: provider.missingEnv,
    status: provider.status,
    enabled: provider.enabled,
    priority: provider.priority,
    rateLimitPerMinute: provider.rateLimitPerMinute,
    timeoutMs: provider.timeoutMs,
    retries: provider.retries,
    notes: provider.notes,
    lastTest: provider.lastTest,
    lastSuccessAt: provider.lastSuccessAt,
    lastErrorAt: provider.lastErrorAt,
    totalSearches: provider.totalSearches,
    totalErrors: provider.totalErrors,
  }));

  const connected = rows.filter((row) => row.status === "connected").length;
  const waiting = rows.filter((row) => row.implemented && !row.configured).length;

  return (
    <div>
      <AdminPageHeader
        title="API providers"
        description="Where product data comes from. Each provider is an adapter; credentials live in the environment, never in the database."
      />

      <Alert tone="info" title="How this is wired">
        Search and import ask every enabled, configured provider in parallel. Failures are reported per provider and never
        block the ones that answered. Credentials are read from environment variables on the server — set them locally in
        <code className="mx-1 rounded bg-black/5 px-1 dark:bg-white/10">.env.local</code> and on Vercel under Settings →
        Environment Variables, then press <strong>Test</strong>.
      </Alert>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Stat label="Connected" value={connected} icon={<PlugZap className="h-4 w-4" />} />
        <Stat label="Awaiting credentials" value={waiting} icon={<TriangleAlert className="h-4 w-4" />} />
        <Stat label="Declared providers" value={rows.length} icon={<ShieldCheck className="h-4 w-4" />} />
      </div>

      <div className="mt-4">
        <ProviderTable providers={rows} />
      </div>
    </div>
  );
}
