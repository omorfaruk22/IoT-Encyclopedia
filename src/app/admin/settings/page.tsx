import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { SettingsForm } from "@/components/admin/settings-form";
import { Card } from "@/components/ui/primitives";
import { getSettings } from "@/lib/data/admin";
import { storageMode } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const session = await requirePageSession("editor");
  const settings = await getSettings();

  return (
    <div>
      <AdminPageHeader title="Settings" description="Public identity, feature flags and automation defaults." />
      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <SettingsForm
          role={session.role}
          initial={{
            siteName: settings.siteName,
            tagline: settings.tagline,
            description: settings.description,
            contactEmail: settings.contactEmail,
            announcement: settings.announcement ?? "",
            maintenanceMode: settings.maintenanceMode,
            showEstimates: settings.priceDefaults.showEstimates,
            automationEnabled: settings.automation.enabled,
            automationSchedule: settings.automation.scheduleCron,
            automationRequireApproval: settings.automation.requireApproval,
          }}
        />
        <Card className="h-fit p-4">
          <h2 className="text-[12.5px] font-bold">Runtime</h2>
          <dl className="mt-2 space-y-2 text-[11.5px]">
            <div className="flex justify-between"><dt className="ink-muted">Storage</dt><dd className="font-semibold">{storageMode().label}</dd></div>
            <div className="flex justify-between"><dt className="ink-muted">Node</dt><dd className="font-semibold">{process.version}</dd></div>
            <div className="flex justify-between"><dt className="ink-muted">Cron secret</dt><dd className="font-semibold">{process.env.CRON_SECRET ? "set" : "missing"}</dd></div>
            <div className="flex justify-between"><dt className="ink-muted">Mongo URI</dt><dd className="font-semibold">{process.env.MONGODB_URI ? "set" : "missing"}</dd></div>
            <div className="flex justify-between"><dt className="ink-muted">Last settings edit</dt><dd className="font-semibold">{settings.updatedBy ?? "—"}</dd></div>
          </dl>
        </Card>
      </div>
    </div>
  );
}
