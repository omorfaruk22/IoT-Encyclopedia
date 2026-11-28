import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { ResourceManager } from "@/components/admin/resource-manager";

export const dynamic = "force-dynamic";

export const metadata = { title: "Projects" };

export default async function Page() {
  await requirePageSession("editor");
  return (
    <div>
      <AdminPageHeader title="Projects" description="Build guides with wiring, code and bills of materials." />
      <ResourceManager
        resourceKey="projects"
          publicHrefPrefix="/projects"
      />
    </div>
  );
}
