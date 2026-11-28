import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";
import { getSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin sign-in",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/admin/dashboard");

  const showDemoHint = process.env.NODE_ENV !== "production";

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--page)] px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-xl font-bold">Editorial sign-in</h1>
          <p className="mt-1 text-[12.5px] ink-muted">Staff access to the IoT Encyclopedia database.</p>
        </div>

        <div className="card p-6">
          <LoginForm />
        </div>

        {showDemoHint ? (
          <p className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-center text-[11px] ink-muted">
            Seeded development account: <strong>admin@iotencyclopedia.dev</strong> / <strong>Admin1234!</strong>
          </p>
        ) : null}

        <p className="mt-4 text-center text-[11.5px] ink-muted">
          <Link href="/" className="hover:text-brand-600">← Back to the public site</Link>
        </p>
      </div>
    </div>
  );
}
