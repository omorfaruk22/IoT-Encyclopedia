import type { Metadata } from "next";
import Link from "next/link";
import { CompareTable } from "@/components/site/compare-table";

export const metadata: Metadata = {
  title: "Compare IoT Sensors — Side-by-Side Specifications",
  description:
    "Compare up to four IoT sensors side by side: voltage, current, range, accuracy, resolution, protocol, price and applications.",
};

export default function ComparePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> / <span className="text-[var(--ink)]">Compare</span>
      </nav>
      <header className="mt-3 border-b border-[var(--border)] pb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Compare Sensors</h1>
        <p className="mt-1 max-w-3xl text-[13.5px] ink-muted">
          Select 2–4 sensors to compare electrical requirements, measurement performance, price and applications. The
          selection is stored in your browser.
        </p>
      </header>
      <div className="mt-6">
        <CompareTable />
      </div>
    </div>
  );
}
