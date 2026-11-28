import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { ResourceManager } from "@/components/admin/resource-manager";

export const dynamic = "force-dynamic";

export const metadata = { title: "Users" };

export default async function Page() {
  await requirePageSession("admin");
  return (
    <div>
      <AdminPageHeader title="Users" description="Staff accounts. Only admins can create or remove users." />
      <ResourceManager
        resourceKey="users"
      />
    </div>
  );
}
