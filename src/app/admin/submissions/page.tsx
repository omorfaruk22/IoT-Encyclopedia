import { requirePageSession } from "@/lib/auth/guard";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { SubmissionReview } from "@/components/admin/submission-review";
import { listSubmissions } from "@/lib/data/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Submissions" };

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePageSession("editor");
  const params = await searchParams;
  const status = typeof params.status === "string" ? params.status : "pending";
  const submissions = await listSubmissions(status === "all" ? undefined : status);

  return (
    <div>
      <AdminPageHeader
        title="Submission inbox"
        description="Collected and submitted parts wait here until a human approves them. Approving marks the item reviewed; publishing is always a separate, explicit act."
      />
      <div className="mb-3 flex gap-1.5">
        {["pending", "approved", "rejected", "all"].map((value) => (
          <a
            key={value}
            href={`/admin/submissions?status=${value}`}
            className={`rounded-full border px-3 py-1 text-[11.5px] font-semibold capitalize ${
              status === value ? "border-brand-600 bg-brand-600 text-white" : "border-[var(--border)] hover:border-brand-400"
            }`}
          >
            {value}
          </a>
        ))}
      </div>
      <SubmissionReview
        submissions={submissions.map((submission) => ({
          _id: submission._id,
          sourceName: submission.sourceName,
          type: submission.type,
          summary: submission.summary,
          status: submission.status,
          dedupeKey: submission.dedupeKey,
          payload: submission.payload,
          createdAt: submission.createdAt,
        }))}
      />
    </div>
  );
}
