"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Badge, Button, Input, Select } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { useI18n } from "./i18n-provider";

export interface FacetData {
  categories: { slug: string; name: string; count: number }[];
  manufacturers: { slug: string; name: string; count: number }[];
  protocols: { value: string; count: number }[];
  outputTypes: { value: string; count: number }[];
  price: { min: number; max: number };
  total: number;
}

const VOLTAGE_OPTIONS = [
  { value: "", label: null, key: "filters.anyVoltage" as const },
  { value: "3.3", label: "3.3 V logic" },
  { value: "5", label: "5 V logic" },
  { value: "3.3-5", label: "3.3–5 V" },
  { value: "12", label: "12 V+" },
];

export function FilterPanel({
  facets,
  categoryNames,
}: {
  facets: FacetData;
  categoryNames: Record<string, string>;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const values = useCallback(
    (key: string) => (searchParams.get(key) ?? "").split(",").filter(Boolean),
    [searchParams],
  );

  const update = useCallback(
    (mutate: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams.toString());
      mutate(params);
      params.delete("page");
      router.push(`/sensors${params.toString() ? `?${params.toString()}` : ""}`, { scroll: false });
    },
    [router, searchParams],
  );

  const toggleValue = useCallback(
    (key: string, value: string) => {
      update((params) => {
        const current = (params.get(key) ?? "").split(",").filter(Boolean);
        const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
        if (next.length) params.set(key, next.join(","));
        else params.delete(key);
      });
    },
    [update],
  );

  const activeCount = useMemo(() => {
    let count = 0;
    for (const key of ["category", "manufacturer", "protocol", "outputType", "voltage", "verification", "priceMin", "priceMax"]) {
      const value = searchParams.get(key);
      if (value) count += value.split(",").filter(Boolean).length;
    }
    return count;
  }, [searchParams]);

  const priceMin = searchParams.get("priceMin") ?? "";
  const priceMax = searchParams.get("priceMax") ?? "";

  const body = (
    <div className="space-y-5">
      <div>
        <FilterHeading>{t("filters.category")}</FilterHeading>
        <div className="max-h-52 space-y-1 overflow-y-auto pr-1 scrollbar-thin">
          {facets.categories.map((category) => (
            <CheckRow
              key={category.slug}
              label={categoryNames[category.slug] ?? category.name}
              count={category.count}
              checked={values("category").includes(category.slug)}
              onChange={() => toggleValue("category", category.slug)}
            />
          ))}
        </div>
      </div>

      <div>
        <FilterHeading>{t("filters.manufacturer")}</FilterHeading>
        <div className="max-h-44 space-y-1 overflow-y-auto pr-1 scrollbar-thin">
          {facets.manufacturers.slice(0, 14).map((manufacturer) => (
            <CheckRow
              key={manufacturer.slug}
              label={manufacturer.name}
              count={manufacturer.count}
              checked={values("manufacturer").includes(manufacturer.slug)}
              onChange={() => toggleValue("manufacturer", manufacturer.slug)}
            />
          ))}
        </div>
      </div>

      <div>
        <FilterHeading>{t("filters.outputType")}</FilterHeading>
        <div className="flex flex-wrap gap-1.5">
          {facets.outputTypes.map((type) => (
            <Chip
              key={type.value}
              active={values("outputType").includes(type.value)}
              onClick={() => toggleValue("outputType", type.value)}
            >
              {type.value}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <FilterHeading>{t("filters.protocol")}</FilterHeading>
        <div className="flex flex-wrap gap-1.5">
          {facets.protocols.slice(0, 12).map((protocol) => (
            <Chip
              key={protocol.value}
              active={values("protocol").includes(protocol.value)}
              onClick={() => toggleValue("protocol", protocol.value)}
            >
              {protocol.value}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <FilterHeading>{t("filters.voltage")}</FilterHeading>
        <Select
          value={searchParams.get("voltage") ?? ""}
          onChange={(event) =>
            update((params) => {
              if (event.target.value) params.set("voltage", event.target.value);
              else params.delete("voltage");
            })
          }
        >
          {VOLTAGE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label ?? t(option.key!)}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <FilterHeading>{t("filters.price")}</FilterHeading>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={0}
            placeholder={String(facets.price.min)}
            defaultValue={priceMin}
            onBlur={(event) =>
              update((params) => {
                if (event.target.value) params.set("priceMin", event.target.value);
                else params.delete("priceMin");
              })
            }
            aria-label="Minimum price"
            className="h-9"
          />
          <span className="text-xs ink-muted">to</span>
          <Input
            type="number"
            min={0}
            placeholder={String(facets.price.max)}
            defaultValue={priceMax}
            onBlur={(event) =>
              update((params) => {
                if (event.target.value) params.set("priceMax", event.target.value);
                else params.delete("priceMax");
              })
            }
            aria-label="Maximum price"
            className="h-9"
          />
        </div>
      </div>

      <div>
        <FilterHeading>{t("filters.verification")}</FilterHeading>
        <Select
          value={searchParams.get("verification") ?? ""}
          onChange={(event) =>
            update((params) => {
              if (event.target.value) params.set("verification", event.target.value);
              else params.delete("verification");
            })
          }
        >
          <option value="">{t("filters.anyStatus")}</option>
          <option value="verified">Verified</option>
          <option value="estimated">Estimated</option>
          <option value="unverified">Unverified</option>
        </Select>
      </div>

      {activeCount > 0 ? (
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => router.push(`/sensors${searchParams.get("q") ? `?q=${encodeURIComponent(searchParams.get("q") as string)}` : ""}`)}
        >
          <X className="h-3.5 w-3.5" /> {t("common.clear")} ({activeCount})
        </Button>
      ) : null}
    </div>
  );

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2 lg:hidden">
        <Button variant="outline" size="sm" className="h-10 flex-1 sm:flex-none" onClick={() => setOpen((value) => !value)}>
          <SlidersHorizontal className="h-4 w-4" />
          {t("common.filters")} {activeCount > 0 ? `(${activeCount})` : ""}
        </Button>
        {activeCount > 0 ? <Badge tone="brand">{t("filters.active", { count: activeCount })}</Badge> : null}
      </div>

      <aside className={cn("lg:sticky lg:top-24", open ? "block" : "hidden lg:block")} aria-label="Filters">
        <div className="card max-h-[75dvh] overflow-y-auto p-4 lg:max-h-none lg:overflow-visible">
          <div className="mb-4 flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-[13px] font-bold">
              <SlidersHorizontal className="h-3.5 w-3.5" /> {t("common.filters")}
            </p>
            <span className="text-[11px] ink-muted">
              {facets.total} {t("common.sensors")}
            </span>
          </div>
          {body}
        </div>
      </aside>
    </>
  );
}

function FilterHeading({ children }: { children: React.ReactNode }) {
  return <p className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.1em] ink-muted">{children}</p>;
}

function CheckRow({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1.5 text-[12.5px] hover:bg-[var(--surface-muted)]">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-3.5 w-3.5 rounded border-[var(--border)] accent-brand-600"
      />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className="text-[10.5px] ink-muted">{count}</span>
    </label>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-2 py-1 text-[11px] font-medium transition-colors",
        active
          ? "border-brand-600 bg-brand-600 text-white"
          : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-brand-400",
      )}
    >
      {children}
    </button>
  );
}
