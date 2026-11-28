import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { MediaManager } from "@/components/admin/media-manager";
import { listMedia } from "@/lib/data/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Media" };

export default async function AdminMediaPage() {
  await requirePageSession("editor");
  const media = await listMedia();

  return (
    <div>
      <AdminPageHeader
        title="Media library"
        description="Image references with their credit and licence. Files live in /public/images; this collection records where each photo came from."
      />
      <MediaManager
        initial={media.map((item) => ({
          _id: item._id,
          url: item.url,
          alt: item.alt,
          folder: item.folder,
          credit: item.credit,
          license: item.license,
          uploadedBy: item.uploadedBy,
          createdAt: item.createdAt,
        }))}
      />
    </div>
  );
}
