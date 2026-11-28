"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Search, UserRound, X, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher, useI18n } from "./i18n-provider";
import { Logo } from "./logo";
import { SearchDialog } from "./search-dialog";

export interface NavItem {
  label: string;
  href: string;
}
export interface NavCategory {
  name: string;
  slug: string;
}

interface HeaderProps {
  siteName: string;
  tagline: string;
  categories: NavCategory[];
  boards: NavCategory[];
  session: { name: string; role: string } | null;
  announcement?: string;
}

export function Header({ siteName, tagline, categories, boards, session, announcement }: HeaderProps) {
  const { t } = useI18n();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href));

  const primary = [
    { label: t("nav.home"), href: "/" },
    { label: t("nav.sensors"), href: "/sensors" },
    { label: t("nav.categories"), href: "/categories" },
    { label: t("nav.boards"), href: "/boards" },
    { label: t("nav.projects"), href: "/projects" },
    { label: t("nav.tutorials"), href: "/tutorials" },
    { label: t("nav.prices"), href: "/prices" },
    { label: t("nav.about"), href: "/about" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md">
      {announcement ? (
        <div className="bg-gradient-to-r from-navy-900 via-brand-700 to-accent-600 px-4 py-1.5 text-center text-[11px] font-medium text-white">
          {announcement}
        </div>
      ) : null}
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-3 sm:h-16 sm:gap-3 sm:px-6 lg:px-8">
        <Logo siteName={siteName} tagline={tagline} />

        <nav className="ml-auto hidden items-center gap-0.5 xl:flex" aria-label={t("nav.mainNavigation")}>
          {primary.map((item) => {
            const hasMenu =
              (item.href === "/sensors" && true) ||
              (item.href === "/categories" && categories.length > 0) ||
              (item.href === "/boards" && boards.length > 0);
            if (!hasMenu) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                    isActive(item.href)
                      ? "bg-brand-600 text-white"
                      : "text-[var(--ink)] hover:bg-[var(--surface-muted)]",
                  )}
                >
                  {item.label}
                </Link>
              );
            }
            const items =
              item.href === "/categories"
                ? categories.map((c) => ({ label: c.name, href: `/categories/${c.slug}` }))
                : item.href === "/boards"
                  ? boards.map((b) => ({ label: b.name, href: `/boards/${b.slug}` }))
                  : [
                    { label: t("nav.allSensors"), href: "/sensors" },
                    { label: t("nav.compareSensors"), href: "/compare" },
                  ];
            return (
              <div
                key={item.href}
                className="relative"
                onMouseEnter={() => setOpenMenu(item.href)}
                onMouseLeave={() => setOpenMenu(null)}
              >
                <button
                  type="button"
                  aria-expanded={openMenu === item.href}
                  onClick={() => setOpenMenu(openMenu === item.href ? null : item.href)}
                  className={cn(
                    "flex items-center gap-1 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                    isActive(item.href)
                      ? "bg-brand-600 text-white"
                      : "text-[var(--ink)] hover:bg-[var(--surface-muted)]",
                  )}
                >
                  {item.label}
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                {openMenu === item.href ? (
                  <div className="absolute left-0 top-full w-64 pt-1">
                    <div className="max-h-[70vh] overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-[var(--shadow-float)] scrollbar-thin">
                      {items.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className="block rounded-lg px-3 py-2 text-[13px] hover:bg-[var(--surface-muted)]"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-1.5 xl:ml-2">
          <LocaleSwitcher className="hidden sm:inline-flex" />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={t("nav.openSearch")}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] transition-colors hover:text-brand-600"
          >
            <Search className="h-4 w-4" />
          </button>
          {session ? (
            <Link
              href="/admin/dashboard"
              className="hidden h-9 items-center gap-2 rounded-lg bg-navy-900 px-3 text-xs font-semibold text-white hover:bg-navy-800 sm:flex dark:bg-navy-100 dark:text-navy-950"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              {t("nav.admin")}
            </Link>
          ) : (
            <Link
              href="/admin/login"
              className="hidden h-9 items-center gap-2 rounded-lg bg-brand-600 px-3.5 text-xs font-semibold text-white hover:bg-brand-700 sm:flex"
            >
              <UserRound className="h-3.5 w-3.5" />
              {t("nav.signIn")}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={t("nav.toggleMenu")}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] xl:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-[var(--border)] bg-[var(--surface)] px-4 pb-6 pt-3 xl:hidden">
          <div className="mb-3 flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 sm:hidden">
            <span className="text-[11px] font-semibold uppercase tracking-wide ink-muted">{t("nav.language")}</span>
            <LocaleSwitcher />
          </div>
          <div className="grid gap-1">
            {primary.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium",
                  isActive(item.href) ? "bg-brand-600 text-white" : "hover:bg-[var(--surface-muted)]",
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {categories.slice(0, 6).map((category) => (
              <Link
                key={category.slug}
                href={`/categories/${category.slug}`}
                className="truncate rounded-lg border border-[var(--border)] px-2.5 py-2 text-[12px] ink-muted"
              >
                {category.name}
              </Link>
            ))}
          </div>
          <Link
            href={session ? "/admin/dashboard" : "/admin/login"}
            className="mt-4 flex h-11 items-center justify-center rounded-lg bg-brand-600 text-sm font-semibold text-white"
          >
            {session ? t("nav.openDashboard") : t("nav.adminSignIn")}
          </Link>
        </div>
      ) : null}

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
