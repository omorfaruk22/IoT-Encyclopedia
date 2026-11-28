"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Badge, EmptyState, Input } from "@/components/ui/primitives";

export interface GlossaryEntry {
  slug: string;
  term: string;
  definition: string;
  category: string;
  related?: string[];
}

export function GlossaryList({ terms }: { terms: GlossaryEntry[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const categories = useMemo(
    () => Array.from(new Set(terms.map((term) => term.category))).sort(),
    [terms],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return terms
      .filter((term) => (category === "all" ? true : term.category === category))
      .filter((term) =>
        needle
          ? term.term.toLowerCase().includes(needle) || term.definition.toLowerCase().includes(needle)
          : true,
      )
      .sort((a, b) => a.term.localeCompare(b.term));
  }, [terms, query, category]);

  const grouped = useMemo(() => {
    const map = new Map<string, GlossaryEntry[]>();
    for (const term of filtered) {
      const letter = term.term[0]?.toUpperCase() ?? "#";
      map.set(letter, [...(map.get(letter) ?? []), term]);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search terms and definitions…" className="pl-9" />
        </div>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="h-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
        >
          <option value="all">All categories</option>
          {categories.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
        <span className="text-[11.5px] ink-muted">{filtered.length} terms</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState className="mt-6" title="No matching terms" description="Try a shorter query or clear the category filter." />
      ) : (
        <div className="mt-6 space-y-8">
          {grouped.map(([letter, entries]) => (
            <section key={letter} id={`letter-${letter}`}>
              <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-600 text-[12px] text-white">{letter}</span>
              </h2>
              <dl className="grid gap-3 md:grid-cols-2">
                {entries.map((entry) => (
                  <div key={entry.slug} id={entry.slug} className="card scroll-mt-24 p-4">
                    <dt className="text-[13.5px] font-bold">{entry.term}</dt>
                    <dd className="mt-1 text-[12.5px] leading-relaxed ink-muted">{entry.definition}</dd>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <Badge tone="brand">{entry.category}</Badge>
                      {(entry.related ?? []).slice(0, 3).map((related) => (
                        <a key={related} href={`#${related}`} className="text-[11px] font-medium text-brand-600 hover:underline">
                          {related}
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
