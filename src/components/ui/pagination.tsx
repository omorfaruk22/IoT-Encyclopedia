import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { getI18n } from "@/lib/i18n/server";

export async function Pagination({
  page,
  totalPages,
  buildHref,
  className,
}: {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
  className?: string;
}) {
  const { t } = await getI18n();
  if (totalPages <= 1) return null;
  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  const visible = Array.from(pages)
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);

  const item = "flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm transition-colors";
  return (
    <nav className={cn("flex items-center justify-center gap-1.5", className)} aria-label={t("common.pagination")}>
      <Link
        href={buildHref(Math.max(1, page - 1))}
        aria-disabled={page === 1}
        className={cn(item, "border-[var(--border)] bg-[var(--surface)]", page === 1 && "pointer-events-none opacity-40")}
      >
        <ChevronLeft className="h-4 w-4" />
        <span className="sr-only">{t("common.previous")}</span>
      </Link>
      {visible.map((p, index) => {
        const previous = visible[index - 1];
        const gap = previous !== undefined && p - previous > 1;
        return (
          <span key={p} className="flex items-center gap-1.5">
            {gap ? <span className="px-1 text-sm ink-muted">…</span> : null}
            <Link
              href={buildHref(p)}
              aria-current={p === page ? "page" : undefined}
              className={cn(
                item,
                p === page
                  ? "border-brand-600 bg-brand-600 font-semibold text-white"
                  : "border-[var(--border)] bg-[var(--surface)] hover:border-brand-400",
              )}
            >
              {p}
            </Link>
          </span>
        );
      })}
      <Link
        href={buildHref(Math.min(totalPages, page + 1))}
        aria-disabled={page === totalPages}
        className={cn(
          item,
          "border-[var(--border)] bg-[var(--surface)]",
          page === totalPages && "pointer-events-none opacity-40",
        )}
      >
        <ChevronRight className="h-4 w-4" />
        <span className="sr-only">{t("common.next")}</span>
      </Link>
    </nav>
  );
}
