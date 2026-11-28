import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Database, Eye, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "About the IoT Encyclopedia",
  description:
    "An independent, source-backed reference for IoT sensors and components — how the data is collected, verified and kept honest.",
};

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Verification over vibes",
    body: "Every sensor records where its data came from. Prices are labelled estimated unless a seller listing was confirmed; specifications cite the datasheet rather than a reseller's summary.",
  },
  {
    icon: Database,
    title: "One record, many surfaces",
    body: "Each part has a single canonical record in MongoDB. Listings, detail pages, comparisons and price tables are generated from it — there is no second copy to drift out of date.",
  },
  {
    icon: Eye,
    title: "No invented photography",
    body: "When we don't own a usable photo of a part, you get a clearly marked placeholder. Photos carry their source and licence in the gallery caption.",
  },
  {
    icon: BookOpen,
    title: "Built for builders",
    body: "Wiring voltage, current draw, pin limits, calibration traps and failure modes are first-class content — not footnotes under a marketing description.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> / <span className="text-[var(--ink)]">About</span>
      </nav>

      <header className="mt-3 border-b border-[var(--border)] pb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">About this encyclopedia</h1>
        <p className="mt-2 max-w-3xl text-[13.5px] leading-relaxed ink-muted">
          IoT part documentation is scattered across reseller pages, forum threads and datasheets written for engineers who
          already know the answer. This project collects the practical facts — what a part measures, how it is wired, what
          it really costs and where it fails — into one referenced record per component.
        </p>
      </header>

      <section className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Sensors documented", value: "39" },
          { label: "Boards profiled", value: "12" },
          { label: "Communication modules", value: "14" },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <p className="text-2xl font-bold text-brand-600">{stat.value}</p>
            <p className="text-[11.5px] ink-muted">{stat.label}</p>
          </Card>
        ))}
      </section>

      <section className="mt-10">
        <h2 className="section-title mb-4">Editorial principles</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {PRINCIPLES.map((principle) => (
            <Card key={principle.title} className="p-5">
              <principle.icon className="h-5 w-5 text-brand-600" />
              <h3 className="mt-2 text-[13.5px] font-bold">{principle.title}</h3>
              <p className="mt-1 text-[12.5px] leading-relaxed ink-muted">{principle.body}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="section-title mb-4">How the data is maintained</h2>
        <div className="space-y-3 text-[13px] leading-relaxed ink-muted">
          <p>
            A first pass of 39 sensors was seeded from manufacturer datasheets and public distributor listings dated
            15 November 2025. Each record carries its own sources list, and the price history collection keeps every
            snapshot so movement is visible rather than silently overwritten.
          </p>
          <p>
            Editors work through the admin dashboard. Publishing a change requires an authenticated session; every create,
            update and delete writes an entry to the activity log with the actor and a changed-field summary.
          </p>
          <p>
            Automation sources collect prices from permitted public pages on a schedule. Anything collected is stored as
            <strong> unverified</strong> until a human confirms it — automatic collection never promotes a price to
            verified.
          </p>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="section-title mb-4">Safety</h2>
        <p className="text-[13px] leading-relaxed ink-muted">
          Content here documents electronic parts, some of which run at mains voltage (for example energy-monitoring ICs
          and their surrounding circuitry). Nothing on this site is a substitute for local electrical codes or a licensed
          electrician. MQ-series sensors are not life-safety gas detectors, and no part documented here is certified for
          medical or life-critical use.
        </p>
      </section>

      <section className="mt-10 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-6">
        <h2 className="text-base font-bold">Corrections</h2>
        <p className="mt-1 text-[12.5px] ink-muted">
          Found an error or a price that has moved? Send it in with a source and it will be reviewed.
        </p>
        <Link href="/contact" className="mt-3 inline-flex h-9 items-center rounded-lg bg-brand-600 px-4 text-[12.5px] font-semibold text-white hover:bg-brand-700">
          Contact the editors
        </Link>
      </section>
    </div>
  );
}
