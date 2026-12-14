"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { emptyFilters, hasActiveFilters, type Filters as FilterState } from "@/lib/catalog";
import { colorLabel, formatTL } from "@/lib/format";
import type { MetalColor } from "@/lib/types";
import { useFilterNav } from "./use-filter-nav";

interface Props {
  basePath: string;
  filters: FilterState;
  facets: {
    ayar: { value: number; count: number }[];
    renk: { value: MetalColor; count: number }[];
  };
  priceRange: { min: number; max: number } | null;
}

const toggle = <T,>(list: T[], value: T) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

/** Masaüstünde kenar çubuğu, mobilde "Filtrele" butonuyla açılan panel */
export function Filters(props: Props) {
  const [open, setOpen] = useState(false);
  const active = hasActiveFilters(props.filters);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-ghost w-full px-4 py-2.5 lg:hidden"
      >
        <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
        Filtrele{active && " •"}
      </button>

      {/* Mobil panel */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filtreler">
          <div className="absolute inset-0 bg-ink/80 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[85%] max-w-sm overflow-y-auto border-r border-line bg-coal p-6">
            <div className="mb-6 flex items-center justify-between">
              <p className="eyebrow">Filtreler</p>
              <button type="button" onClick={() => setOpen(false)} aria-label="Kapat" className="text-mist hover:text-gold">
                <X className="h-5 w-5" />
              </button>
            </div>
            <FilterBody {...props} />
          </div>
        </div>
      )}

      {/* Masaüstü */}
      <div className="hidden lg:block">
        <FilterBody {...props} />
      </div>
    </>
  );
}

function FilterBody({ basePath, filters, facets, priceRange }: Props) {
  const { update, pending } = useFilterNav(basePath, filters);
  const active = hasActiveFilters(filters);

  return (
    <div className={`space-y-8 transition ${pending ? "opacity-60" : ""}`} aria-busy={pending}>
      {facets.ayar.length > 0 && (
        <FilterGroup title="Ayar">
          {facets.ayar.map(({ value, count }) => (
            <Check
              key={value}
              label={`${value} Ayar`}
              count={count}
              checked={filters.ayar.includes(value)}
              onChange={() => update({ ayar: toggle(filters.ayar, value) })}
            />
          ))}
        </FilterGroup>
      )}

      {facets.renk.length > 0 && (
        <FilterGroup title="Renk">
          {facets.renk.map(({ value, count }) => (
            <Check
              key={value}
              label={colorLabel(value)}
              count={count}
              checked={filters.renk.includes(value)}
              onChange={() => update({ renk: toggle(filters.renk, value) })}
            />
          ))}
        </FilterGroup>
      )}

      {priceRange && (
        <FilterGroup title="Fiyat (TL)">
          <form
            // Filtreler temizlenince alanlar da sıfırlansın
            key={`${filters.min}-${filters.max}`}
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const num = (k: string) => {
                const v = String(data.get(k) ?? "").replace(/\D/g, "");
                return v ? Number(v) : null;
              };
              let [min, max] = [num("min"), num("max")];
              if (min != null && max != null && min > max) [min, max] = [max, min];
              update({ min, max });
            }}
          >
            <div className="flex items-center gap-2">
              <PriceInput name="min" label="En az" defaultValue={filters.min} placeholder={priceRange.min} />
              <span className="text-mist">–</span>
              <PriceInput name="max" label="En çok" defaultValue={filters.max} placeholder={priceRange.max} />
            </div>
            <button type="submit" className="btn-ghost w-full px-4 py-2">Uygula</button>
            <p className="text-[11px] leading-relaxed text-mist">
              Fiyatı sorulan ürünler fiyat filtresinde listelenmez.
            </p>
          </form>
        </FilterGroup>
      )}

      {active && (
        <button
          type="button"
          onClick={() => update({ ...emptyFilters, sort: filters.sort })}
          className="text-xs uppercase tracking-[0.18em] text-gold underline-offset-4 hover:underline"
        >
          Filtreleri temizle
        </button>
      )}
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="eyebrow mb-4">{title}</legend>
      <div className="space-y-2.5">{children}</div>
    </fieldset>
  );
}

function Check({ label, count, checked, onChange }: { label: string; count: number; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm text-ivory/90 hover:text-ivory">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 accent-[var(--color-gold)]" />
      <span className="flex-1">{label}</span>
      <span className="text-xs text-mist">{count}</span>
    </label>
  );
}

function PriceInput({ name, label, defaultValue, placeholder }: { name: string; label: string; defaultValue: number | null; placeholder: number }) {
  return (
    <input
      name={name}
      aria-label={label}
      inputMode="numeric"
      defaultValue={defaultValue ?? ""}
      placeholder={formatTL(placeholder).replace(/\s?₺/, "")}
      className="w-full min-w-0 border border-line bg-graphite px-3 py-2 text-sm text-ivory outline-none placeholder:text-mist/60 focus:border-gold/60"
    />
  );
}
