"use client";

import { useEffect } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Unhandled application error", error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-900/20">
        <TriangleAlert className="h-7 w-7" />
      </span>
      <h1 className="mt-6 text-2xl font-bold">Something failed while rendering</h1>
      <p className="mt-2 text-[13.5px] ink-muted">
        The error has been logged. Retry the page — if it keeps failing, the database may be unavailable.
      </p>
      {error.digest ? <p className="mt-2 font-mono text-[11px] ink-muted">Reference: {error.digest}</p> : null}
      <button
        onClick={reset}
        className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
      >
        <RefreshCw className="h-4 w-4" /> Try again
      </button>
    </div>
  );
}
