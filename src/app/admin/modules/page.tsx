import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { ResourceManager } from "@/components/admin/resource-manager";

export const dynamic = "force-dynamic";

export const metadata = { title: "Communication modules" };

export default async function Page() {
  await requirePageSession("editor");
  return (
    <div>
      <AdminPageHeader title="Communication modules" description="Radios, cellular modems and wired transceivers." />
      <ResourceManager
        resourceKey="modules"
          publicHrefPrefix="/communication"
      />
    </div>
  );
}
