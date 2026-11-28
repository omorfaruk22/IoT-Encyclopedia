import type { Metadata } from "next";
import Link from "next/link";
import { Cpu } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { BoardCard } from "@/components/site/cards";
import { listBoards } from "@/lib/data/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "IoT Boards & Controllers — Pinouts, GPIO and Compatibility",
  description:
    "Compare ESP32, ESP8266, Arduino, Raspberry Pi, Pico, STM32 and Teensy boards: processor, memory, GPIO, voltage, connectivity and sensor compatibility.",
};

const KINDS = [
  { value: "all", label: "All" },
  { value: "board", label: "Development boards" },
  { value: "controller", label: "Microcontrollers" },
  { value: "single-board-computer", label: "Single-board computers" },
];

export default async function BoardsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const kind = typeof params.kind === "string" ? params.kind : "all";
  const boards = await listBoards({ kind });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-[11.5px] ink-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link> / <span className="text-[var(--ink)]">IoT Boards</span>
      </nav>
      <header className="mt-3 border-b border-[var(--border)] pb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">IoT Boards &amp; Controllers</h1>
        <p className="mt-1 max-w-3xl text-[13.5px] ink-muted">
          Voltage limits, GPIO constraints, peripherals and which sensor families each board supports — including the
          traps (3.3 V logic, single ADC, input-only pins).
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {KINDS.map((option) => (
            <Link
              key={option.value}
              href={option.value === "all" ? "/boards" : `/boards?kind=${option.value}`}
              className={`rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition-colors ${
                kind === option.value
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-[var(--border)] bg-[var(--surface)] ink-muted hover:border-brand-400"
              }`}
            >
              {option.label}
            </Link>
          ))}
        </div>
      </header>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {boards.map((board) => (
          <BoardCard
            key={board.slug}
            name={board.name}
            slug={board.slug}
            processor={board.processor}
            connectivity={board.connectivity.length ? board.connectivity : board.interfaces.slice(0, 2)}
            image={board.images[0]?.url ?? null}
          />
        ))}
      </div>

      <section className="mt-10 card p-6">
        <h2 className="text-base font-bold">Choosing a board for your sensor</h2>
        <div className="mt-3 grid gap-4 text-[12.5px] md:grid-cols-3">
          <div>
            <p className="font-semibold">5 V sensors + no networking</p>
            <p className="mt-1 ink-muted">Arduino UNO or Nano: 5 V tolerant, huge library support, no Wi-Fi.</p>
          </div>
          <div>
            <p className="font-semibold">Wi-Fi sensors + cloud</p>
            <p className="mt-1 ink-muted">ESP32: 3.3 V logic, two ADCs, deep sleep, BLE. Use a divider for 5 V analog outputs.</p>
          </div>
          <div>
            <p className="font-semibold">Analog precision or Linux</p>
            <p className="mt-1 ink-muted">Raspberry Pi Pico for a clean 12-bit ADC; Raspberry Pi 4 for databases and dashboards (needs an external ADC).</p>
          </div>
        </div>
      </section>
    </div>
  );
}
