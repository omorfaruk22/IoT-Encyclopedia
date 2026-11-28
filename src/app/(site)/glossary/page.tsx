import type { Metadata } from "next";
import Link from "next/link";
import { GlossaryList } from "@/components/site/glossary-list";
import { listGlossary } from "@/lib/data/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "IoT Glossary — Sensor & Electronics Terms Explained",
  description:
    "Plain-language definitions of IoT and sensor terminology: ADC, I²C, SPI, UART, hysteresis, calibration, drift, duty cycle, LoRa, MQTT and more.",
};

export default async function GlossaryPage() {
  const terms = await listGlossary();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> / <span className="text-[var(--ink)]">Glossary</span>
      </nav>
      <header className="mt-3 border-b border-[var(--border)] pb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">IoT &amp; Sensor Glossary</h1>
        <p className="mt-1 max-w-3xl text-[13.5px] ink-muted">
          {terms.length} terms in shorthand-free language, with the practical catch that datasheets usually leave out.
        </p>
      </header>
      <div className="mt-6">
        <GlossaryList
          terms={terms.map((term) => ({
            slug: term.slug,
            term: term.term,
            definition: term.definition,
            category: term.category,
            related: term.related ?? [],
          }))}
        />
      </div>
    </div>
  );
}
