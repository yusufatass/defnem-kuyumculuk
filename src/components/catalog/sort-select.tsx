"use client";

import { SORTS, type Filters, type SortKey } from "@/lib/catalog";
import { useFilterNav } from "./use-filter-nav";

export function SortSelect({ basePath, filters }: { basePath: string; filters: Filters }) {
  const { update, pending } = useFilterNav(basePath, filters);

  return (
    <label className="flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-mist">
      Sırala
      <select
        value={filters.sort}
        onChange={(e) => update({ sort: e.target.value as SortKey })}
        aria-busy={pending}
        className="border border-line bg-coal px-3 py-2 text-xs normal-case tracking-normal text-ivory outline-none transition focus:border-gold/60"
      >
        {Object.entries(SORTS).map(([key, label]) => (
          <option key={key} value={key}>{label}</option>
        ))}
      </select>
    </label>
  );
}
