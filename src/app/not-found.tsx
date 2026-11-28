import Link from "next/link";
import { Compass, Cpu, Radio, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-900/30">
        <Compass className="h-7 w-7" />
      </span>
      <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.2em] text-brand-600">Error 404</p>
      <h1 className="mt-2 text-2xl font-bold sm:text-3xl">This page is not on the board</h1>
      <p className="mt-2 max-w-md text-[13.5px] ink-muted">
        The link may be old, or the component may have been merged into another record. Try the sensor library or search by
        model number.
      </p>
      <div className="mt-6 grid w-full gap-3 sm:grid-cols-3">
        {[
          { href: "/sensors", label: "Sensors", icon: Cpu },
          { href: "/communication", label: "Modules", icon: Radio },
          { href: "/search", label: "Search", icon: Search },
        ].map((item) => (
          <Link key={item.href} href={item.href} className="card flex flex-col items-center gap-2 p-4 hover:border-brand-400">
            <item.icon className="h-5 w-5 text-brand-600" />
            <span className="text-[12.5px] font-semibold">{item.label}</span>
          </Link>
        ))}
      </div>
      <Link href="/" className="mt-6 text-[12.5px] font-semibold text-brand-600 hover:underline">
        Back to the homepage
      </Link>
    </div>
  );
}
