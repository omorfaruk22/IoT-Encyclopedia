import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { ResourceManager } from "@/components/admin/resource-manager";

export const dynamic = "force-dynamic";

export const metadata = { title: "Sensors" };

export default async function Page() {
  await requirePageSession("editor");
  return (
    <div>
      <AdminPageHeader title="Sensors" description="Every documented part. Editing a published sensor changes the public page immediately." />
      <ResourceManager
        resourceKey="sensors"
          publicHrefPrefix="/sensors"
      />
    </div>
  );
}
