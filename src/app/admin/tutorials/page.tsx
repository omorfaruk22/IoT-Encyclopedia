import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { ResourceManager } from "@/components/admin/resource-manager";

export const dynamic = "force-dynamic";

export const metadata = { title: "Tutorials" };

export default async function Page() {
  await requirePageSession("editor");
  return (
    <div>
      <AdminPageHeader title="Tutorials" description="Long-form explanations of buses, calibration, power and deployment." />
      <ResourceManager
        resourceKey="tutorials"
          publicHrefPrefix="/tutorials"
      />
    </div>
  );
}
