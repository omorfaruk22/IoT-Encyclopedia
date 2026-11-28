"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { formatMoney } from "@/lib/utils";
import type { PriceInfo } from "@/lib/types";
import { cn } from "@/lib/utils";

type Currency = "BDT" | "USD";
interface CurrencyContextValue {
  currency: Currency;
  setCurrency: (value: Currency) => void;
}

const CurrencyContext = createContext<CurrencyContextValue>({ currency: "BDT", setCurrency: () => {} });

const STORAGE_KEY = "iot-encyclopedia-currency";

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("BDT");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "BDT" || stored === "USD") setCurrencyState(stored);
  }, []);

  function setCurrency(value: Currency) {
    setCurrencyState(value);
    window.localStorage.setItem(STORAGE_KEY, value);
  }

  return <CurrencyContext.Provider value={{ currency, setCurrency }}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  return useContext(CurrencyContext);
}

export function CurrencyToggle({ className }: { className?: string }) {
  const { currency, setCurrency } = useCurrency();
  return (
    <div className={cn("inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5", className)} role="group" aria-label="Currency preference">
      {(
        [
          { value: "BDT", label: "🇧🇩 Bangladesh (BDT)" },
          { value: "USD", label: "🌍 Global (USD)" },
        ] as const
      ).map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => setCurrency(option.value)}
          aria-pressed={currency === option.value}
          className={cn(
            "rounded-md px-3 py-1.5 text-[11.5px] font-semibold transition-colors",
            currency === option.value
              ? "bg-brand-600 text-white shadow-sm"
              : "text-[var(--ink-muted)] hover:text-[var(--ink)]",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function PriceLine({
  pricing,
  className,
  showBoth = true,
}: {
  pricing: { bdt: PriceInfo; usd: PriceInfo } | undefined;
  className?: string;
  showBoth?: boolean;
}) {
  const { currency } = useCurrency();
  if (!pricing) return <span className={cn("text-sm font-semibold ink-muted", className)}>Price unavailable</span>;

  const primary = currency === "BDT" ? pricing.bdt : pricing.usd;
  const secondary = currency === "BDT" ? pricing.usd : pricing.bdt;

  if (!primary?.avg) {
    return <span className={cn("text-[13px] font-medium ink-muted", className)}>Price unavailable</span>;
  }

  return (
    <span className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span className="text-[15px] font-bold text-emerald-700 dark:text-emerald-400">
        {formatMoney(primary.avg, currency)}
      </span>
      {showBoth && secondary?.avg ? (
        <span className="text-[11.5px] font-medium ink-muted">{formatMoney(secondary.avg, secondary.currency)}</span>
      ) : null}
    </span>
  );
}
