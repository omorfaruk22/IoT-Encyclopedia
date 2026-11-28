import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { ResourceManager } from "@/components/admin/resource-manager";

export const dynamic = "force-dynamic";

export const metadata = { title: "Boards" };

export default async function Page() {
  await requirePageSession("editor");
  return (
    <div>
      <AdminPageHeader title="Boards" description="Development boards, microcontrollers and single-board computers." />
      <ResourceManager
        resourceKey="boards"
          publicHrefPrefix="/boards"
      />
    </div>
  );
}
