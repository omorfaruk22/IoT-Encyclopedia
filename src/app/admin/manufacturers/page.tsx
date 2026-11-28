import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { ResourceManager } from "@/components/admin/resource-manager";

export const dynamic = "force-dynamic";

export const metadata = { title: "Manufacturers" };

export default async function Page() {
  await requirePageSession("editor");
  return (
    <div>
      <AdminPageHeader title="Manufacturers" description="Vendors behind the parts. Slugs are referenced by sensors and boards." />
      <ResourceManager
        resourceKey="manufacturers"
      />
    </div>
  );
}
