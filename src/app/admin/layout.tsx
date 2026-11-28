import type { ReactNode } from "react";
import { headers } from "next/headers";
import { AdminShell } from "@/components/admin/admin-shell";
import { getSession } from "@/lib/auth/session";
import { ensureSeeded } from "@/lib/bootstrap";

export const dynamic = "force-dynamic";

export const metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await ensureSeeded();
  const session = await getSession();
  const pathname = (await headers()).get("x-invoke-path") ?? "";

  if (!session) {
    // The login page lives in this segment, so only render chrome when signed in.
    return <>{children}</>;
  }

  return (
    <AdminShell user={{ name: session.name, email: session.email, role: session.role }} pathname={pathname}>
      {children}
    </AdminShell>
  );
}
