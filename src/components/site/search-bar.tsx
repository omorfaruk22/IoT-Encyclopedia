"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { useI18n } from "./i18n-provider";

export function SearchBar({
  popular = [],
  placeholder,
  large = false,
  defaultValue = "",
  autoFocus = false,
}: {
  popular?: { label: string; href: string }[];
  placeholder?: string;
  large?: boolean;
  defaultValue?: string;
  autoFocus?: boolean;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue);

  return (
    <div className="w-full">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const term = query.trim();
          router.push(term ? `/search?q=${encodeURIComponent(term)}` : "/sensors");
        }}
        role="search"
        className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-[var(--shadow-card)]"
      >
        <Search className={large ? "ml-3 h-5 w-5 text-[var(--ink-muted)]" : "ml-2.5 h-4 w-4 text-[var(--ink-muted)]"} aria-hidden />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder ?? t("catalogue.searchPlaceholder")}
          autoFocus={autoFocus}
          aria-label={t("search.aria")}
          className={
            large
              ? "h-11 min-w-0 flex-1 bg-transparent text-sm outline-none"
              : "h-9 min-w-0 flex-1 bg-transparent text-[13px] outline-none"
          }
        />
        <Button type="submit" size={large ? "lg" : "md"} className="shrink-0 rounded-lg" aria-label={t("common.search")}>
          {/* On a phone the label would squeeze the field down to a few characters. */}
          <span className="hidden sm:inline">{t("common.search")}</span>
          <Search className="h-4 w-4 sm:hidden" aria-hidden />
        </Button>
      </form>
      {popular.length ? (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide ink-muted">{t("common.popular")}</span>
          {popular.map((item) => (
            <button
              key={item.href}
              type="button"
              onClick={() => router.push(item.href)}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium transition-colors hover:border-brand-400 hover:text-brand-600"
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
