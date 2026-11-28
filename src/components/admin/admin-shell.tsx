"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  BookOpen,
  Boxes,
  Building2,
  Cpu,
  Download,
  FileText,
  FolderTree,
  Gauge,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  PlugZap,
  Radio,
  Search,
  Settings,
  Sparkles,
  Tags,
  Users,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const NAV = [
  { group: "Overview", items: [{ href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard }] },
  {
    group: "Catalog",
    items: [
      { href: "/admin/sensors", label: "Sensors", icon: Cpu },
      { href: "/admin/categories", label: "Categories", icon: FolderTree },
      { href: "/admin/manufacturers", label: "Manufacturers", icon: Building2 },
      { href: "/admin/boards", label: "Boards", icon: Boxes },
      { href: "/admin/modules", label: "Communication", icon: Radio },
    ],
  },
  {
    group: "Editorial",
    items: [
      { href: "/admin/projects", label: "Projects", icon: FileText },
      { href: "/admin/tutorials", label: "Tutorials", icon: BookOpen },
      { href: "/admin/glossary", label: "Glossary", icon: Tags },
    ],
  },
  {
    group: "Operations",
    items: [
      { href: "/admin/submissions", label: "Submissions", icon: Inbox },
      { href: "/admin/automation", label: "Automation", icon: Sparkles },
      { href: "/admin/api-providers", label: "API providers", icon: PlugZap },
      { href: "/admin/api-import", label: "API import", icon: Download },
      { href: "/admin/price-history", label: "Price history", icon: BarChart3 },
      { href: "/admin/media", label: "Media", icon: ImageIcon },
      { href: "/admin/messages", label: "Messages", icon: Mail },
    ],
  },
  {
    group: "System",
    items: [
      { href: "/admin/users", label: "Users", icon: Users },
      { href: "/admin/activity", label: "Activity log", icon: Activity },
      { href: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function AdminShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: string };
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="min-h-screen bg-[var(--page)] lg:grid lg:grid-cols-[248px_1fr]">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-[var(--border)] bg-[var(--surface)] transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-[var(--border)] px-4">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <span className="text-[12px] font-bold uppercase tracking-wide">IoT Encyclopedia</span>
            <Badge tone="brand">Admin</Badge>
          </Link>
          <button onClick={() => setOpen(false)} className="rounded p-1 lg:hidden" aria-label="Close menu">
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3 scrollbar-thin">
          {NAV.map((section) => (
            <div key={section.group} className="mb-4">
              <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider ink-muted">{section.group}</p>
              <ul className="space-y-0.5">
                {section.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] font-medium transition-colors",
                        isActive(item.href)
                          ? "bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-200"
                          : "ink-muted hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]",
                      )}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-[var(--border)] p-3">
          <div className="rounded-lg bg-[var(--surface-muted)] p-2.5">
            <p className="truncate text-[12px] font-semibold">{user.name}</p>
            <p className="truncate text-[10.5px] ink-muted">{user.email}</p>
            <div className="mt-1.5 flex items-center justify-between">
              <Badge tone={user.role === "admin" ? "brand" : "neutral"}>{user.role}</Badge>
              <button onClick={signOut} disabled={signingOut} className="inline-flex items-center gap-1 text-[11px] font-semibold ink-muted hover:text-danger-500">
                <LogOut className="h-3 w-3" /> {signingOut ? "…" : "Sign out"}
              </button>
            </div>
          </div>
          <Link href="/" className="mt-2 block text-center text-[11px] ink-muted hover:text-brand-600">
            View public site ↗
          </Link>
        </div>
      </aside>

      {open ? <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} /> : null}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 backdrop-blur">
          <button onClick={() => setOpen(true)} className="rounded p-1 lg:hidden" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1" />
          <Link href="/search" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[11.5px] ink-muted hover:border-brand-400">
            <Search className="h-3.5 w-3.5" /> Public search
          </Link>
          <Link href="/admin/dashboard" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[11.5px] ink-muted hover:border-brand-400">
            <Gauge className="h-3.5 w-3.5" /> Status
          </Link>
        </header>
        <main className="mx-auto w-full max-w-[1400px] p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}

export function AdminPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-xl font-bold">{title}</h1>
        {description ? <p className="mt-0.5 text-[12.5px] ink-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
