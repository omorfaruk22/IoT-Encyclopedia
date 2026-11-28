import Link from "next/link";
import { Cpu } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ siteName, tagline, className }: { siteName: string; tagline?: string; className?: string }) {
  const [first, ...rest] = siteName.split(" ");
  return (
    <Link href="/" className={cn("group flex items-center gap-2.5", className)} aria-label={`${siteName} home`}>
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-navy-800 to-brand-600 text-white shadow-sm">
        <Cpu className="h-5 w-5" aria-hidden />
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-accent-400 ring-2 ring-[var(--surface)]" />
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-bold tracking-tight text-[var(--ink)]">
          {first} <span className="text-brand-600 dark:text-brand-400">{rest.join(" ")}</span>
        </span>
        {tagline ? (
          <span className="hidden text-[10px] font-medium uppercase tracking-[0.14em] ink-muted sm:block">
            {tagline}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
