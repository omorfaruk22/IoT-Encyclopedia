"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/primitives";

export function SearchBar({
  popular = [],
  placeholder = "Search sensors, models, categories…",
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
          placeholder={placeholder}
          autoFocus={autoFocus}
          aria-label="Search the encyclopedia"
          className={large ? "h-11 flex-1 bg-transparent text-sm outline-none" : "h-9 flex-1 bg-transparent text-[13px] outline-none"}
        />
        <Button type="submit" size={large ? "lg" : "md"} className="shrink-0 rounded-lg">
          Search
        </Button>
      </form>
      {popular.length ? (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide ink-muted">Popular:</span>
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
