"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Loader2, ArrowRight, X } from "lucide-react";

interface Suggestion {
  name: string;
  slug: string;
  model: string;
  categorySlug: string;
  image: string | null;
}

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 30);
    } else {
      setQuery("");
      setResults([]);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const search = useCallback(async (term: string) => {
    if (term.trim().length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    try {
      const response = await fetch(`/api/search/suggest?q=${encodeURIComponent(term)}`, {
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Search failed");
      const data = (await response.json()) as { items: Suggestion[] };
      setResults(data.items ?? []);
      setActive(0);
    } catch (error) {
      if ((error as Error).name !== "AbortError") setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => void search(query), 220);
    return () => clearTimeout(timer);
  }, [query, search]);

  if (!open) return null;

  function submit(term: string) {
    onClose();
    router.push(`/search?q=${encodeURIComponent(term)}`);
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-24" role="dialog" aria-modal="true" aria-label="Global search">
      <button className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={onClose} aria-label="Close search" />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-float)]">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (results[active]) {
              onClose();
              router.push(`/sensors/${results[active].slug}`);
            } else if (query.trim()) {
              submit(query.trim());
            }
          }}
          className="flex items-center gap-3 border-b border-[var(--border)] px-4"
        >
          <Search className="h-4 w-4 text-[var(--ink-muted)]" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setActive((index) => Math.min(index + 1, results.length - 1));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActive((index) => Math.max(index - 1, 0));
              }
            }}
            placeholder="Search sensors, boards, protocols, categories…"
            className="h-14 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--ink-muted)]"
            aria-label="Search query"
          />
          {loading ? <Loader2 className="h-4 w-4 animate-spin text-[var(--ink-muted)]" /> : null}
          <button type="button" onClick={onClose} className="rounded-md p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </form>

        <div className="max-h-[60vh] overflow-y-auto scrollbar-thin">
          {results.length === 0 && query.length >= 2 && !loading ? (
            <div className="px-6 py-10 text-center text-sm ink-muted">
              No matches for “{query}”. Try a model number such as <span className="font-semibold">DHT22</span> or{" "}
              <span className="font-semibold">ESP32</span>.
            </div>
          ) : null}
          {results.length === 0 && query.length < 2 ? (
            <div className="px-6 py-6">
              <p className="text-[11px] font-semibold uppercase tracking-wide ink-muted">Quick links</p>
              <div className="mt-3 grid gap-1 sm:grid-cols-2">
                {[
                  { label: "All sensors", href: "/sensors" },
                  { label: "Categories", href: "/categories" },
                  { label: "IoT boards", href: "/boards" },
                  { label: "Compare sensors", href: "/compare" },
                  { label: "Tutorials", href: "/tutorials" },
                  { label: "Glossary", href: "/glossary" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-[var(--surface-muted)]"
                  >
                    {link.label}
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
          <ul>
            {results.map((item, index) => (
              <li key={item.slug}>
                <Link
                  href={`/sensors/${item.slug}`}
                  onClick={onClose}
                  onMouseEnter={() => setActive(index)}
                  className={`flex items-center gap-3 px-4 py-3 transition-colors ${index === active ? "bg-[var(--surface-muted)]" : ""}`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--surface-muted)]">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image} alt="" className="h-full w-full object-contain" loading="lazy" />
                    ) : (
                      <Search className="h-4 w-4 text-[var(--ink-muted)]" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{item.name}</span>
                    <span className="block truncate text-xs ink-muted">
                      {item.model} · {item.categorySlug.replace(/-/g, " ")}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-[var(--ink-muted)]" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2 text-[11px] ink-muted">
          <span>↑↓ to navigate · Enter to open · Esc to close</span>
          <button onClick={() => query.trim() && submit(query.trim())} className="font-semibold text-brand-600 hover:underline">
            See all results
          </button>
        </div>
      </div>
    </div>
  );
}
