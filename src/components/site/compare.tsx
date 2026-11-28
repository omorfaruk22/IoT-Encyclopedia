"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { GitCompareArrows, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "./i18n-provider";

const STORAGE_KEY = "iot-encyclopedia-compare";
const MAX_COMPARE = 4;

interface CompareContextValue {
  slugs: string[];
  toggle: (slug: string) => void;
  remove: (slug: string) => void;
  clear: () => void;
  has: (slug: string) => boolean;
  isFull: boolean;
  limit: number;
}

const CompareContext = createContext<CompareContextValue | null>(null);

function readStore(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === "string").slice(0, MAX_COMPARE) : [];
  } catch {
    return [];
  }
}

export function CompareProvider({ children }: { children: ReactNode }) {
  const [slugs, setSlugs] = useState<string[]>([]);

  useEffect(() => {
    setSlugs(readStore());
    const sync = () => setSlugs(readStore());
    window.addEventListener("storage", sync);
    window.addEventListener("iot-compare-change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("iot-compare-change", sync);
    };
  }, []);

  const persist = useCallback((next: string[]) => {
    setSlugs(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("iot-compare-change"));
  }, []);

  const toggle = useCallback(
    (slug: string) => {
      persist(slugs.includes(slug) ? slugs.filter((s) => s !== slug) : slugs.length >= MAX_COMPARE ? slugs : [...slugs, slug]);
    },
    [persist, slugs],
  );

  const remove = useCallback((slug: string) => persist(slugs.filter((s) => s !== slug)), [persist, slugs]);
  const clear = useCallback(() => persist([]), [persist]);

  const value = useMemo<CompareContextValue>(
    () => ({
      slugs,
      toggle,
      remove,
      clear,
      has: (slug: string) => slugs.includes(slug),
      isFull: slugs.length >= MAX_COMPARE,
      limit: MAX_COMPARE,
    }),
    [slugs, toggle, remove, clear],
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare(): CompareContextValue {
  const context = useContext(CompareContext);
  if (!context) {
    return { slugs: [], toggle: () => {}, remove: () => {}, clear: () => {}, has: () => false, isFull: false, limit: MAX_COMPARE };
  }
  return context;
}

export function CompareButton({ slug, className, variant = "compact" }: { slug: string; className?: string; variant?: "compact" | "full" }) {
  const { t } = useI18n();
  const { has, toggle, isFull } = useCompare();
  const active = has(slug);
  const disabled = !active && isFull;

  return (
    <button
      type="button"
      onClick={() => toggle(slug)}
      disabled={disabled}
      title={disabled ? "Compare list is full (max 4)" : active ? "Remove from comparison" : "Add to comparison"}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg border text-[12px] font-semibold transition-colors",
        variant === "full" ? "h-10 w-full px-3" : "h-9 px-2.5",
        active
          ? "border-brand-600 bg-brand-600/10 text-brand-700 dark:text-brand-300"
          : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-brand-400 hover:text-brand-600",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <GitCompareArrows className="h-3.5 w-3.5" />
      {active ? t("common.selected") : t("common.compare")}
    </button>
  );
}

export function CompareDock() {
  const { t } = useI18n();
  const { slugs, clear } = useCompare();
  if (slugs.length === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-3 z-40 mx-auto w-[min(94vw,34rem)] pb-[env(safe-area-inset-bottom)] sm:bottom-4">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 px-4 py-3 shadow-[var(--shadow-float)] backdrop-blur">
        <div className="flex items-center gap-2 text-[12.5px]">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600/10 text-brand-600">
            <GitCompareArrows className="h-4 w-4" />
          </span>
          <span className="font-semibold">
            {slugs.length} {t("common.selected")}
          </span>
          <span className="hidden ink-muted sm:inline">{t("common.forComparison")}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={clear} className="rounded-md p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]" aria-label={t("common.clearComparison")}>
            <X className="h-4 w-4" />
          </button>
          <Link
            href="/compare"
            className="inline-flex h-9 items-center rounded-lg bg-brand-600 px-3 text-[12px] font-semibold text-white hover:bg-brand-700"
          >
            {t("common.compareNow")}
          </Link>
        </div>
      </div>
    </div>
  );
}
